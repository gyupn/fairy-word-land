// 听音找物任务：语音出题 "Find the apple."，宝宝在世界里找到并点击对应物品
// 进度按间隔重复（1 / 3 / 7 / 14 天）安排复习，新词优先选离角色近的
import { audio } from './audio.js';

const DAY = 24 * 3600 * 1000;
const INTERVALS = [0, 1, 3, 7, 14];

export class Quest {
  /**
   * @param {object} deps { world, avatar, camera, ui, learned, progress, words, persist, addLearned, toast, computePointer }
   */
  constructor(deps) {
    this.d = deps;
    this.active = false;
    this.queue = [];
    this.index = 0;
    this.targetWord = null;
    this.targetItem = null;
    this.wrong = 0;
    this.locked = false;
    this.roundSize = 3;
    this._ringT = 0;
    this._speakTimer = null;
    this._paused = false;
    this._pendingNext = false;
  }

  start() {
    if (this.active) return;
    this.active = true;
    this._paused = false;
    this._pendingNext = false;
    this.d.ui.hideQuestDone();
    this.d.ui.hideDialogue();
    this.d.ui.hideWord(); // 避免上一张单词卡与任务条叠在同一位置
    this.d.ui.showQuestBar();
    this._newRound();
  }

  stop(silent) {
    this.active = false;
    this._paused = false;
    this._pendingNext = false;
    this.locked = false;
    this.targetWord = null;
    this.targetItem = null;
    clearTimeout(this._speakTimer);
    this.d.ui.hideQuestBar();
    this.d.ui.setPointer(null);
    if (!silent) audio.stopSpeak();
  }

  toggle() {
    if (this.active) this.stop();
    else this.start();
  }

  /** 场景切换（进屋）时暂停：保留当前题目与进度，隐藏任务条与方向指针 */
  pause() {
    if (!this.active || this._paused) return;
    this._paused = true;
    clearTimeout(this._speakTimer);
    this.d.ui.hideQuestBar();
    this.d.ui.setPointer(null);
  }

  /** 回到原场景后恢复：若目标不在当前场景则重新挑一个；暂停期间答对过的题继续推进 */
  resume() {
    if (!this.active || !this._paused) return;
    this._paused = false;
    if (this._pendingNext) {
      this._pendingNext = false;
      this.index++;
      if (this.index >= this.queue.length) {
        this._finishRound();
        return;
      }
      this._ask();
      return;
    }
    this.d.ui.showQuestBar();
    this.ensureTargetInScene();
  }

  /** 确保当前目标在当前场景中存在；若目标词只在别的场景，则换一个本场景的词继续本轮 */
  ensureTargetInScene() {
    if (!this.active || this._paused) return;
    const cur = this.targetItem;
    if (cur && this.d.world.items.includes(cur)) return;
    let t = this._pickTarget(this.targetWord);
    if (!t) {
      const cand = this._pickWords(1)[0];
      if (cand) {
        this.targetWord = cand;
        if (this.queue[this.index] !== undefined) this.queue[this.index] = cand;
        t = this._pickTarget(cand);
      }
    }
    this.targetItem = t;
    if (t) {
      const dots = this.queue.map((_, i) => (i < this.index ? 'done' : i === this.index ? 'now' : ''));
      this.d.ui.updateQuestBar({ sub: this._subFor(t), dots });
      this._speakPrompt();
    }
  }

  /** 任务条副标题：目标在哪个场地/房间就提示“去 XX 找一找”（B9） */
  _subFor(item) {
    const zn = item && this.d.zoneName ? this.d.zoneName(item) : '';
    return zn ? `去${zn}找一找` : '听一听，找到它！';
  }

  // ------------------------------------------------------------ 出题
  _newRound() {
    this.queue = this._pickWords(this.roundSize);
    this.index = 0;
    this._ask();
  }

  _shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  _nearestDist(word) {
    const pos = this.d.avatar.position;
    let d = Infinity;
    for (const it of this.d.world.items) {
      if (it.data.word === word && it.data.word !== 'water') {
        const dd = Math.hypot(it.baseX - pos.x, it.baseZ - pos.z);
        if (dd < d) d = dd;
      }
    }
    return d;
  }

