// P3 专项（第二批）：复习卡听音选图 / 错词本 / 录音重入保护 / 问答回放音频 / 低龄触控尺寸与标签
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'tools', 'shots');
fs.mkdirSync(OUT, { recursive: true });
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webmanifest': 'application/manifest+json',
};
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/') p = '/index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch({
  channel: 'msedge', headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

const results = [];
const check = (id, name, ok, extra = '') => {
  results.push({ id, name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  [${id}] ${name}${extra ? '  -> ' + extra : ''}`);
};
const wait = (ms) => page.waitForTimeout(ms);
const shot = (n) => page.screenshot({ path: path.join(OUT, `${n}.png`) });

await page.goto(BASE, { waitUntil: 'load' });
await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 20000 });
await wait(600);
await page.click('#btnStart');
await wait(500);
await page.click('#btnGo');
await wait(1700);
await page.click('#tutSkip');
await wait(1100);
const qOn = await page.evaluate(() => window.__fairy.quest.active);
if (qOn) { await page.click('#qbClose'); await wait(400); }

// ============================================================ P3-1 错词本（F2）：报告数据 + 家长中心 + 分享图片
await page.evaluate(() => {
  const F = window.__fairy;
  F.progress['apple'] = { seen: 2, right: 0, wrong: 3, level: 0, due: 0, last: Date.now() - 2000 };
  F.learned.add('apple');
  F.progress['banana'] = { seen: 1, right: 1, wrong: 1, level: 1, due: 0, last: Date.now() - 1000 };
  F.learned.add('banana');
});
const rep = await page.evaluate(() => {
  const F = window.__fairy;
  const rd = F.buildReportData();
  F.ui.openSettings({ voice: true, music: true, sfx: true, lowPower: false }, rd);
  const html = document.getElementById('report').innerHTML;
  const c = F.ui.buildReportCanvas(rd);
  const px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let opaque = 0;
  for (let i = 3; i < px.length; i += 4 * 97) if (px[i] > 200) opaque++;
  F.ui.closeSheet('settings');
  return { weak: rd.weak, html, cw: c.width, ch: c.height, opaque };
});
check('P3-1', '学习报告数据包含错词本（按错误次数排序：apple 错 3 次、banana 错 1 次）', rep.weak.length === 2 && rep.weak[0].word === 'apple' && rep.weak[0].wrong === 3 && rep.weak[1].word === 'banana' && rep.weak[1].wrong === 1, JSON.stringify(rep.weak));
check('P3-1', '家长中心报告展示“错词本（需要多练）”与错误次数', rep.html.includes('错词本') && rep.html.includes('错 3 次') && rep.html.includes('错 1 次'), '');
check('P3-1', '分享报告图片新增错词本一栏（640×1100 且已绘制内容）', rep.cw === 640 && rep.ch === 1100 && rep.opaque > 50, JSON.stringify({ w: rep.cw, h: rep.ch, opaque: rep.opaque }));

// ============================================================ P3-2 问答回放使用内置音频（B9）
const quizRes = await page.evaluate(async () => {
  const F = window.__fairy;
  F.ui.showDialogue({
    emoji: '👩', name: 'teacher', zhName: '老师', en: 'Can you say the word "tree"?', zh: '你能说出 tree 吗？',
    tts: 'Can you say the word "tree"?', word: 'teacher', key: { type: 'quiz', word: 'teacher', part: 'q' }, quiz: true,
    options: [{ en: 'Tree! T-R-E-E!', zh: 'Tree！' }, { en: 'I can try. Tree!', zh: '我试试。' }],
  });
  F.handlers.answerQuiz(0);
  await new Promise((r) => setTimeout(r, 120));
  const key = F.ui._lastDialogue && F.ui._lastDialogue.key;
  F.handlers.repeatDialogue();
  await new Promise((r) => setTimeout(r, 120));
  const last = F.audio.lastPlayed;
  F.ui.hideDialogue();
  return { key, path: last && last.path, text: last && last.text };
});
check('P3-2', '一问一答选完后点“再听一次”：回放内置回应音频（quiz/teacher-r1.mp3），不再回退系统语音', quizRes.key && quizRes.key.type === 'quiz' && quizRes.key.word === 'teacher' && quizRes.key.part === 'r0' && quizRes.path === 'quiz/teacher-r1.mp3', JSON.stringify(quizRes));

// ============================================================ P3-3 复习卡（F1）：听音选图，答对升级 / 答错重播
const rv0 = await page.evaluate(() => {
  const F = window.__fairy;
  F.handlers.startReview();
  const card = document.getElementById('reviewCard');
  const r = F.review;
  return {
    active: r.active, show: card.classList.contains('show'), total: r.queue.length,
    options: [...document.querySelectorAll('#rvOptions .rv-opt')].map((b) => b.querySelector('.rv-word').textContent),
    emojis: [...document.querySelectorAll('#rvOptions .rv-emoji')].map((b) => b.textContent),
    progress: document.getElementById('rvProgress').textContent,
    canJoy: F.handlers.canJoystick(),
    bodyOpen: document.body.classList.contains('rv-open'),
  };
});
check('P3-3', '点“复习”进入听音选图：显示复习卡、3 个不重复表情选项、进度 1 / 5，并暂停摇杆', rv0.active && rv0.show && rv0.total === 5 && rv0.options.length === 3 && new Set(rv0.emojis).size === 3 && rv0.progress === '1 / 5' && rv0.canJoy === false && rv0.bodyOpen, JSON.stringify(rv0));
await wait(500);
await shot('86-p3-review-card');

// 逐题作答：先点错一次（校验抖动/禁用/错词+1），再点对（校验升级、间隔变长、进入下一题）
const rvSteps = [];
let rvOk = true;
for (let k = 0; k < 5; k++) {
  const cur = await page.evaluate(() => {
    const r = window.__fairy.review;
    return { active: r.active, index: r.index, word: r.current && r.current.word, answer: r.current && r.current.answer, total: r.queue.length, p: { ...(window.__fairy.progress[r.current.word] || {}) } };
  });
  if (!cur.active || cur.answer === undefined) { rvOk = false; break; }
  const wrongIdx = cur.answer === 0 ? 1 : 0;
  const w1 = await page.evaluate((wi) => {
    const F = window.__fairy;
    const btns = document.querySelectorAll('#rvOptions .rv-opt');
    btns[wi].click();
    const p = F.progress[F.review.current.word] || {};
    return { wrongCls: btns[wi].classList.contains('wrong'), disabled: btns[wi].disabled, wrong: p.wrong || 0, locked: F.review.locked, sameWord: F.review.current.word };
  }, wrongIdx);
  const beforeP = cur.p;
  // 再点对
  const w2 = await page.evaluate((ai) => {
    const F = window.__fairy;
    const btns = document.querySelectorAll('#rvOptions .rv-opt');
    const word = F.review.current.word;
    btns[ai].click();
    const p = F.progress[word] || {};
    return { rightCls: btns[ai].classList.contains('right'), right: p.right || 0, level: p.level || 0, due: p.due || 0, now: Date.now(), locked: F.review.locked };
  }, cur.answer);
  // 等进入下一题或结束
  let next = null;
  for (let i = 0; i < 40; i++) {
    await wait(150);
    next = await page.evaluate(() => ({ active: window.__fairy.review.active, index: window.__fairy.review.index }));
    if (!next.active || next.index > cur.index) break;
  }
  rvSteps.push({ word: cur.word, wrongCls: w1.wrongCls, disabled: w1.disabled, wrongInc: w1.wrong === (beforeP.wrong || 0) + 1, rightCls: w2.rightCls, rightInc: w2.right === (beforeP.right || 0) + 1, levelUp: w2.level === Math.min(4, (beforeP.level || 0) + 1), dueFuture: w2.due > w2.now, advanced: !next.active || next.index > cur.index });
  if (!(w1.wrongCls && w1.disabled && w1.wrong === (beforeP.wrong || 0) + 1 && w2.rightCls && w2.right === (beforeP.right || 0) + 1 && w2.level === Math.min(4, (beforeP.level || 0) + 1) && w2.due > w2.now && (!next.active || next.index > cur.index))) rvOk = false;
}
const rvEnd = await page.evaluate(() => ({ active: window.__fairy.review.active, show: document.getElementById('reviewCard').classList.contains('show'), bodyOpen: document.body.classList.contains('rv-open'), toast: document.getElementById('toast').textContent, canJoy: window.__fairy.handlers.canJoystick() }));
check('P3-3', '答错：选项抖动并禁用、错词 +1，仍停留当前题；答对：高亮正确、等级 +1、复习间隔延后并进入下一题', rvOk && rvSteps.length === 5, JSON.stringify(rvSteps));
check('P3-3', '5 题全部答完自动结束：复习卡收起、恢复摇杆、提示复习完成', !rvEnd.active && !rvEnd.show && !rvEnd.bodyOpen && rvEnd.canJoy && /复习完成/.test(rvEnd.toast), JSON.stringify(rvEnd));

// 同一题连续错两次：展示正确答案并自动进入下一题，同时降级（尽快再练）
const rv2 = await page.evaluate(async () => {
  const F = window.__fairy;
  F.progress['apple'] = { seen: 1, right: 0, wrong: 0, level: 2, due: 0, last: 0 };
  F.learned.add('apple');
  F.handlers.startReview();
  const r = F.review;
  const cur = { word: r.current.word, answer: r.current.answer, index: r.index };
  const beforeWrong = (F.progress[cur.word] || {}).wrong || 0;
  const wrongIdxs = [0, 1, 2].filter((i) => i !== cur.answer);
  const btns = () => document.querySelectorAll('#rvOptions .rv-opt');
  btns()[wrongIdxs[0]].click();
  await new Promise((res) => setTimeout(res, 120));
  const after1 = { locked: r.locked, wrongInc: ((F.progress[cur.word] || {}).wrong || 0) === beforeWrong + 1 };
  btns()[wrongIdxs[1]].click();
  await new Promise((res) => setTimeout(res, 120));
  const p = F.progress[cur.word] || {};
  const after2 = { locked: r.locked, correctMarked: btns()[cur.answer].classList.contains('right'), wrongInc2: (p.wrong || 0) === beforeWrong + 2, dueSoon: p.due > Date.now() && p.due < Date.now() + 30 * 60 * 1000 };
  for (let i = 0; i < 40; i++) {
    await new Promise((res) => setTimeout(res, 150));
    if (!r.active || r.index > cur.index) break;
  }
  const advanced = !r.active || r.index > cur.index;
  F.handlers.closeReview();
  return { after1, after2, advanced, word: cur.word };
});
check('P3-3', '同一题连续错两次：标出正确答案并自动进入下一题，同时安排 10 分钟后尽快再练', rv2.after1.locked === false && rv2.after1.wrongInc && rv2.after2.locked === true && rv2.after2.correctMarked && rv2.after2.wrongInc2 && rv2.after2.dueSoon && rv2.advanced, JSON.stringify(rv2));

// 从单词本也能进入复习
const rvBook = await page.evaluate(async () => {
  const F = window.__fairy;
  F.handlers.openCollection();
  const bookOpen = !document.getElementById('collection').classList.contains('hidden');
  document.getElementById('btnReviewFromBook').click();
  await new Promise((r) => setTimeout(r, 150));
  const res = { bookOpen, reviewActive: F.review.active, bookClosed: document.getElementById('collection').classList.contains('hidden') };
  document.getElementById('btnRvClose').click();
  await new Promise((r) => setTimeout(r, 150));
  res.closed = !F.review.active && !document.getElementById('reviewCard').classList.contains('show');
  return res;
});
check('P3-3', '单词本里的“听音选图复习”按钮也能开始复习；点 ✕ 可随时结束', rvBook.bookOpen && rvBook.reviewActive && rvBook.bookClosed && rvBook.closed, JSON.stringify(rvBook));

// ============================================================ P3-4 录音重入保护（B8）
const recRes = await page.evaluate(async () => {
  const md = navigator.mediaDevices;
  const orig = md.getUserMedia.bind(md);
  let calls = 0;
  md.getUserMedia = () => { calls++; return new Promise(() => {}); }; // 模拟权限弹窗/启动中一直挂起
  const F = window.__fairy;
  F.handlers.recordWord();
  F.handlers.recordWord();
  F.handlers.recordWord();
  await new Promise((r) => setTimeout(r, 350));
  const during = { calls, recorder: F.recorder };
  md.getUserMedia = orig;
  return during;
});
check('P3-4', '录音启动中（麦克风权限未返回）连续点击录音按钮只发起一次 getUserMedia，不会并发创建多个录音', recRes.calls === 1 && recRes.recorder === null, JSON.stringify(recRes));

check('P3-5', '桌面端整个流程无页面错误', errors.length === 0, errors.slice(0, 3).join(' | '));
await ctx.close();

// ============================================================ P3-6 手机端低龄触控尺寸与文字标签（U5）
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const mpage = await mctx.newPage();
const merr = [];
mpage.on('pageerror', (e) => merr.push(e.message));
await mpage.goto(BASE, { waitUntil: 'load' });
await mpage.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 20000 });
await mpage.waitForTimeout(700);
await mpage.tap('#btnStart');
await mpage.waitForTimeout(600);
await mpage.tap('#btnGo');
await mpage.waitForTimeout(1700);
await mpage.tap('#tutSkip');
await mpage.waitForTimeout(1200);
const qOnM = await mpage.evaluate(() => window.__fairy.quest.active);
if (qOnM) { await mpage.tap('#qbClose'); await mpage.waitForTimeout(400); }
// 先开任务显示任务条，再点物品弹出单词卡（同时测量两者）
await mpage.evaluate(() => { window.__fairy.quest.start(); });
await mpage.waitForTimeout(700);
await mpage.evaluate(() => {
  const F = window.__fairy;
  const it = F.world.items.find((i) => i.data.word === 'apple');
  const v = it.center.clone().project(F.camera);
  F.handleTap((v.x * 0.5 + 0.5) * innerWidth, (-v.y * 0.5 + 0.5) * innerHeight, performance.now());
});
await mpage.waitForTimeout(600);
const mob = await mpage.evaluate(() => {
  const rect = (el) => ({ w: el.offsetWidth, h: el.offsetHeight }); // 用布局尺寸，不受隐藏态 scale 变换影响
  const tools = [...document.querySelectorAll('.wc-tool')].map(rect);
  const rb = (id) => { const el = document.getElementById(id); return { ...rect(el), label: el.querySelector('.rb-label') ? el.querySelector('.rb-label').textContent : '' }; };
  const handle = document.getElementById('camHandle');
  return {
    tools,
    qbRepeat: rect(document.getElementById('qbRepeat')),
    qbClose: rect(document.getElementById('qbClose')),
    mmReset: rect(document.getElementById('btnCamReset')),
    review: rb('btnReview'), quest: rb('btnQuest'), book: rb('btnBook'),
    handleOpacity: handle ? Number(getComputedStyle(handle).opacity) : 0,
    handlePE: handle ? getComputedStyle(handle).pointerEvents : '',
  };
});
await mpage.screenshot({ path: path.join(OUT, '87-p3-mobile.png') });
const okMin = (o) => o.w >= 44 && o.h >= 44;
check('P3-6', '手机端单词卡工具按钮（拼读/语速/跟读）与任务条喇叭、关闭按钮触控目标均不小于 44px', mob.tools.length === 3 && mob.tools.every(okMin) && okMin(mob.qbRepeat) && okMin(mob.qbClose) && okMin(mob.mmReset), JSON.stringify({ tools: mob.tools, qbRepeat: mob.qbRepeat, qbClose: mob.qbClose, mmReset: mob.mmReset }));
check('P3-6', '右下角按钮改为“图标 + 文字标签”（复习 / 找一找 / 单词本），便于低龄与家长识别', mob.review.label === '复习' && mob.quest.label === '找一找' && mob.book.label === '单词本' && okMin(mob.review) && okMin(mob.quest) && okMin(mob.book), JSON.stringify({ review: mob.review, quest: mob.quest, book: mob.book }));
check('P3-6', '手机端右侧视角把手可见且不拦截点击；页面无错误', mob.handleOpacity > 0.3 && mob.handlePE === 'none' && merr.length === 0, JSON.stringify({ op: mob.handleOpacity, pe: mob.handlePE, errs: merr }));
await mctx.close();

console.log('\n==== 汇总 ====');
const pass = results.filter((r) => r.ok).length;
console.log(`${pass}/${results.length} 通过`);
const fails = results.filter((r) => !r.ok);
if (fails.length) console.log('失败项： ' + fails.map((f) => `[${f.id}] ${f.name}`).join(' | '));
console.log('页面错误：', errors.length ? errors.join(' | ') : '(none)');
await browser.close();
server.close();
process.exit(fails.length ? 1 : 0);
