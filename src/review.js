// 复习卡（听音选图）：按间隔重复进度安排复习
// 答对：等级 +1，下次复习间隔按 1 / 3 / 7 / 14 天变长；答错：记入错词，连续错两次降级并尽快再练
import { audio } from './audio.js';

const DAY = 24 * 3600 * 1000;
const INTERVALS = [0, 1, 3, 7, 14];
const ROUND_SIZE = 5;

export class Review {
  /**
   * @param {object} deps { ui, words, learned, progress, persist, addLearned, toast }
   */
  constructor(deps) {
    this.d = deps;
    this.active = false;
    this.queue = [];
    this.index = 0;
    this.current = null; // { word, info, options:[info,info,info], answer: 0..2 }
    this.locked = false;
    this.wrong = 0;
    this.rightCount = 0;
    this._timer = null;
  }

  _shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /** 选本轮复习的词：到期复习 > 最久没读；已收集不足时用新词补齐（保证至少能凑出 3 个选项） */
  _pickWords(n) {
    const { words, learned, progress } = this.d;
    const now = Date.now();
    const due = [];
    const rest = [];
    const fresh = [];
    for (const w of words) {
      if (learned.has(w.word)) {
        const p = progress[w.word];
        if (p && p.due && p.due <= now) due.push(w.word);
        else rest.push(w.word);
      } else {
        fresh.push(w.word);
      }
    }
    const dueOf = (w) => (progress[w] && progress[w].due) || 0;
    const lastOf = (w) => (progress[w] && progress[w].last) || 0;
    due.sort((a, b) => dueOf(a) - dueOf(b));
    rest.sort((a, b) => lastOf(a) - lastOf(b));
    const pool = [...due, ...rest];
    for (const w of this._shuffle(fresh)) {
      if (pool.length >= n) break;
      pool.push(w);
    }
    return this._shuffle(pool).slice(0, n);
  }

  /** 组成一道题：正确词 + 2 个干扰项（表情互不相同，优先同类别） */
  _makeCard(word) {
    const { words } = this.d;
    const info = words.find((w) => w.word === word);
    if (!info) return null;
    const others = words.filter((w) => w.word !== word && w.emoji !== info.emoji);
    const same = this._shuffle(others.filter((w) => w.cat === info.cat));
    const diff = this._shuffle(others.filter((w) => w.cat !== info.cat));
    const picks = [];
    const usedEmoji = new Set([info.emoji]);
    for (const w of [...same, ...diff]) {
      if (picks.length >= 2) break;
      if (usedEmoji.has(w.emoji)) continue;
      usedEmoji.add(w.emoji);
      picks.push(w);
    }
    if (picks.length < 2) return null;
    const options = this._shuffle([info, ...picks]);
    return { word: info.word, info, options, answer: options.findIndex((o) => o.word === info.word) };
  }

  start() {
    if (this.active) return false;
    const cards = [];
    for (const w of this._pickWords(ROUND_SIZE)) {
      const c = this._makeCard(w);
      if (c) cards.push(c);
    }
    if (!cards.length) {
      this.d.toast('先去世界里点几个物品收集单词，再来复习吧！', 2400);
      return false;
    }
    this.queue = cards;
    this.index = 0;
    this.rightCount = 0;
    this.wrong = 0;
    this.locked = false;
    this.current = null;
    this.active = true;
    this._next();
    return true;
  }

  _next() {
    if (!this.active) return;
    if (this.index >= this.queue.length) {
      this._finish();
      return;
    }
    const cur = this.queue[this.index];
    this.current = cur;
    this.wrong = 0;
    this.locked = false;
    this.d.ui.showReviewCard({
      index: this.index,
      total: this.queue.length,
      options: cur.options.map((o) => ({ emoji: o.emoji, word: o.word })),
      onPick: (i) => this.pick(i),
    });
    this._speak();
  }

  _speak() {
    if (!this.current) return;
    const info = this.current.info;
    audio.speak(info.tts || info.word, { rate: 0.72, pitch: 1.16, key: { type: 'word', word: info.word, rate: 'slow' } });
    this.d.ui.ringReviewSpeaker();
  }

  /** 重播当前题目 */
  repeat() {
    if (!this.active || !this.current) return;
    audio.playPop();
    this._speak();
  }

  pick(i) {
    if (!this.active || !this.current || this.locked) return;
    const cur = this.current;
    const opt = cur.options[i];
    if (!opt) return;
    const word = cur.word;
    const p = this.d.progress[word] || (this.d.progress[word] = { seen: 0, right: 0, wrong: 0, level: 0, due: 0, last: 0 });
    p.seen = Math.max(1, p.seen || 0);
    p.last = Date.now();

    if (i === cur.answer) {
      this.locked = true;
      this.rightCount++;
      p.right = (p.right || 0) + 1;
      p.level = Math.min(4, (p.level || 0) + 1);
      p.due = Date.now() + INTERVALS[p.level] * DAY;
      if (!this.d.learned.has(word)) this.d.addLearned(word);
      this.d.persist();
      audio.playPop();
      audio.playStar();
      this.d.ui.markReviewOption(i, 'right');
      this.d.toast(`🎉 太棒了！${word} · ${cur.info.zh}`, 1400);
      clearTimeout(this._timer);
      this._timer = setTimeout(() => {
        this.index++;
        this._next();
      }, 1300);
      return;
    }

    // 选错：温柔提示并重播；同一题错两次后展示正确答案，避免卡住
    this.wrong++;
    p.wrong = (p.wrong || 0) + 1;
    if (this.wrong >= 2) {
      p.level = Math.max(0, (p.level || 0) - 1);
      p.due = Date.now() + 10 * 60 * 1000;
    }
    this.d.persist();
    audio.playBack();
    this.d.ui.markReviewOption(i, 'wrong');
    clearTimeout(this._timer);
    if (this.wrong >= 2) {
      this.locked = true;
      this.d.ui.markReviewOption(cur.answer, 'right');
      this.d.toast(`看，是这个哦：${word} · ${cur.info.zh}`, 1800);
      this._timer = setTimeout(() => {
        this.index++;
        this._next();
      }, 2000);
    } else {
      this.d.toast('再听一听，再选一次～', 1300);
      this._timer = setTimeout(() => {
        if (this.active && !this.locked) this._speak();
      }, 900);
    }
  }

  _finish() {
    const right = this.rightCount;
    const total = this.queue.length;
    this.active = false;
    this.current = null;
    this.d.ui.hideReviewCard();
    audio.playStar();
    this.d.toast(`🌟 复习完成！答对了 ${right} / ${total} 个`, 2800);
  }

  stop(silent = false) {
    clearTimeout(this._timer);
    this.active = false;
    this.current = null;
    this.locked = false;
    this.d.ui.hideReviewCard();
    if (!silent) audio.stopSpeak();
  }
}