  _pickWords(n) {
    const learned = this.d.learned;
    const prog = this.d.progress;
    const now = Date.now();
    // 只从当前场景里存在的物品中出题：室外只出室外词，进屋后只出室内词
    const present = new Set();
    for (const it of this.d.world.items) {
      if (it.data.word !== 'water') present.add(it.data.word);
    }
    const all = this.d.words.map((w) => w.word).filter((w) => present.has(w));
    const due = [];
    const fresh = [];
    const seenList = [];
    for (const w of all) {
      const p = prog[w];
      if (!learned.has(w)) {
        fresh.push(w);
      } else if (p && p.due && p.due <= now) {
        due.push(w);
      } else {
        seenList.push(w);
      }
    }
    due.sort((a, b) => ((prog[a] && prog[a].due) || 0) - ((prog[b] && prog[b].due) || 0));
    seenList.sort((a, b) => ((prog[a] && prog[a].last) || 0) - ((prog[b] && prog[b].last) || 0));
    // 新词按"离角色近"排序，并在最近的 6 个里打乱，保证每轮略有变化
    fresh.sort((a, b) => this._nearestDist(a) - this._nearestDist(b));
    const head = this._shuffle(fresh.slice(0, 6));
    const freshOrdered = [...head, ...fresh.slice(6)];

    const out = [];
    const used = new Set();
    const push = (w) => {
      if (w && !used.has(w) && out.length < n) {
        used.add(w);
        out.push(w);
      }
    };
    // 1) 到期复习词最多 2 个
    for (const w of due) {
      if (out.length < 2) push(w);
    }
    // 2) 新词：本轮至少 1 个、最多 2 个
    let freshAdded = 0;
    const maxFresh = out.length >= 2 ? 1 : 2;
    for (const w of freshOrdered) {
      if (freshAdded >= maxFresh || out.length >= n) break;
      if (!used.has(w)) {
        push(w);
        freshAdded++;
      }
    }
    // 3) 已学未到期词（最久没点过的优先）补满
    for (const w of seenList) push(w);
    for (const w of due) push(w);
    for (const w of freshOrdered) push(w);
    for (const w of all) push(w);
    return this._shuffle(out.slice(0, n));
  }

  _pickTarget(word) {
    const items = this.d.world.items.filter((it) => it.data.word === word && it.data.word !== 'water');
    if (!items.length) return null;
    const pos = this.d.avatar.position;
    const cam = this.d.camera;
    let best = null;
    let bestScore = Infinity;
    for (const it of items) {
      const dist = Math.hypot(it.baseX - pos.x, it.baseZ - pos.z);
      const v = it.center.clone().project(cam);
      const onScreen = v.z < 1 && v.z > -1 && Math.abs(v.x) < 0.85 && Math.abs(v.y) < 0.8;
      let score = dist;
      if (onScreen) score -= 14;
      if (dist < 3) score += 12; // 太近不好点，也看不清
      if (dist > 26) score += (dist - 26) * 0.8;
      if (score < bestScore) {
        bestScore = score;
        best = it;
      }
    }
    return best;
  }

  _ask() {
    let word = this.queue[this.index];
    this.targetWord = word;
    this.wrong = 0;
    this.locked = false;
    this.targetItem = this._pickTarget(word);
    if (!this.targetItem) {
      // 当前场景没有这个词（例如室内开的任务出门后）：换一个当前场景存在的词继续本轮
      const cand = this._pickWords(1)[0];
      if (cand) {
        word = cand;
        this.targetWord = cand;
        this.queue[this.index] = cand;
        this.targetItem = this._pickTarget(cand);
      }
    }
    this._ringT = 0;
    const dots = this.queue.map((_, i) => (i < this.index ? 'done' : i === this.index ? 'now' : ''));
    this.d.ui.updateQuestBar({ sub: this._subFor(this.targetItem), dots });
    this._speakPrompt();
    const p = this.d.progress[word] || (this.d.progress[word] = { seen: 0, right: 0, wrong: 0, level: 0, due: 0, last: 0 });
    p.seen++;
    p.last = Date.now();
    this.d.persist();
  }

  _speakPrompt() {
    const word = this.targetWord;
    if (!word || this._paused) return;
    const entry = this.d.words.find((w) => w.word === word);
    const tts = entry ? entry.tts : word;
    audio.speak(`Find the ${tts}.`, { rate: 0.78, pitch: 1.12, key: { type: 'find', word } });
    this.d.ui.ringQuestSpeaker();
  }

