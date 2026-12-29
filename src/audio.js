// 声音引擎：内置英语音频包 → 原生 TTS → Web Speech 三级回退；合成音效；轻柔背景音乐（Web Audio）
import audioManifest from '../assets/audio/manifest.json';
const NOTE = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98,
};

// 64 个八分音符的八音盒旋律（C 大调五声音阶，温柔循环）
const MELODY = [
  'E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'C5', null,
  'D5', 'E5', 'G5', 'E5', 'D5', null, 'C5', null,
  'E5', 'G5', 'A5', 'C6', 'A5', 'G5', 'E5', null,
  'G5', 'E5', 'D5', 'C5', 'D5', null, 'C5', null,
  'C5', 'D5', 'E5', 'G5', 'A5', 'G5', 'E5', null,
  'D5', 'E5', 'G5', 'A5', 'G5', null, 'E5', null,
  'A5', 'G5', 'E5', 'D5', 'E5', 'D5', 'C5', null,
  'D5', 'E5', 'D5', 'C5', 'C5', null, null, null,
];
const BASS = ['C3', 'A3', 'F3', 'G3', 'C3', 'A3', 'F3', 'G3'];

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.voiceOn = true;
    this.musicOn = true;
    this.sfxOn = true;
    this.voices = [];
    this.enVoice = null;
    this.voiceSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
    this.musicTimer = null;
    this.musicNext = 0;
    this.musicStep = 0;
    this._lastUtter = null;
    this._hidden = false;
    this.pack = audioManifest || {};
    this.audioBase = 'assets/audio/';
    this._el = null;
    this.usePack = true;
    this.lastPlayed = null;
    this.playCount = 0;
    this.speaking = false;
    this._spellLock = false;
    this.onSpeakingChange = null;
    this.onVoicesReady = null;
    this._voicesNotified = false;
    if (this.voiceSupported) {
      this.loadVoices();
      try {
        window.speechSynthesis.onvoiceschanged = () => this.loadVoices();
      } catch (e) { /* ignore */ }
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        this._hidden = document.hidden;
        if (document.hidden) {
          this.stopMusic();
          try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
        } else if (this.musicOn) {
          this.startMusic();
        }
      });
    }
  }

  loadVoices() {
    if (!this.voiceSupported) return;
    try {
      const list = window.speechSynthesis.getVoices() || [];
      if (list.length) {
        this.voices = list;
        this.pickVoice();
        if (this.enVoice && !this._voicesNotified) {
          this._voicesNotified = true;
          try { if (this.onVoicesReady) this.onVoicesReady(this.enVoice); } catch (e) { /* ignore */ }
        }
      }
    } catch (e) { /* ignore */ }
  }

  pickVoice() {
    const vs = this.voices.filter((v) => /^en([-_]|$)/i.test(v.lang || ''));
    if (!vs.length) {
      this.enVoice = null;
      return;
    }
    const score = (v) => {
      const n = `${v.name || ''} ${v.voiceURI || ''}`.toLowerCase();
      const lang = (v.lang || '').replace('_', '-').toLowerCase();
      let s = 0;
      if (lang === 'en-us') s += 6;
      else if (lang === 'en-gb') s += 4;
      else if (lang.startsWith('en')) s += 2;
      if (/samantha|aria|jenny|zira|ava|allison|susan|karen|moira|tessa|michelle|female|natural|neural/.test(n)) s += 7;
      if (/google us english|google uk english female/.test(n)) s += 6;
      if (/google/.test(n)) s += 2;
      if (/mark|david|guy|alex|daniel|fred|male|george|james|ryan|brian|eric|christopher/.test(n)) s -= 8;
      if (v.localService) s += 1;
      return s;
    };
    vs.sort((a, b) => score(b) - score(a));
    this.enVoice = vs[0];
  }

  /** 必须在用户手势中调用：解锁音频上下文并预热语音 */
  unlock() {
    const ctx = this.ensureCtx();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (this.voiceSupported) {
      this.loadVoices();
      // 预热：部分浏览器首次朗读需要一次用户手势内的调用
      try {
        const u = new SpeechSynthesisUtterance(' ');
        u.volume = 0.01;
        u.lang = 'en-US';
        window.speechSynthesis.speak(u);
      } catch (e) { /* ignore */ }
    }
    if (this.musicOn) this.startMusic();
  }

  ensureCtx() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicOn ? 0.055 : 0;
      this.musicGain.connect(this.master);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.9;
      this.sfxGain.connect(this.master);
      // 音频设备异常（无输出设备/被占用）时不产生未捕获错误，避免影响游戏
      try { this.ctx.onerror = () => {}; } catch (e) { /* ignore */ }
    } catch (e) {
      this.ctx = null;
    }
    return this.ctx;
  }

  // ------------------------------------------------------------ 语音
  /** 根据词条 key 找到内置音频路径；没有则返回 null（回退系统语音） */
  _resolvePack(key) {
    if (!this.usePack || !key) return null;
    const m = this.pack;
    try {
      if (key.type === 'word') {
        if (key.rate === 'normal' && m.wordsNormal && m.wordsNormal[key.word]) return m.wordsNormal[key.word];
        return (m.words && m.words[key.word]) || null;
      }
      if (key.type === 'find') return (m.find && m.find[key.word]) || null;
      if (key.type === 'dialogue') {
        const arr = m.dialogues && m.dialogues[key.word];
        return arr && arr[key.index] ? arr[key.index] : null;
      }
      if (key.type === 'letter') return (m.letters && m.letters[key.letter]) || null;
      if (key.type === 'quiz') {
        const qz = m.quiz && m.quiz[key.word];
        if (!qz) return null;
        if (key.part === 'q') return qz.q || null;
        const mm = /^([or])(\d+)$/.exec(key.part || '');
        if (mm) {
          const o = qz.options[+mm[2]];
          return o ? (mm[1] === 'o' ? o.a : o.r) : null;
        }
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  /** 朗读状态（用于喇叭声波动画等反馈） */
  _setSpeaking(v) {
    v = !!v;
    if (v === this.speaking) return;
    if (!v && this._spellLock) return;
    this.speaking = v;
    if (typeof this.onSpeakingChange === 'function') {
      try { this.onSpeakingChange(v); } catch (e) { /* ignore */ }
    }
  }

  /** 播放内置音频，成功返回 true；失败/超时返回 false 以便回退 */
  _playPack(path) {
    // 每次播放分配自增序号：快速连点时，上一次播放的 play() Promise 会因切源而拒绝，
    // 它只应安静地结束自己，绝不能去暂停/静音已经被新播放接管的声音（B3）
    const seq = (this._playSeq = (this._playSeq || 0) + 1);
    return new Promise((resolve) => {
      let settled = false;
      let timer = null;
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        if (seq === this._playSeq && !ok && this._el) {
          try { this._el.pause(); } catch (e) { /* ignore */ }
          this._setSpeaking(false);
        }
        resolve(seq === this._playSeq ? ok : false);
      };
      try {
        if (!this._el) {
          this._el = new Audio();
          this._el.preload = 'auto';
        }
        const el = this._el;
        el.onerror = () => finish(false);
        el.onended = () => { if (this._el === el && seq === this._playSeq) this._setSpeaking(false); };
        if (el.src && !el.paused) {
          try { el.pause(); } catch (e) { /* ignore */ }
        }
        el.src = this.audioBase + path;
        // 真机上通常 < 100ms 即开始播放；超时只用于防止异常卡住（例如文件缺失）
        timer = setTimeout(() => finish(false), 4500);
        const p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (seq !== this._playSeq) { finish(true); return; }
            if (this._el === el) this._setSpeaking(true);
            finish(true);
          }).catch(() => finish(false));
        } else {
          if (seq === this._playSeq) this._setSpeaking(true);
          finish(true);
        }
      } catch (e) {
        finish(false);
      }
    });
  }

  /** 停止拼读用的字母音频元素（不影响主朗读元素） */
  _stopSpellEl() {
    const el = this._spellEl;
    this._spellEl = null;
    if (el) {
      try {
        el.onended = null;
        el.onerror = null;
        el.pause();
      } catch (e) { /* ignore */ }
    }
  }

  /** 播放单个字母音频：独立 Audio 元素，完整播完才返回 true（不截断、不打断主朗读） */
  _playLetter(path) {
    return new Promise((resolve) => {
      let settled = false;
      let el = null;
      let timer = null;
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        if (this._spellEl === el) this._spellEl = null;
        if (el) {
          try {
            el.onended = null;
            el.onerror = null;
            el.pause();
          } catch (e) { /* ignore */ }
        }
        resolve(ok);
      };
      try {
        this._stopSpellEl();
        el = new Audio();
        el.preload = 'auto';
        this._spellEl = el;
        el.onended = () => finish(true);
        el.onerror = () => finish(false);
        el.src = this.audioBase + path;
        timer = setTimeout(() => finish(false), 3200);
        const p = el.play();
        if (p && typeof p.then === 'function') p.catch(() => finish(false));
      } catch (e) {
        finish(false);
      }
    });
  }

  /**
   * 朗读英文文本：优先内置音频包，其次原生 TTS（套壳环境），最后 Web Speech
   * @param {string} text 文本（回退时使用）
   * @param {{rate?:number, pitch?:number, key?:{type:'word'|'find'|'dialogue', word:string, index?:number}}} opts
   */
  speak(text, opts = {}) {
    if (!this.voiceOn) return false;
    this._spellLock = false;
    this._stopSpellEl();
    this._speakToken = (this._speakToken || 0) + 1;
    const token = this._speakToken;
    const path = this._resolvePack(opts.key);
    this.playCount++;
    this.lastPlayed = { text, path: path || null, key: opts.key || null, t: Date.now(), n: this.playCount };
    if (path) {
      this._playPack(path).then((ok) => {
        if (ok || token !== this._speakToken) return;
        // 音频缺失或播放失败：回退系统语音
        this._ttsFallback(text, opts);
      });
      return true;
    }
    return this._ttsFallback(text, opts);
  }

  /**
   * 字母拼读：逐个读出字母（T · R · E · E），最后读出整个单词
   * @param {string} word
   * @param {{rate?:'slow'|'normal'}} opts
   */
  speakSpelling(word, opts = {}) {
    if (!this.voiceOn) return false;
    this._stopSpellEl();
    this._speakToken = (this._speakToken || 0) + 1;
    const token = this._speakToken;
    const letters = (word.toLowerCase().match(/[a-z]/g) || []);
    this.playCount++;
    this.lastPlayed = { text: `${letters.join(' ')} ${word}`, path: `spelling:${word}`, key: { type: 'spelling', word }, t: Date.now(), n: this.playCount };
    // 拼读期间保持"朗读中"状态，避免字母之间闪烁
    this._spellLock = true;
    this._setSpeaking(true);
    let i = 0;
    const next = () => {
      if (token !== this._speakToken) return;
      if (i >= letters.length) {
        // 字母全部读完：读整个单词
        this._spellLock = false;
        this.speak(word, { key: { type: 'word', word, rate: opts.rate }, rate: 0.7, pitch: 1.18 });
        return;
      }
      const ch = letters[i++];
      const path = this.pack.letters && this.pack.letters[ch];
      if (path && this.usePack) {
        // 等这个字母完整播完再读下一个（字母音频约 1.4–1.8 秒，不能用固定短间隔截断）
        this._playLetter(path).then((ok) => {
          if (token !== this._speakToken) return;
          if (ok) next();
          else {
            this._ttsFallback(ch.toUpperCase(), { rate: 0.7, pitch: 1.2 });
            setTimeout(() => { if (token === this._speakToken) next(); }, 520);
          }
        });
      } else {
        // 没有字母音频：回退系统语音读字母
        this._ttsFallback(ch.toUpperCase(), { rate: 0.7, pitch: 1.2 });
        setTimeout(() => { if (token === this._speakToken) next(); }, 520);
      }
    };
    next();
    return true;
  }

  /** 系统语音回退：原生 TTS（Android/iOS 套壳注入）优先，其次 Web Speech */
  _ttsFallback(text, opts = {}) {
    const rate = opts.rate ?? 0.7;
    const pitch = opts.pitch ?? 1.18;
    const native = typeof window !== 'undefined' ? window.NativeTTS : null;
    if (native && typeof native.speak === 'function') {
      try {
        native.speak(text, rate, pitch);
        this._setSpeaking(true);
        const ms = Math.min(9000, 900 + text.length * 75);
        setTimeout(() => this._setSpeaking(false), ms);
        return true;
      } catch (e) { /* 继续回退 Web Speech */ }
    }
    if (!this.voiceSupported) return false;
    const synth = window.speechSynthesis;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = this.enVoice?.lang || 'en-US';
      if (this.enVoice) u.voice = this.enVoice;
      u.rate = rate;
      u.pitch = pitch;
      u.volume = 1;
      u.onstart = () => this._setSpeaking(true);
      u.onend = () => this._setSpeaking(false);
      u.onerror = () => this._setSpeaking(false);
      this._lastUtter = u;
      const token = this._speakToken;
      const doSpeak = () => {
        // 快速连续点击时只朗读最新的内容
        if (token !== this._speakToken) return;
        try {
          synth.resume();
          synth.speak(u);
        } catch (e) { /* ignore */ }
      };
      if (synth.speaking || synth.pending) {
        synth.cancel();
        setTimeout(doSpeak, 70);
      } else {
        doSpeak();
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  stopSpeak() {
    this._speakToken = (this._speakToken || 0) + 1;
    this._spellLock = false;
    this._setSpeaking(false);
    this._stopSpellEl();
    if (this._el) {
      try { this._el.pause(); } catch (e) { /* ignore */ }
    }
    if (this.voiceSupported) {
      try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    }
    try {
      if (typeof window !== 'undefined' && window.NativeTTS && window.NativeTTS.stop) window.NativeTTS.stop();
    } catch (e) { /* ignore */ }
  }

  setVoiceEnabled(v) {
    this.voiceOn = !!v;
    if (!this.voiceOn) this.stopSpeak();
  }

  // ------------------------------------------------------------ 音效
  _tone(freq, at, dur, opts = {}) {
    const ctx = this.ctx;
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = opts.type || 'sine';
    o.frequency.setValueAtTime(freq, at);
    if (opts.slideTo) o.frequency.exponentialRampToValueAtTime(opts.slideTo, at + dur);
    const vol = opts.vol ?? 0.2;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + (opts.attack ?? 0.012));
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g);
    g.connect(opts.dest || this.sfxGain);
    o.start(at);
    o.stop(at + dur + 0.03);
  }

  _noise(at, dur, vol = 0.06) {
    const ctx = this.ctx;
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = vol;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1800;
    src.connect(f);
    f.connect(g);
    g.connect(this.sfxGain);
    src.start(at);
  }

  /** 点击物品的"叮"声 */
  playPop() {
    if (!this.sfxOn) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime + 0.005;
    this._tone(720, t, 0.13, { type: 'sine', vol: 0.16, slideTo: 1080 });
    this._tone(1440, t + 0.02, 0.1, { type: 'triangle', vol: 0.05 });
    this._noise(t, 0.04, 0.03);
  }

  /** 第一次收集到单词的奖励音（上行三音） */
  playStar() {
    if (!this.sfxOn) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    this._tone(NOTE.C6, t, 0.22, { type: 'triangle', vol: 0.13 });
    this._tone(NOTE.E6, t + 0.09, 0.24, { type: 'triangle', vol: 0.13 });
    this._tone(NOTE.G6, t + 0.18, 0.36, { type: 'triangle', vol: 0.14 });
  }

  /** 界面按钮的轻响 */
  playTap() {
    if (!this.sfxOn) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime + 0.005;
    this._tone(520, t, 0.09, { type: 'sine', vol: 0.12, slideTo: 680 });
  }

  /** 按钮返回音 */
  playBack() {
    if (!this.sfxOn) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime + 0.005;
    this._tone(600, t, 0.1, { type: 'sine', vol: 0.1, slideTo: 420 });
  }

  /** 开关门音效：低频滑动 + 轻响（进屋 / 出门） */
  playDoor() {
    if (!this.sfxOn) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime + 0.005;
    this._tone(240, t, 0.22, { type: 'sawtooth', vol: 0.05, slideTo: 170 });
    this._noise(t + 0.05, 0.12, 0.04);
    this._tone(520, t + 0.2, 0.14, { type: 'sine', vol: 0.09, slideTo: 700 });
  }

  /** 角色换装小跳音 */
  playBloop() {
    if (!this.sfxOn) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime + 0.005;
    this._tone(480, t, 0.12, { type: 'triangle', vol: 0.1, slideTo: 760 });
  }

  // ------------------------------------------------------------ 背景音乐
  startMusic() {
    if (!this.musicOn || this.musicTimer || this._hidden) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.musicNext = ctx.currentTime + 0.15;
    this.musicStep = 0;
    this.musicGain.gain.cancelScheduledValues(ctx.currentTime);
    this.musicGain.gain.setTargetAtTime(0.055, ctx.currentTime, 0.4);
    this.musicTimer = setInterval(() => this._scheduleMusic(), 110);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.ctx && this.musicGain) {
      this.musicGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.15);
    }
  }

  _scheduleMusic() {
    const ctx = this.ctx;
    if (!ctx) return;
    const step = 60 / 84 / 2; // 八分音符
    while (this.musicNext < ctx.currentTime + 0.3) {
      const s = this.musicStep % MELODY.length;
      const m = MELODY[s];
      if (m) {
        const f = NOTE[m];
        // 八音盒音色：基音 + 高八度泛音
        this._tone(f, this.musicNext, step * 1.9, { type: 'triangle', vol: 0.5, dest: this.musicGain, attack: 0.01 });
        this._tone(f * 2, this.musicNext, step * 0.7, { type: 'sine', vol: 0.16, dest: this.musicGain });
      }
      if (s % 8 === 0) {
        const b = NOTE[BASS[(s / 8) % BASS.length]];
        this._tone(b, this.musicNext, step * 5.5, { type: 'sine', vol: 0.55, dest: this.musicGain, attack: 0.05 });
        this._tone(b * 2, this.musicNext, step * 3.5, { type: 'sine', vol: 0.18, dest: this.musicGain, attack: 0.05 });
      }
      this.musicNext += step;
      this.musicStep++;
    }
  }

  setMusicEnabled(v) {
    this.musicOn = !!v;
    if (this.musicOn) this.startMusic();
    else this.stopMusic();
  }

  setSfxEnabled(v) {
    this.sfxOn = !!v;
  }
}

export const audio = new AudioEngine();
