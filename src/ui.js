// 界面层：首页、角色创建选项、HUD、单词卡、单词本、设置、摇杆
import {
  SKINS, HAIR_COLORS, HAIR_STYLES, SHIRT_COLORS, PANTS_COLORS, HATS, HAT_COLORS, DEFAULT_AVATAR,
} from './person.js';
import { CATEGORIES } from './layout.js';
import { PHONETICS } from './phonetics.js';

const hex = (n) => `#${n.toString(16).padStart(6, '0')}`;
const $ = (id) => document.getElementById(id);

export class UI {
  /**
   * @param {object} h 回调集合
   */
  constructor(h) {
    this.h = h;
    this.avatarCfg = { ...DEFAULT_AVATAR };
    this.learned = new Set();
    this.allWords = [];
    this.colTab = 'all';
    this._wcTimer = null;
    this._dlgTimer = null;
    this._lastDialogue = null;
    this._toastTimer = null;
    this._hintTimer = null;
    this._clearArmed = false;
    this._joyPointer = null;
    this._joyCx = 0;
    this._joyCy = 0;
    this._joyMaxR = 40;
    this._questBarOn = false;
    this._ptr = { x: -999, y: -999, a: 0, on: false, d: -1, vis: false };
    this._gate = null;
    this._report = null;
    this._rate = 'slow';
    this.phonetics = PHONETICS;
    this._buildCreator();
    this._bind();
  }

  // ------------------------------------------------------------ 屏幕切换
  showScreen(name) {
    $('home').classList.toggle('hidden', name !== 'home');
    $('creator').classList.toggle('hidden', name !== 'creator');
    $('hud').classList.toggle('hidden', name !== 'world');
    if (name !== 'world') {
      this.closeSheet('collection');
      this.closeSheet('settings');
      this.closeSheet('shareSheet');
      const wx = $('wxTip');
      if (wx) wx.classList.add('hidden');
      this.hideWord();
      this.hideDialogue();
      this.hideQuestBar();
      this.hideQuestDone();
      this.hideTutorial();
      this.setPointer(null);
      this.setRecBar(null);
      this.hideCamHint();
    }
  }

  hideLoading() {
    const el = $('loading');
    el.classList.add('hidden');
    setTimeout(() => { el.style.display = 'none'; }, 650);
  }

  /** 首页根据存档展示"继续探险" */
  updateHome(count) {
    const btn = $('btnStart');
    const hint = document.querySelector('.home-hint');
    if (!btn) return;
    if (count > 0) {
      btn.textContent = '继续探险';
      if (hint) hint.textContent = `已收集 ${count} 个单词 · 手机、平板都能玩 · 建议开启声音`;
    } else {
      btn.textContent = '开始探险';
      if (hint) hint.textContent = '手机、平板都能玩 · 建议开启声音';
    }
  }