  /** 重播题目（任务条喇叭按钮） */
  repeat() {
    if (!this.active || this._paused || !this.targetWord) return;
    audio.playPop();
    this._speakPrompt();
  }

  // ------------------------------------------------------------ 作答
  /** 点击任意物品时调用；返回 true 表示答对 */
  onItemTapped(item) {
    if (!this.active || this._paused || !this.targetWord || this.locked) return false;
    if (item.data.word === this.targetWord) {
      this._correct(item);
      return true;
    }
    this._wrongTap(item);
    return false;
  }

  /** 双击人物触发对话时调用（目标是人物也算找到） */
  onDialogue(item) {
    if (!this.active || this._paused || !this.targetWord || this.locked) return;
    if (item.data.word === this.targetWord) this._correct(item);
  }

  _correct(item) {
    this.locked = true;
    const word = this.targetWord;
    const p = this.d.progress[word] || (this.d.progress[word] = { seen: 1, right: 0, wrong: 0, level: 0, due: 0, last: Date.now() });
    p.right++;
    p.level = Math.min(4, (p.level || 0) + 1);
    p.due = Date.now() + INTERVALS[p.level] * DAY;
    p.last = Date.now();
    const isNew = !this.d.learned.has(word);
    if (isNew) this.d.addLearned(word, item);
    this.d.world.pulseItem(item);
    this.d.avatar.faceTo(item.baseX, item.baseZ);
    this.d.avatar.cheer();
    audio.playStar();
    const entry = this.d.words.find((w) => w.word === word);
    this.d.ui.toast(`🎉 太棒了！${word}${entry ? ' · ' + entry.zh : ''}`, 1800);
    this.d.ui.setPointer(null);
    this.d.ui.updateQuestBar({ sub: '找到啦！真棒！', dots: this.queue.map((_, i) => (i <= this.index ? 'done' : '')) });
    this.d.persist();
    clearTimeout(this._speakTimer);
    this._speakTimer = setTimeout(() => {
      if (!this.active) return;
      if (this._paused) { this._pendingNext = true; return; } // 暂停中：等回到原场景再出下一题
      this.index++;
      if (this.index >= this.queue.length) this._finishRound();
      else this._ask();
    }, 1600);
  }

  _wrongTap(item) {
    this.wrong++;
    const word = this.targetWord;
    const p = this.d.progress[word] || (this.d.progress[word] = { seen: 1, right: 0, wrong: 0, level: 0, due: 0, last: Date.now() });
    p.wrong++;
    if (this.wrong >= 2) {
      p.level = Math.max(0, (p.level || 0) - 1);
      p.due = Date.now() + 10 * 60 * 1000;
    }
    this.d.persist();
    this.d.ui.updateQuestBar({ sub: this.wrong >= 2 ? '看，它在这边哦！' : '不是这个，再听一听～' });
    this.d.ui.ringQuestSpeaker();
    audio.playBack();
    // 连续点错 2 次后自动重播题目，帮宝宝回到正确的目标上
    if (this.wrong >= 2) {
      clearTimeout(this._speakTimer);
      this._speakTimer = setTimeout(() => {
        if (this.active && !this._paused && !this.locked) this._speakPrompt();
      }, 1100);
    }
  }

  _finishRound() {
    this.targetWord = null;
    this.targetItem = null;
    this.locked = false;
    this.active = false;
    this.d.ui.setPointer(null);
    this.d.ui.hideQuestBar();
    this.d.ui.showQuestDone({ count: this.queue.length });
    audio.playStar();
  }

  /** 每帧：目标闪烁 + 方向指示器 */
  update(dt) {
    // 非激活 / 暂停时直接返回（不要清空指针，引导可能正在使用它）
    if (!this.active || this._paused || !this.targetItem) return;
    const it = this.targetItem;
    const pos = this.d.avatar.position;
    const dist = Math.hypot(it.baseX - pos.x, it.baseZ - pos.z);
    this._ringT -= dt;
    if (this._ringT <= 0 && dist < 14) {
      this._ringT = 1.6;
      this.d.world.spawnRing(it.baseX, 0.12, it.baseZ, Math.max(1.3, (it.data.shadow || 0.8) * 1.5), 0xffe066);
    }
    this.d.ui.setPointer(this.d.computePointer(it, this.d.pointerSafe()));
  }
}