  // ------------------------------------------------------------ 绑定事件
  _bind() {
    $('btnStart').addEventListener('click', () => this.h.start());
    $('btnBackHome').addEventListener('click', () => this.h.backHome());
    $('btnGo').addEventListener('click', () => this.h.go());
    $('btnRandom').addEventListener('click', () => {
      this.randomizeAvatar();
      this.h.avatarChange({ ...this.avatarCfg });
      this.h.bloop?.();
    });
    $('btnRepeat').addEventListener('click', () => this.h.repeat());
    $('btnDlgRepeat').addEventListener('click', () => this.h.repeatDialogue());
    $('btnDlgClose').addEventListener('click', () => {
      this.hideDialogue();
      this.h.tap?.();
    });
    $('btnCollectionTop').addEventListener('click', () => this.h.openCollection());
    $('btnBook').addEventListener('click', () => this.h.openCollection());
    $('btnSettings').addEventListener('click', () => this.h.openSettings());
    // P1：单词卡工具 / 跟读录音 / 门禁 / 省电 / GL 兜底
    $('btnSpell').addEventListener('click', () => this.h.spellWord());
    $('btnRate').addEventListener('click', () => this.h.toggleRate());
    $('btnRecord').addEventListener('click', () => this.h.recordWord());
    $('btnDlgRecord').addEventListener('click', () => this.h.recordDialogue());
    $('recStop').addEventListener('click', () => this.h.stopRecording());
    $('setLowPower').addEventListener('change', (e) => this.h.setLowPower(e.target.checked));
    $('gateCancel').addEventListener('click', () => this.h.cancelGate());
    $('glReload').addEventListener('click', () => this.h.reloadApp());
    $('report').addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('#btnShareReport')) this.h.shareReport();
    });
    // 任务 / 引导 / 安装
    $('qbRepeat').addEventListener('click', () => this.h.repeatQuest());
    $('qbClose').addEventListener('click', () => this.h.closeQuest());
    $('btnQuest').addEventListener('click', () => this.h.toggleQuest());
    // 复习卡（听音选图）
    $('btnReview').addEventListener('click', () => this.h.startReview());
    $('btnReviewFromBook').addEventListener('click', () => { this.closeSheet('collection'); this.h.startReview(); });
    $('btnRvRepeat').addEventListener('click', () => this.h.repeatReview());
    $('btnRvClose').addEventListener('click', () => this.h.closeReview());
    // 传送门（进屋 / 出门）
    $('portalBtn').addEventListener('click', () => this.h.usePortal());
    $('qdAgain').addEventListener('click', () => this.h.questAgain());
    $('qdClose').addEventListener('click', () => this.h.closeQuestDone());
    $('tutSkip').addEventListener('click', () => this.h.skipTutorial());
    $('btnInstall').addEventListener('click', () => this.h.install());
    $('installClose').addEventListener('click', () => this.h.closeInstallTip());
    // 分享 / 安装引导（方案 A）
    $('btnShare').addEventListener('click', () => this.h.openShare());
    $('btnShareSend').addEventListener('click', () => this.h.sendShare());
    $('btnShareSave').addEventListener('click', () => this.h.saveShare());
    $('btnShareCopy').addEventListener('click', () => this.h.copyShare());
    $('btnShareInstall').addEventListener('click', () => this.h.install());
    $('wxTipClose').addEventListener('click', () => this.hideWxTip(true));
    $('iosInstallClose').addEventListener('click', () => this.hideIosInstall(true));
    $('btnResetPos').addEventListener('click', () => { this.closeSheet('settings'); this.h.resetPos(); });
    $('btnEditAvatar').addEventListener('click', () => { this.closeSheet('settings'); this.h.editAvatar(); });

    const btnClear = $('btnClear');
    btnClear.addEventListener('click', () => {
      if (this._clearArmed) {
        this._clearArmed = false;
        btnClear.textContent = '🧹 清空单词本';
        this.h.clearWords();
      } else {
        this._clearArmed = true;
        btnClear.textContent = '⚠️ 再点一次确认清空';
        setTimeout(() => {
          if (this._clearArmed) {
            this._clearArmed = false;
            btnClear.textContent = '🧹 清空单词本';
          }
        }, 2800);
      }
    });

    $('setVoice').addEventListener('change', (e) => this.h.setVoice(e.target.checked));
    $('setMusic').addEventListener('change', (e) => this.h.setMusic(e.target.checked));
    $('setSfx').addEventListener('change', (e) => this.h.setSfx(e.target.checked));

    // 弹层关闭
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => this.closeSheet(btn.dataset.close));
    });
    document.querySelectorAll('.sheet').forEach((sheet) => {
      sheet.addEventListener('pointerdown', (e) => {
        if (e.target === sheet) this.closeSheet(sheet.id);
      });
    });

    this._bindJoystick();
    this._bindCardHover();
  }

  /** 鼠标/手指停在单词卡或对话卡上时暂停自动收起；在卡片上操作后重新计时 */
  _bindCardHover() {
    const card = $('wordCard');
    card.addEventListener('pointerenter', () => {
      if (card.classList.contains('show')) clearTimeout(this._wcTimer);
    });
    card.addEventListener('pointerleave', () => {
      if (card.classList.contains('show')) {
        clearTimeout(this._wcTimer);
        this._wcTimer = setTimeout(() => this.hideWord(), 2500);
      }
    });
    card.addEventListener('pointerdown', () => {
      if (!card.classList.contains('show')) return;
      clearTimeout(this._wcTimer);
      this._wcTimer = setTimeout(() => this.hideWord(), 5000);
    }, true);
    const dlg = $('dialogue');
    dlg.addEventListener('pointerenter', () => {
      if (dlg.classList.contains('show')) clearTimeout(this._dlgTimer);
    });
    dlg.addEventListener('pointerleave', () => {
      if (dlg.classList.contains('show')) {
        clearTimeout(this._dlgTimer);
        this._dlgTimer = setTimeout(() => this.hideDialogue(), 3000);
      }
    });
    dlg.addEventListener('pointerdown', () => {
      if (!dlg.classList.contains('show')) return;
      clearTimeout(this._dlgTimer);
      this._dlgTimer = setTimeout(() => this.hideDialogue(), 8000);
    }, true);
  }

  _bindJoystick() {
    const joy = $('joystick');
    const knob = $('joyKnob');
    const app = $('app');
    const move = (e) => {
      let dx = e.clientX - this._joyCx;
      let dy = e.clientY - this._joyCy;
      const len = Math.hypot(dx, dy);
      const maxR = this._joyMaxR || 40;
      if (len > maxR) {
        dx = (dx / len) * maxR;
        dy = (dy / len) * maxR;
      }
      const nx = dx / maxR;
      const ny = dy / maxR;
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      // 小死区，避免手指轻微抖动
      const dead = 0.12;
      const ox = Math.abs(nx) < dead ? 0 : nx;
      const oy = Math.abs(ny) < dead ? 0 : ny;
      this.h.joystick(ox, oy);
    };
    const end = (e) => {
      if (e && e.pointerId !== undefined && e.pointerId !== this._joyPointer) return;
      if (this._joyPointer === null) return;
      this._joyPointer = null;
      knob.style.transform = 'translate(0px, 0px)';
      joy.classList.remove('floating');
      joy.style.left = '';
      joy.style.top = '';
      joy.style.bottom = '';
      this.h.joystick(0, 0);
    };
    // 捕获阶段处理：在画布之前决定这一下是"推摇杆"还是"点物品/点地面"
    app.addEventListener('pointerdown', (e) => {
      if (this._joyPointer !== null) return;
      if (this.h.canJoystick && !this.h.canJoystick()) return;
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('button, .sheet, .quest-bar, .tutorial, .dialogue, .word-card, .install-tip, #collection, #settings, #questDone, #gate')) return;
      const onJoy = !!t.closest('#joystick');
      const w = window.innerWidth;
      const h = window.innerHeight;
      // 左下区域为摇杆区；按在物品上时让给点击逻辑（不拦截）
      const inZone = onJoy || (e.clientX < w * 0.42 && e.clientY > h * 0.45);
      if (!inZone) return;
      if (!onJoy && this.h.hitTestAt && this.h.hitTestAt(e.clientX, e.clientY)) return;
      e.stopPropagation();
      e.preventDefault();
      this._joyPointer = e.pointerId;
      const rect = joy.getBoundingClientRect();
      this._joyMaxR = rect.width * 0.27;
      if (onJoy) {
        // 按在原位摇杆上：以摇杆中心为原点
        this._joyCx = rect.left + rect.width / 2;
        this._joyCy = rect.top + rect.height / 2;
      } else {
        // 浮动摇杆：出现在手指按下的位置
        this._joyCx = e.clientX;
        this._joyCy = e.clientY;
        joy.classList.add('floating');
        joy.style.left = `${e.clientX - rect.width / 2}px`;
        joy.style.top = `${e.clientY - rect.height / 2}px`;
        joy.style.bottom = 'auto';
      }
      move(e);
    }, true);
    window.addEventListener('pointermove', (e) => {
      if (e.pointerId === this._joyPointer) move(e);
    });
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    window.addEventListener('blur', () => end());
  }

  // ------------------------------------------------------------ 角色创建
  _buildCreator() {
    const addSwatch = (rowId, key, colors) => {
      const row = $(rowId);
      colors.forEach((c) => {
        const b = document.createElement('button');
        b.className = 'swatch';
        b.type = 'button';
        b.dataset.key = key;
        b.dataset.val = String(c);
        b.style.background = `linear-gradient(160deg, ${hex(c)}, ${hex(c)})`;
        b.style.background = hex(c);
        b.setAttribute('aria-label', hex(c));
        b.addEventListener('click', () => this._setAvatar(key, c));
        row.appendChild(b);
      });
    };
    const addChips = (rowId, key, items) => {
      const row = $(rowId);
      items.forEach((it) => {
        const b = document.createElement('button');
        b.className = 'chip-opt';
        b.type = 'button';
        b.dataset.key = key;
        b.dataset.val = String(it.id);
        b.textContent = it.name;
        b.addEventListener('click', () => this._setAvatar(key, it.id));
        row.appendChild(b);
      });
    };
    addSwatch('optSkin', 'skin', SKINS);
    addChips('optHair', 'hairStyle', HAIR_STYLES);
    addSwatch('optHairColor', 'hairColor', HAIR_COLORS);
    addSwatch('optShirt', 'shirt', SHIRT_COLORS);
    addSwatch('optPants', 'pants', PANTS_COLORS);
    addChips('optHat', 'hat', HATS);
    addSwatch('optHatColor', 'hatColor', HAT_COLORS);
    addChips('optSkirt', 'skirt', [{ id: false, name: '👖 裤子' }, { id: true, name: '👗 小裙子' }]);
    this.refreshCreatorActive();
  }

  _setAvatar(key, val) {
    this.avatarCfg[key] = val;
    this.refreshCreatorActive();
    this.h.avatarChange({ ...this.avatarCfg });
    this.h.bloop?.();
  }

  setAvatarConfig(cfg) {
    this.avatarCfg = { ...this.avatarCfg, ...cfg };
    this.refreshCreatorActive();
  }

  refreshCreatorActive() {
    document.querySelectorAll('.creator-panel [data-key]').forEach((b) => {
      const k = b.dataset.key;
      const v = b.dataset.val;
      const cur = String(this.avatarCfg[k]);
      b.classList.toggle('active', v === cur);
    });
    // 不戴头饰时，头饰颜色变淡
    const hatRow = $('optHatColor');
    if (hatRow) {
      const off = this.avatarCfg.hat === 'none';
      hatRow.style.opacity = off ? '0.35' : '1';
      hatRow.style.pointerEvents = off ? 'none' : 'auto';
    }
  }

  randomizeAvatar() {
    const pick = (arr) => arr[(Math.random() * arr.length) | 0];
    const hat = pick(HATS);
    this.avatarCfg = {
      skin: pick(SKINS),
      hairStyle: pick(HAIR_STYLES).id,
      hairColor: pick(HAIR_COLORS),
      shirt: pick(SHIRT_COLORS),
      pants: pick(PANTS_COLORS),
      hat: hat.id,
      hatColor: pick(HAT_COLORS),
      skirt: Math.random() < 0.45,
    };
    this.refreshCreatorActive();
  }

  // ------------------------------------------------------------ HUD
  setStars(n) {
    $('starCount').textContent = String(n);
    $('bookCount').textContent = String(n);
  }

  showWord(entry, onRepeat) {
    this.hideDialogue();
    if (this._questBarOn) $('questBar').classList.add('temp-hide');
    $('wcEmoji').textContent = entry.emoji;
    $('wcEn').textContent = entry.word;
    $('wcZh').textContent = entry.zh;
    const ipa = PHONETICS[entry.word] || '';
    $('wcIpa').textContent = ipa;
    $('wcIpa').style.display = ipa ? '' : 'none';
    const card = $('wordCard');
    card.classList.add('show');
    this._ringSpeaker();
    clearTimeout(this._wcTimer);
    // 自动收起走 hideWord()：同步移除任务条的 temp-hide，避免任务条一直透明（B2）
    this._wcTimer = setTimeout(() => this.hideWord(), 6000);
    this._lastWord = entry;
  }

  _ringSpeaker() {
    const btn = $('btnRepeat');
    btn.classList.remove('ringing');
    // 触发重绘以重启动画
    void btn.offsetWidth;
    btn.classList.add('ringing');
  }

  ringSpeaker() {
    this._ringSpeaker();
  }

  hideWord() {
    $('wordCard').classList.remove('show');
    clearTimeout(this._wcTimer);
    if (this._questBarOn) $('questBar').classList.remove('temp-hide');
  }

  // ------------------------------------------------------------ 复习卡（听音选图）
  showReviewCard({ index, total, options, onPick }) {
    this.hideWord();
    this.hideDialogue();
    $('rvProgress').textContent = `${index + 1} / ${total}`;
    $('rvTip').textContent = '听声音，点出正确的图片';
    const box = $('rvOptions');
    box.innerHTML = '';
    options.forEach((o, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'rv-opt';
      b.dataset.i = String(i);
      b.innerHTML = `<span class="rv-emoji">${o.emoji}</span><span class="rv-word">${o.word}</span>`;
      b.addEventListener('click', () => onPick(i));
      box.appendChild(b);
    });
    const card = $('reviewCard');
    card.classList.remove('show');
    void card.offsetWidth; // 重新触发弹出动画
    card.classList.add('show');
    document.body.classList.add('rv-open');
    this.ringReviewSpeaker();
  }

  /** 标记复习选项：'right' 正确高亮；'wrong' 抖动并禁用该选项 */
  markReviewOption(i, state) {
    const btn = document.querySelector(`#rvOptions .rv-opt[data-i="${i}"]`);
    if (!btn) return;
    if (state === 'right') {
      btn.classList.remove('wrong');
      btn.classList.add('right');
      btn.disabled = true;
    } else {
      btn.classList.remove('wrong');
      void btn.offsetWidth;
      btn.classList.add('wrong');
      btn.disabled = true;
    }
  }

  hideReviewCard() {
    const card = $('reviewCard');
    if (card) card.classList.remove('show');
    document.body.classList.remove('rv-open');
  }

  // ------------------------------------------------------------ 传送门提示（靠近门时显示大按钮）
  showPortalPrompt(portal) {
    const btn = $('portalBtn');
    if (!btn) return;
    $('portalIcon').textContent = (portal && portal.icon) || '🚪';
    $('portalText').textContent = (portal && portal.prompt) || '进屋';
    btn.setAttribute('aria-label', (portal && portal.prompt) || '进屋');
    btn.classList.remove('hidden');
    document.body.classList.add('portal-on');
  }

  hidePortalPrompt() {
    const btn = $('portalBtn');
    if (btn) btn.classList.add('hidden');
    document.body.classList.remove('portal-on');
  }

  ringReviewSpeaker() {
    const btn = $('btnRvRepeat');
    if (!btn) return;
    btn.classList.remove('ringing');
    void btn.offsetWidth;
    btn.classList.add('ringing');
  }

  /** 显示人物对话卡（双击人物触发） */
  showDialogue(d) {
    this.hideWord();
    $('dlgEmoji').textContent = d.emoji;
    $('dlgName').textContent = d.name;
    $('dlgNameZh').textContent = d.zhName;
    $('dlgEn').textContent = d.en;
    $('dlgZh').textContent = d.zh;
    const card = $('dialogue');
    card.classList.remove('answered');
    card.classList.toggle('quiz', !!d.quiz);
    // 选项按钮（一问一答）
    const opts = $('dlgOptions');
    opts.innerHTML = '';
    if (d.quiz && d.options) {
      d.options.forEach((o, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'dlg-opt';
        b.dataset.i = String(i);
        b.innerHTML = `<b>${o.en}</b><span>${o.zh}</span>`;
        b.addEventListener('click', () => this.h.answerQuiz(i));
        opts.appendChild(b);
      });
    }
    const ex = $('dlgExchange');
    ex.classList.remove('show');
    ex.innerHTML = '';
    card.classList.remove('show');
    // 触发重绘，重新播放弹出动画
    void card.offsetWidth;
    card.classList.add('show');
    this._lastDialogue = d;
    document.body.classList.add('dlg-open');
    const hint = $('hint');
    if (hint) hint.classList.add('fade');
    clearTimeout(this._dlgTimer);
    this._dlgTimer = setTimeout(() => this.hideDialogue(), d.quiz ? 14000 : 10000);
  }

  /** 问答：宝宝选了回答后，展示"你 + 人物回应"的对话记录 */
  showQuizAnswer({ option, reply, npc, npcZh, emoji, key }) {
    const card = $('dialogue');
    card.classList.add('answered');
    const ex = $('dlgExchange');
    ex.innerHTML =
      `<div class="dlg-line me"><span class="who">🧒</span><div class="txt"><b>${option.en}</b><span>${option.zh}</span></div></div>` +
      `<div class="dlg-line"><span class="who">${emoji}</span><div class="txt"><b>${reply.en}</b><span>${npcZh}：${reply.zh}</span></div></div>`;
    ex.classList.add('show');
    if (this._lastDialogue) {
      this._lastDialogue.tts = reply.en;
      this._lastDialogue.en = reply.en;
      this._lastDialogue.zh = reply.zh;
      // 回放用问答回应音频（quiz/<npc>-r<i>.mp3）；不再依赖不存在的 reply.key（B9）
      this._lastDialogue.key = key || reply.key || null;
      this._lastDialogue.quiz = false;
      this._lastDialogue.answered = true;
      this._lastDialogue.npc = npc;
    }
    clearTimeout(this._dlgTimer);
    this._dlgTimer = setTimeout(() => this.hideDialogue(), 12000);
  }

  hideDialogue() {
    const card = $('dialogue');
    if (card) card.classList.remove('show');
    document.body.classList.remove('dlg-open');
    clearTimeout(this._dlgTimer);
  }

  ringDialogue() {
    const btn = $('btnDlgRepeat');
    btn.classList.remove('ringing');
    void btn.offsetWidth;
    btn.classList.add('ringing');
  }

  setHint(text, autoHideMs = 0) {
    const el = $('hint');
    el.textContent = text;
    el.classList.remove('fade');
    clearTimeout(this._hintTimer);
    if (autoHideMs > 0) {
      this._hintTimer = setTimeout(() => el.classList.add('fade'), autoHideMs);
    }
  }

  hideHint() {
    const el = $('hint');
    if (el) el.classList.add('fade');
  }

  toast(text, ms = 1800) {
    const el = $('toast');
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.remove('show'), ms);
  }

  /** 首次进入世界时短暂提示"右侧滑动转视角" */
  showCamHint(ms = 6000) {
    const el = $('camHint');
    if (!el) return;
    el.classList.remove('hidden');
    clearTimeout(this._camHintTimer);
    if (ms > 0) this._camHintTimer = setTimeout(() => el.classList.add('hidden'), ms);
  }

  hideCamHint() {
    const el = $('camHint');
    if (!el) return;
    clearTimeout(this._camHintTimer);
    el.classList.add('hidden');
  }

  showRotateTip(ms = 3600) {
    const el = $('rotateTip');
    if (!el) return;
    el.classList.remove('hidden');
    setTimeout(() => el.classList.add('hidden'), ms);
  }

  // ------------------------------------------------------------ 听音找物任务
  showQuestBar() {
    this._questBarOn = true;
    const el = $('questBar');
    el.classList.remove('hidden', 'temp-hide');
  }

  hideQuestBar() {
    this._questBarOn = false;
    const el = $('questBar');
    el.classList.add('hidden');
    el.classList.remove('temp-hide');
  }

  updateQuestBar({ sub, dots } = {}) {
    if (sub !== undefined) $('qbSub').textContent = sub;
    if (dots) {
      const box = $('qbDots');
      box.innerHTML = '';
      for (const d of dots) {
        const i = document.createElement('i');
        if (d === 'done') i.className = 'done';
        else if (d === 'now') i.className = 'now';
        box.appendChild(i);
      }
    }
  }

  ringQuestSpeaker() {
    const btn = $('qbRepeat');
    if (!btn) return;
    btn.classList.remove('ringing');
    void btn.offsetWidth;
    btn.classList.add('ringing');
  }

  showQuestDone({ count = 3 } = {}) {
    this.hideWord();
    this.hideDialogue();
    const stickers = ['⭐', '🌟', '🏅', '🎈', '🍭', '🌈', '🦄', '🐻', '🎁', '💎', '🎨', '🪄'];
    const picked = [];
    while (picked.length < 3 && picked.length < stickers.length) {
      const e = stickers[(Math.random() * stickers.length) | 0];
      if (!picked.includes(e)) picked.push(e);
    }
    $('qdStickers').innerHTML = picked.map((e, i) => `<span class="qd-sticker s${i}">${e}</span>`).join('');
    $('qdSub').textContent = `你完成了 ${count} 个找一找任务，真厉害！`;
    $('questDone').classList.remove('hidden');
  }

  hideQuestDone() {
    const el = $('questDone');
    if (el) el.classList.add('hidden');
  }

  /** 目标方向指针：p=null 隐藏；{x,y,angle,onTarget,dist} */
  setPointer(p) {
    const el = $('pointer');
    if (!el) return;
    const prev = this._ptr;
    if (!p) {
      if (prev.vis) {
        el.classList.add('hidden');
        prev.vis = false;
      }
      return;
    }
    const x = Math.round(p.x * 2) / 2;
    const y = Math.round(p.y * 2) / 2;
    const a = Math.round(p.angle);
    const on = !!p.onTarget;
    const d = Math.round(p.dist);
    if (!prev.vis || prev.x !== x || prev.y !== y || prev.a !== a || prev.on !== on || prev.d !== d) {
      el.style.transform = `translate(${x}px, ${y}px)`;
      $('ptrArrow').style.transform = `translate(-50%, -50%) rotate(${a}deg)`;
      $('ptrDist').textContent = `${d}m`;
      el.classList.toggle('on-target', on);
      if (!prev.vis) el.classList.remove('hidden');
      this._ptr = { x, y, a, on, d, vis: true };
    }
  }

  // ------------------------------------------------------------ 新手引导
  showTutorial(step, text, opts = {}) {
    const el = $('tutorial');
    el.classList.remove('hidden');
    el.classList.toggle('near-joy', step === 1);
    el.classList.toggle('top', step !== 1);
    $('tutText').textContent = text;
    $('tutHand').style.display = opts.hand ? 'block' : 'none';
    const dots = $('tutSteps').children;
    for (let i = 0; i < dots.length; i++) {
      dots[i].className = i < step - 1 ? 'done' : i === step - 1 ? 'on' : '';
    }
  }

  hideTutorial() {
    const el = $('tutorial');
    if (el) el.classList.add('hidden');
  }

  // ------------------------------------------------------------ 安装提示（PWA）
  showInstallTip(text, canInstall) {
    const el = $('installTip');
    if (!el) return;
    $('installText').textContent = text;
    $('btnInstall').style.display = canInstall ? '' : 'none';
    el.classList.remove('hidden');
  }

  hideInstallTip() {
    const el = $('installTip');
    if (el) el.classList.add('hidden');
  }

  // ------------------------------------------------------------ 分享 / 安装引导（方案 A）
  openShare(canvas, url, install) {
    const box = $('sharePreview');
    if (box) {
      box.innerHTML = '';
      if (canvas) {
        canvas.className = 'share-canvas';
        box.appendChild(canvas);
      }
    }
    const link = $('shareLink');
    if (link) link.textContent = url;
    const txt = $('shareInstallText');
    const btn = $('btnShareInstall');
    if (txt) txt.textContent = (install && install.text) || '像 App 一样全屏玩，离线也能用';
    if (btn) btn.classList.toggle('hidden', !(install && install.mode === 'prompt'));
    const sh = $('shareSheet');
    if (sh) sh.classList.remove('hidden');
  }

  showWxTip() {
    const el = $('wxTip');
    if (el) el.classList.remove('hidden');
  }

  hideWxTip(remember) {
    const el = $('wxTip');
    if (el) el.classList.add('hidden');
    if (remember) {
      try { sessionStorage.setItem('fwl-wx-tip', '1'); } catch (e) { /* ignore */ }
    }
  }

  showIosInstall() {
    const el = $('iosInstall');
    if (el) el.classList.remove('hidden');
  }

  hideIosInstall(remember) {
    const el = $('iosInstall');
    if (el) el.classList.add('hidden');
    if (remember) {
      try { localStorage.setItem('fairy-word-land-ios-hint', '1'); } catch (e) { /* ignore */ }
    }
  }

  // ------------------------------------------------------------ 单词本
  openCollection(allWords, learned, onPick) {
    this.allWords = allWords;
    this.learned = learned;
    this._onPick = onPick;
    this._renderCollection();
    $('collection').classList.remove('hidden');
  }

  refreshCollection() {
    if (!$('collection').classList.contains('hidden')) this._renderCollection();
  }

  _renderCollection() {
    const learned = this.learned;
    const all = this.allWords;
    $('colCount').textContent = String(learned.size);
    $('colTotal').textContent = String(all.length);
    $('colBar').style.width = `${all.length ? (learned.size / all.length) * 100 : 0}%`;

    // 分类 tabs
    const tabsEl = $('colTabs');
    tabsEl.innerHTML = '';
    const cats = [{ id: 'all', name: '全部' }];
    for (const [id, c] of Object.entries(CATEGORIES)) {
      if (all.some((w) => w.cat === id)) cats.push({ id, name: c.name });
    }
    for (const c of cats) {
      const list = c.id === 'all' ? all : all.filter((w) => w.cat === c.id);
      const got = list.filter((w) => learned.has(w.word)).length;
      const b = document.createElement('button');
      b.className = `col-tab${this.colTab === c.id ? ' active' : ''}`;
      b.innerHTML = `${c.name}<small>${got}/${list.length}</small>`;
      b.addEventListener('click', () => {
        this.colTab = c.id;
        this.h.tap?.();
        this._renderCollection();
      });
      tabsEl.appendChild(b);
    }

    // 网格
    const grid = $('colGrid');
    grid.innerHTML = '';
    const list = this.colTab === 'all' ? all : all.filter((w) => w.cat === this.colTab);
    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'col-empty';
      empty.textContent = '还没有收集到单词，快去世界里点一点吧！';
      grid.appendChild(empty);
      return;
    }
    // 已收集的排前面
    const sorted = [...list].sort((a, b) => Number(learned.has(b.word)) - Number(learned.has(a.word)));
    for (const w of sorted) {
      const got = learned.has(w.word);
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `col-item${got ? '' : ' locked'}`;
      el.innerHTML = `<div class="ci-emoji">${got ? w.emoji : '❓'}</div><div class="ci-en">${got ? w.word : '? ? ?'}</div><div class="ci-zh">${got ? w.zh : '去找到它'}</div>`;
      el.addEventListener('click', () => {
        if (got) {
          this.h.speakWord(w);
        } else {
          this.toast('还没有找到它，去世界里逛一逛吧！');
        }
      });
      grid.appendChild(el);
    }
  }

  // ------------------------------------------------------------ 设置
  openSettings(state, report) {
    if (state) {
      $('setVoice').checked = !!state.voice;
      $('setMusic').checked = !!state.music;
      $('setSfx').checked = !!state.sfx;
      $('setLowPower').checked = !!state.lowPower;
    }
    this._clearArmed = false;
    $('btnClear').textContent = '🧹 清空单词本';
    this._report = report || null;
    this.renderReport(report);
    $('settings').classList.remove('hidden');
  }

  // ------------------------------------------------------------ 朗读状态 / 语速 / 录音条
  setSpeaking(on) {
    document.body.classList.toggle('speaking', !!on);
  }

  setRate(rate) {
    this._rate = rate === 'normal' ? 'normal' : 'slow';
    const normal = this._rate === 'normal';
    $('rateIcon').textContent = normal ? '🐰' : '🐢';
    $('rateLabel').textContent = normal ? '正常' : '慢速';
    $('btnRate').classList.toggle('active', normal);
  }

  /** 跟读录音条：mode = 'rec' | 'play' | null */
  setRecBar(mode, text) {
    const el = $('recBar');
    if (!el) return;
    if (!mode) {
      el.classList.remove('show', 'playing');
      return;
    }
    el.classList.toggle('playing', mode === 'play');
    $('recText').textContent = text || (mode === 'play' ? '🔊 回放中…' : '🎤 录音中… 对着麦克风读一读');
    $('recStop').style.display = mode === 'rec' ? '' : 'none';
    el.classList.add('show');
  }

  // ------------------------------------------------------------ 家长门禁
  showGate(question, options) {
    this._gate = { question, options };
    $('gateQ').textContent = question;
    const box = $('gateOpts');
    box.innerHTML = '';
    options.forEach((v, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'gate-opt';
      b.dataset.i = String(i);
      b.textContent = String(v);
      b.addEventListener('click', () => this.h.gatePick(i));
      box.appendChild(b);
    });
    $('gate').classList.remove('hidden');
  }

  markGateWrong(i) {
    const btn = document.querySelector(`#gateOpts .gate-opt[data-i="${i}"]`);
    if (!btn) return;
    btn.classList.remove('wrong');
    void btn.offsetWidth;
    btn.classList.add('wrong');
  }

  hideGate() {
    $('gate').classList.add('hidden');
  }

  // ------------------------------------------------------------ 家长学习报告
  renderReport(data) {
    const box = $('report');
    if (!box) return;
    if (!data) {
      box.innerHTML = '<div class="rp-head"><span class="rp-title">📊 学习报告</span></div><p class="rp-empty">还没有学习记录，快去世界里玩一玩吧！</p>';
      return;
    }
    const maxMs = Math.max(60000, ...data.days.map((d) => d.ms));
    const cols = data.days
      .map((d) => {
        const h = Math.max(4, Math.round((d.ms / maxMs) * 52));
        const mins = d.ms > 0 ? Math.max(1, Math.round(d.ms / 60000)) : 0;
        return `<div class="rp-col${d.isToday ? ' today' : ''}"><i>${mins || ''}</i><div class="rp-bar" style="height:${h}px"></div><em>${d.label}</em></div>`;
      })
      .join('');
    const top = data.topWords.length
      ? data.topWords.map((w) => `<li><span class="e">${w.emoji}</span><span class="w">${w.word}</span><span class="tag">${w.count} 次</span></li>`).join('')
      : '<p class="rp-empty">还没有点读记录</p>';
    const rev = data.review.length
      ? data.review.map((w) => `<li><span class="e">${w.emoji}</span><span class="w">${w.word}</span><span class="tag">${w.reason}</span></li>`).join('')
      : '<p class="rp-empty">太棒了，暂时没有需要复习的单词</p>';
    const weak = (data.weak || []).length
      ? data.weak.map((w) => `<li><span class="e">${w.emoji}</span><span class="w">${w.word}</span><span class="tag">错 ${w.wrong} 次</span></li>`).join('')
      : '<p class="rp-empty">暂时没有错词，真棒！</p>';
    box.innerHTML = `
      <div class="rp-head">
        <span class="rp-title">📊 学习报告</span>
        <button id="btnShareReport" class="rp-share">📤 分享报告</button>
      </div>
      <div class="rp-stats">
        <div class="rp-stat"><b>${data.learned}/${data.total}</b><span>已学单词</span></div>
        <div class="rp-stat"><b>${data.weekMin}</b><span>近 7 天分钟</span></div>
        <div class="rp-stat"><b>${data.totalTaps}</b><span>累计点读</span></div>
        <div class="rp-stat"><b>${data.streak}</b><span>连续学习天</span></div>
      </div>
      <div class="rp-chart">${cols}</div>
      <div class="rp-lists">
        <div class="rp-list"><h4>🔥 最常点读</h4><ul>${top}</ul></div>
        <div class="rp-list"><h4>📌 建议复习</h4><ul>${rev}</ul></div>
        <div class="rp-list rp-weak"><h4>🧩 错词本（需要多练）</h4><ul>${weak}</ul></div>
      </div>`;
  }

  /** 绘制可分享的学习报告图片（返回 canvas） */
  buildReportCanvas(data) {
    const W = 640;
    const H = 1100; // 增加“错词本”一栏
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    // 背景
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#8fd8ff');
    bg.addColorStop(0.55, '#ffe6f2');
    bg.addColorStop(1, '#fff3d6');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    // 卡片
    const pad = 28;
    const rr = (x, y, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    rr(pad, pad, W - pad * 2, H - pad * 2, 36);
    ctx.fill();
    const F = '"Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#4a3f7a';
    ctx.font = `900 38px ${F}`;
    ctx.fillText('🌈 童话英语乐园 · 学习报告', W / 2, 98);
    ctx.fillStyle = '#8a83a8';
    ctx.font = `700 18px ${F}`;
    ctx.fillText(`${data.rangeLabel} · 每天进步一点点`, W / 2, 132);

    // 四个统计
    const stats = [
      [`${data.learned}/${data.total}`, '已学单词'],
      [`${data.weekMin} 分钟`, '近 7 天学习'],
      [`${data.totalTaps} 次`, '累计点读'],
      [`${data.streak} 天`, '连续学习'],
    ];
    const sw = (W - pad * 2 - 32 - 24) / 4;
    stats.forEach(([v, l], i) => {
      const x = pad + 16 + i * (sw + 8);
      ctx.fillStyle = '#fff8ec';
      rr(x, 158, sw, 96, 20);
      ctx.fill();
      ctx.fillStyle = '#ff7a45';
      ctx.font = `900 30px ${F}`;
      ctx.fillText(v, x + sw / 2, 205);
      ctx.fillStyle = '#7a7398';
      ctx.font = `700 15px ${F}`;
      ctx.fillText(l, x + sw / 2, 234);
    });

    // 7 天柱状图
    const chartX = pad + 34;
    const chartY = 290;
    const chartW = W - pad * 2 - 68;
    const chartH = 190;
    ctx.fillStyle = '#fffdf7';
    rr(chartX - 10, chartY, chartW + 20, chartH + 56, 24);
    ctx.fill();
    const maxMs = Math.max(60000, ...data.days.map((d) => d.ms));
    const colW = chartW / 7;
    data.days.forEach((d, i) => {
      const h = Math.max(6, Math.round((d.ms / maxMs) * (chartH - 46)));
      const x = chartX + i * colW + colW / 2;
      const y = chartY + chartH - 26;
      const g = ctx.createLinearGradient(0, y - h, 0, y);
      if (d.isToday) {
        g.addColorStop(0, '#ffd166');
        g.addColorStop(1, '#ff9a5b');
      } else {
        g.addColorStop(0, '#8fd8ff');
        g.addColorStop(1, '#5bb8f0');
      }
      ctx.fillStyle = g;
      rr(x - 20, y - h, 40, h, 9);
      ctx.fill();
      ctx.fillStyle = '#ff8a1f';
      ctx.font = `800 14px ${F}`;
      const mins = d.ms > 0 ? Math.max(1, Math.round(d.ms / 60000)) : 0;
      ctx.fillText(mins ? `${mins}分` : '', x, y - h - 8);
      ctx.fillStyle = '#8a83a8';
      ctx.font = `700 14px ${F}`;
      ctx.fillText(d.label, x, y + 24);
    });

    // 列表：最常点读 / 建议复习 / 错词本
    const listY = 570;
    const lw = (W - pad * 2 - 32 - 14) / 2;
    const drawList = (x, y, w, h, title, rows, color, emptyText) => {
      ctx.fillStyle = '#fffdf7';
      rr(x, y, w, h, 22);
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = color;
      ctx.font = `900 19px ${F}`;
      ctx.fillText(title, x + 18, y + 36);
      ctx.font = `700 17px ${F}`;
      if (!rows.length) {
        ctx.fillStyle = '#9a93b5';
        ctx.fillText(emptyText || '暂无记录', x + 18, y + 72);
      }
      rows.slice(0, 5).forEach((r, i) => {
        const yy = y + 72 + i * 32;
        ctx.fillStyle = '#4a3f7a';
        ctx.fillText(`${r.emoji}  ${r.word}`, x + 18, yy);
        ctx.fillStyle = '#9a93b5';
        ctx.textAlign = 'right';
        ctx.fillText(r.tag, x + w - 16, yy);
        ctx.textAlign = 'left';
      });
    };
    drawList(pad + 16, listY, lw, 236, '🔥 最常点读', data.topWords.map((w) => ({ emoji: w.emoji, word: w.word, tag: `${w.count} 次` })), '#ff7a45');
    drawList(pad + 16 + lw + 14, listY, lw, 236, '📌 建议复习', data.review.map((w) => ({ emoji: w.emoji, word: w.word, tag: w.reason })), '#4a90e2');
    drawList(pad + 16, listY + 250, W - pad * 2 - 32, 206, '🧩 错词本（需要多练）',
      (data.weak || []).map((w) => ({ emoji: w.emoji, word: w.word, tag: `错 ${w.wrong} 次` })), '#e0699a', '暂时没有错词，真棒！');

    ctx.textAlign = 'center';
    ctx.fillStyle = '#9a93b5';
    ctx.font = `700 15px ${F}`;
    ctx.fillText('点物品说英语 · 双击人物聊聊天 · 听音找物复习', W / 2, H - 40);
    return c;
  }

  // ------------------------------------------------------------ WebGL 兜底
  showGLError(title, sub, emoji) {
    $('glTitle').textContent = title || '画面暂时走丢了';
    $('glSub').textContent = sub || '别担心，点一下下面的按钮就能回来。';
    $('glEmoji').textContent = emoji || '😢';
    $('glError').classList.remove('hidden');
  }

  hideGLError() {
    const el = $('glError');
    if (el) el.classList.add('hidden');
  }

  setVoiceNote(text) {
    const el = $('voiceNote');
    if (el) el.textContent = text;
  }

  closeSheet(id) {
    const el = $(id);
    if (el) el.classList.add('hidden');
    if (this.h && this.h.sheetClosed) this.h.sheetClosed(id);
  }
}
