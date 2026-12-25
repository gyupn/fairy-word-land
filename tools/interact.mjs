// 交互流程自动化验证：角色创建 → 摇杆行走 → 点击发音 → 点击地面移动 → 单词本 → 设置 → 存档
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'tools', 'shots');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/') p = '/index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const URL_BASE = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => {
  window.__spoken = [];
  try {
    const s = window.speechSynthesis;
    if (s) {
      const orig = s.speak.bind(s);
      s.speak = (u) => { try { window.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate, pitch: u.pitch }); } catch (e) { /* ignore */ } try { return orig(u); } catch (e) { /* ignore */ } };
    }
  } catch (e) { /* ignore */ }
});
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

const results = [];
const check = (name, ok, extra = '') => {
  results.push({ name, ok, extra });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  -> ' + extra : ''}`);
};
const shot = (n) => page.screenshot({ path: path.join(OUT, `${n}.png`) });

await page.goto(URL_BASE, { waitUntil: 'load' });
await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 20000 });
await page.waitForTimeout(900);

// ---- 1. 角色创建
await page.click('#btnStart');
await page.waitForTimeout(700);
await page.click('[data-key="hairStyle"][data-val="buns"]');
await page.click('[data-key="skirt"][data-val="true"]');
await page.click('[data-key="hat"][data-val="crown"]');
await page.click('[data-key="shirt"]:nth-child(3)');
await page.waitForTimeout(700);
await shot('51-interact-creator');
const pvCfg = await page.evaluate(() => window.__fairy.ui.avatarCfg);
check('创建页选项更新配置', pvCfg.hairStyle === 'buns' && pvCfg.skirt === true && pvCfg.hat === 'crown', JSON.stringify({ h: pvCfg.hairStyle, s: pvCfg.skirt, hat: pvCfg.hat }));

await page.click('#btnGo');
await page.waitForTimeout(1800);
const applied = await page.evaluate(() => ({ state: window.__fairy.state, cfg: window.__fairy.avatar.config, pos: { ...window.__fairy.avatar.position } }));
check('进入世界并应用角色形象', applied.state === 'world' && applied.cfg.hairStyle === 'buns' && applied.cfg.hat === 'crown' && applied.cfg.skirt === true, JSON.stringify({ state: applied.state, cfg: { h: applied.cfg.hairStyle, hat: applied.cfg.hat, skirt: applied.cfg.skirt } }));
check('角色出生于起点', Math.abs(applied.pos.x) < 0.01 && Math.abs(applied.pos.z - 8.6) < 0.01, JSON.stringify(applied.pos));
await shot('52-interact-world-start');

// ---- 2. 摇杆行走
const joyBox = await page.locator('#joystick').boundingBox();
const jx = joyBox.x + joyBox.width / 2;
const jy = joyBox.y + joyBox.height / 2;
const before = await page.evaluate(() => ({ ...window.__fairy.avatar.position }));
await page.mouse.move(jx, jy);
await page.mouse.down();
await page.mouse.move(jx, jy - 20, { steps: 3 });
await page.mouse.move(jx, jy - 45, { steps: 3 });
await page.waitForTimeout(500);
const knobT = await page.evaluate(() => document.getElementById('joyKnob').style.transform);
await shot('53-interact-joystick');
await page.waitForTimeout(2200);
await page.mouse.up();
await page.waitForTimeout(2600);
const after = await page.evaluate(() => ({ ...window.__fairy.avatar.position, joy: window.__fairy.ui ? 1 : 0 }));
check('摇杆向上拖动 → 角色向北行走', after.z < before.z - 0.8, `z ${before.z.toFixed(2)} -> ${after.z.toFixed(2)}`);
check('摇杆手柄跟随手指', /translate\(/.test(knobT) && !/translate\(0px, 0px\)/.test(knobT), knobT);
const velAfter = await page.evaluate(() => ({ ...window.__fairy.velocity }));
check('松开摇杆后角色停下', Math.abs(velAfter.x) < 0.6 && Math.abs(velAfter.z) < 0.6, JSON.stringify(velAfter));

// ---- 3. 点击物品（带偏移，测试容错）
const itemPt = await page.evaluate(() => {
  const F = window.__fairy;
  // 找屏幕内、非水的最近物品
  const w = innerWidth, h = innerHeight;
  let best = null;
  for (const it of F.world.items) {
    if (it.data.word === 'water') continue;
    const v = it.center.clone().project(F.camera);
    if (Math.abs(v.x) > 0.8 || Math.abs(v.y) > 0.7) continue;
    const sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h;
    if (sy < 110 || sy > h - 190) continue; // 避开 HUD
    if (!best || Math.hypot(sx - w / 2, sy - h / 2) < best.d) best = { x: sx, y: sy, d: Math.hypot(sx - w / 2, sy - h / 2), word: it.data.word, id: it.data.id };
  }
  return best;
});
console.log('target item:', itemPt);
// 点击物品中心附近偏移 14px（幼儿点击不精确）
await page.mouse.click(itemPt.x + 14, itemPt.y + 10);
await page.waitForTimeout(900);
const afterTap = await page.evaluate(() => ({
  last: window.__fairy.audio.lastPlayed,
  count: window.__fairy.audio.playCount,
  learned: [...window.__fairy.learned],
  cardShown: document.getElementById('wordCard').classList.contains('show'),
  cardEn: document.getElementById('wcEn').textContent,
  cardZh: document.getElementById('wcZh').textContent,
  stars: document.getElementById('starCount').textContent,
}));
check('点击物品（带偏移）播放内置单词音频', afterTap.last && afterTap.last.path === `words/${itemPt.word}.mp3` && afterTap.last.text === itemPt.word, JSON.stringify(afterTap.last));
check('单词卡显示正确', afterTap.cardShown && afterTap.cardEn === itemPt.word && afterTap.cardZh.length > 0, `${afterTap.cardEn} / ${afterTap.cardZh}`);
check('收集单词与星星计数', afterTap.learned.includes(itemPt.word) && afterTap.stars === String(afterTap.learned.length), `learned=${afterTap.learned.join(',')} stars=${afterTap.stars}`);
await shot('54-interact-word');

// 重复点击同一物品：不重复计星，但再次发音
await page.mouse.click(itemPt.x, itemPt.y);
await page.waitForTimeout(700);
const again = await page.evaluate(() => ({ learned: window.__fairy.learned.size, count: window.__fairy.audio.playCount }));
check('重复点击不重复计星且再次发音', again.learned === 1 && again.count > afterTap.count, JSON.stringify(again));

// ---- 4. 点击空地走过去
const walkPt = { x: 1090, y: 430 };
const posA = await page.evaluate(() => ({ ...window.__fairy.avatar.position }));
await page.mouse.click(walkPt.x, walkPt.y);
await page.waitForTimeout(300);
const target = await page.evaluate(() => window.__fairy.walkTarget);
check('点击空地设置行走目标', !!target, JSON.stringify(target));
await page.waitForTimeout(2600);
const posB = await page.evaluate(() => ({ ...window.__fairy.avatar.position }));
check('角色走向点击的空地', Math.hypot(posB.x - posA.x, posB.z - posA.z) > 0.8, `(${posA.x.toFixed(1)},${posA.z.toFixed(1)}) -> (${posB.x.toFixed(1)},${posB.z.toFixed(1)})`);
await shot('55-interact-walk');

// ---- 5. 键盘行走
const posK = await page.evaluate(() => ({ ...window.__fairy.avatar.position }));
await page.keyboard.down('d');
await page.waitForTimeout(1600);
await page.keyboard.up('d');
await page.waitForTimeout(500);
const posK2 = await page.evaluate(() => ({ ...window.__fairy.avatar.position }));
check('键盘 D 键向东行走', posK2.x > posK.x + 0.3, `x ${posK.x.toFixed(2)} -> ${posK2.x.toFixed(2)}`);

// ---- 5.5 碰撞：走向大树应被挡住
const col = await page.evaluate(() => {
  const F = window.__fairy;
  const tree = F.world.items.find((i) => i.data.id === 'tree_1');
  F.avatar.setPosition(tree.baseX, tree.baseZ + 1.9);
  F.avatar.heading = Math.PI;
  F.avatar.targetHeading = Math.PI;
  return { tx: tree.baseX, tz: tree.baseZ, r: tree.data.collide };
});
await page.keyboard.down('w');
await page.waitForTimeout(3200);
await page.keyboard.up('w');
await page.waitForTimeout(600);
const colPos = await page.evaluate(() => ({ ...window.__fairy.avatar.position }));
const distTree = Math.hypot(colPos.x - col.tx, colPos.z - col.tz);
check('角色被大树挡住（碰撞）', distTree >= col.r + 0.4 - 0.06 && distTree < 1.85, `dist=${distTree.toFixed(2)} (min ${(col.r + 0.4).toFixed(2)})`);

// ---- 6. 单词本
await page.click('#btnBook');
await page.waitForTimeout(600);
await shot('56-interact-collection');
const colInfo = await page.evaluate(() => ({ count: document.getElementById('colCount').textContent, total: document.getElementById('colTotal').textContent, unlocked: document.querySelectorAll('.col-item:not(.locked)').length, locked: document.querySelectorAll('.col-item.locked').length }));
check('单词本统计正确', Number(colInfo.count) === 1 && Number(colInfo.total) > 60 && colInfo.unlocked === 1, JSON.stringify(colInfo));
const sp1 = await page.evaluate(() => window.__fairy.audio.playCount);
await page.click('.col-item:not(.locked)');
await page.waitForTimeout(600);
const sp2 = await page.evaluate(() => ({ count: window.__fairy.audio.playCount, last: window.__fairy.audio.lastPlayed }));
check('单词本点击已学单词可重听', sp2.count > sp1 && sp2.last && sp2.last.path === `words/${itemPt.word}.mp3`, `${sp1} -> ${sp2.count} ${JSON.stringify(sp2.last)}`);
// 未学卡片提示
await page.click('.col-item.locked');
await page.waitForTimeout(400);
const toastText = await page.evaluate(() => document.getElementById('toast').textContent);
check('点击未收集卡片给出提示', toastText.includes('还没有找到'), toastText);
await page.click('#collection .close-btn');
await page.waitForTimeout(400);

// ---- 7. 家长门禁 + 家长中心（设置）
await page.click('#btnSettings');
await page.waitForTimeout(500);
const gate = await page.evaluate(() => ({
  shown: !document.getElementById('gate').classList.contains('hidden'),
  q: document.getElementById('gateQ').textContent,
  ans: window.__fairy.gateAnswer,
  opts: [...document.querySelectorAll('#gateOpts .gate-opt')].map((b) => Number(b.textContent)),
  settingsHidden: document.getElementById('settings').classList.contains('hidden'),
}));
check('打开设置需通过家长门禁（算术题）', gate.shown && gate.settingsHidden && gate.opts.length === 3 && gate.opts.includes(gate.ans), JSON.stringify({ q: gate.q, opts: gate.opts }));
const wrongIdx = gate.opts.findIndex((v) => v !== gate.ans);
await page.click(`#gateOpts .gate-opt[data-i="${wrongIdx}"]`);
await page.waitForTimeout(500);
const afterWrong = await page.evaluate(() => ({ gate: !document.getElementById('gate').classList.contains('hidden'), settings: !document.getElementById('settings').classList.contains('hidden') }));
check('门禁答错不会进入家长中心', afterWrong.gate && !afterWrong.settings, JSON.stringify(afterWrong));
await page.click(`#gateOpts .gate-opt[data-i="${gate.opts.indexOf(gate.ans)}"]`);
await page.waitForTimeout(800);
const parentOpen = await page.evaluate(() => ({
  gateHidden: document.getElementById('gate').classList.contains('hidden'),
  settings: !document.getElementById('settings').classList.contains('hidden'),
  reportStats: document.querySelectorAll('#report .rp-stat').length,
  reportChart: document.querySelectorAll('#report .rp-col').length,
  topWords: document.querySelectorAll('#report .rp-list ul li').length,
}));
check('答对后进入家长中心并显示学习报告', parentOpen.gateHidden && parentOpen.settings && parentOpen.reportStats === 4 && parentOpen.reportChart === 7, JSON.stringify(parentOpen));
await shot('60-interact-parent-center');

await page.click('#setVoice');
await page.waitForTimeout(300);
const voiceOff = await page.evaluate(() => window.__fairy.settings.voice);
check('设置可关闭单词发音', voiceOff === false);
await page.click('#settings .close-btn');
await page.waitForTimeout(400);
const sp3 = await page.evaluate(() => window.__fairy.audio.playCount);
await page.mouse.click(itemPt.x, itemPt.y);
await page.waitForTimeout(700);
const sp4 = await page.evaluate(() => window.__fairy.audio.playCount);
check('关闭发音后点击物品不再朗读（仍显示单词卡）', sp4 === sp3, `${sp3} -> ${sp4}`);
// 再次打开家长中心（需重新过门禁）并恢复发音
await page.click('#btnSettings');
await page.waitForTimeout(500);
const g2 = await page.evaluate(() => ({ ans: window.__fairy.gateAnswer, opts: [...document.querySelectorAll('#gateOpts .gate-opt')].map((b) => Number(b.textContent)) }));
await page.click(`#gateOpts .gate-opt[data-i="${g2.opts.indexOf(g2.ans)}"]`);
await page.waitForTimeout(700);
await page.click('#setVoice');
await page.waitForTimeout(300);
await page.click('#settings .close-btn');
await page.waitForTimeout(300);

// ---- 8. 刷新后存档保留
await page.reload({ waitUntil: 'load' });
await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 20000 });
await page.waitForTimeout(800);
const savedState = await page.evaluate(() => ({ learned: [...window.__fairy.learned], cfg: window.__fairy.avatarCfg, stars: document.getElementById('starCount').textContent }));
check('刷新后保留已学单词与角色形象', savedState.learned.length === 1 && savedState.cfg.hairStyle === 'buns' && savedState.cfg.hat === 'crown' && savedState.stars === '1', JSON.stringify({ learned: savedState.learned, h: savedState.cfg.hairStyle, hat: savedState.cfg.hat, stars: savedState.stars }));


// ---- 9. 人物双击对话
await page.click('#btnStart');
await page.waitForTimeout(700);
await page.click('#btnGo');
await page.waitForTimeout(2000);

const worldInfo = await page.evaluate(() => {
  const F = window.__fairy;
  const npcs = F.world.items.filter((i) => i.data.kind === 'npc');
  const npcWords = [...new Set(npcs.map((i) => i.data.word))];
  const missing = npcWords.filter((w) => !F.DIALOGUES[w] || !F.DIALOGUES[w].length);
  const noBubble = npcs.filter((i) => !i.bubble).length;
  const words = [...new Set(F.world.items.map((i) => i.data.word))];
  const dialogLines = Object.values(F.DIALOGUES).reduce((n, arr) => n + arr.length, 0);
  const outOfBounds = F.world.items.filter((i) => Math.hypot(i.baseX, i.baseZ) > F.world.bounds).map((i) => i.data.word);
  return { items: F.world.items.length, words: words.length, npcs: npcs.length, npcWords: npcWords.length, missing, noBubble, dialogLines, bounds: F.world.bounds, outOfBounds };
});
check('地图与内容规模', worldInfo.items >= 180 && worldInfo.words >= 110 && worldInfo.npcs >= 20 && worldInfo.bounds > 40, JSON.stringify(worldInfo));
check('每个人物都有对话与头顶气泡', worldInfo.missing.length === 0 && worldInfo.noBubble === 0 && worldInfo.dialogLines >= 60, JSON.stringify({ missing: worldInfo.missing, noBubble: worldInfo.noBubble, dialogLines: worldInfo.dialogLines }));
check('所有物品都在活动范围内', worldInfo.outOfBounds.length === 0, worldInfo.outOfBounds.join(','));

const momPt = await page.evaluate(() => {
  const F = window.__fairy;
  const it = F.world.items.find((i) => i.data.word === 'mom');
  const v = it.center.clone().project(F.camera);
  return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight, inView: Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.9 };
});
console.log('mom on screen:', momPt);
const momInfo = await page.evaluate(() => ({ lines: window.__fairy.DIALOGUES.mom.map((d) => d.en), quiz: window.__fairy.QUIZZES.mom }));
const momLines = momInfo.lines;
const momQuizQ = momInfo.quiz.q.en;
const momAll = [...momLines, momQuizQ];
const momPathOf = (en) => {
  if (en === momQuizQ) return 'quiz/mom-q.mp3';
  const i = momLines.indexOf(en);
  return i >= 0 ? `dialogues/mom-${i + 1}.mp3` : null;
};

// 单击：只读单词
await page.mouse.click(momPt.x, momPt.y);
await page.waitForTimeout(800);
const single = await page.evaluate(() => ({
  dlg: document.getElementById('dialogue').classList.contains('show'),
  word: document.getElementById('wordCard').classList.contains('show'),
  en: document.getElementById('wcEn').textContent,
}));
check('单击人物：显示单词卡、不弹对话', !single.dlg && single.word && single.en === 'mom', JSON.stringify(single));

// 双击（handleTap 带时间戳模拟 180ms 内的两次点击，避免无头低帧率下输入事件排队）
const dblTap = async (word) => {
  return page.evaluate((w) => {
    const F = window.__fairy;
    const it = F.world.items.find((i) => i.data.word === w);
    const v = it.center.clone().project(F.camera);
    const px = (v.x * 0.5 + 0.5) * innerWidth;
    const py = (-v.y * 0.5 + 0.5) * innerHeight;
    const t = performance.now();
    F.handleTap(px, py, t);
    F.handleTap(px, py, t + 180);
    return { px, py, last: F.audio.lastPlayed && F.audio.lastPlayed.path, n: F.audio.playCount };
  }, word);
};
const readDlg = () => page.evaluate(() => ({
  show: document.getElementById('dialogue').classList.contains('show'),
  en: document.getElementById('dlgEn').textContent,
  zh: document.getElementById('dlgZh').textContent,
  name: document.getElementById('dlgName').textContent,
  nameZh: document.getElementById('dlgNameZh').textContent,
  last: window.__fairy.audio.lastPlayed,
  wordShown: document.getElementById('wordCard').classList.contains('show'),
  quiz: document.getElementById('dialogue').classList.contains('quiz'),
  opts: [...document.querySelectorAll('#dlgOptions .dlg-opt')].map((b) => b.querySelector('b').textContent),
  exchange: document.getElementById('dlgExchange').classList.contains('show'),
  exchangeText: document.getElementById('dlgExchange').textContent,
}));

await page.waitForTimeout(6600);
await dblTap('mom');
await page.waitForTimeout(1100);
const d1 = await readDlg();
check('双击人物弹出对话卡', d1.show && momAll.includes(d1.en) && d1.name === 'mom' && d1.nameZh === '妈妈' && d1.zh.length > 0 && !d1.wordShown, JSON.stringify({ en: d1.en, nameZh: d1.nameZh, quiz: d1.quiz }));
check('双击人物播放内置对话/问答音频', d1.last && d1.last.path === momPathOf(d1.en) && d1.last.text === d1.en, JSON.stringify(d1.last));
await shot('57-interact-dialogue');

// 再次双击：换一条（随机袋：不连续重复）
await page.waitForTimeout(600);
await dblTap('mom');
await page.waitForTimeout(1100);
const d2 = await readDlg();
check('再次双击：换到下一条对话（不连续重复）', d2.show && d2.en !== d1.en && momAll.includes(d2.en) && d2.last && d2.last.path === momPathOf(d2.en), `${d1.en.slice(0, 24)} -> ${d2.en.slice(0, 24)} / ${d2.last && d2.last.path}`);

// 对话袋：连续 4 次覆盖 3 条独白 + 1 个问答，且不重复
const seen = [d1.en, d2.en];
for (let i = 0; i < 2; i++) {
  await page.waitForTimeout(500);
  await dblTap('mom');
  await page.waitForTimeout(1100);
  seen.push((await readDlg()).en);
}
const uniq = new Set(seen);
check('人物对话随机轮换（3 条独白 + 1 个问答，一轮不重复）', uniq.size === 4 && seen.every((e) => momAll.includes(e)) && seen.some((e) => e === momQuizQ), JSON.stringify(seen.map((e) => e.slice(0, 18))));

// 一问一答：强制下一次为问答，验证选项 → 回答 → 回应
await page.waitForTimeout(400);
await page.evaluate(() => window.__fairy.dialogueBag.set('mom', ['quiz']));
await dblTap('mom');
await page.waitForTimeout(1100);
const qz = await readDlg();
check('问答模式：显示问题与 2 个回答选项', qz.show && qz.quiz && qz.en === momQuizQ && qz.opts.length === 2 && qz.last && qz.last.path === 'quiz/mom-q.mp3', JSON.stringify({ en: qz.en, opts: qz.opts }));
await shot('58-interact-quiz');
await page.click('#dlgOptions .dlg-opt[data-i="0"]');
await page.waitForTimeout(500);
const ans = await readDlg();
check('选择回答：先朗读宝宝的回答并展示对话记录', ans.exchange && ans.exchangeText.includes(momInfo.quiz.options[0].en) && ans.exchangeText.includes(momInfo.quiz.options[0].zh) && ans.last && ans.last.path === 'quiz/mom-o1.mp3', JSON.stringify({ last: ans.last && ans.last.path, ex: ans.exchangeText.slice(0, 40) }));
await page.waitForTimeout(1500);
const rep = await readDlg();
check('随后朗读人物回应并更新对话记录', rep.exchange && rep.exchangeText.includes(momInfo.quiz.options[0].reply.en) && rep.last && rep.last.path === 'quiz/mom-r1.mp3', JSON.stringify({ last: rep.last && rep.last.path }));
await shot('59-interact-quiz-answer');

// 喇叭重播与关闭
const spDlgBefore = await page.evaluate(() => window.__fairy.audio.playCount);
await page.click('#btnDlgRepeat');
await page.waitForTimeout(700);
const spDlgAfter = await page.evaluate(() => window.__fairy.audio.playCount);
check('对话卡喇叭可重播（回放人物回应）', spDlgAfter > spDlgBefore, `${spDlgBefore} -> ${spDlgAfter}`);
await page.click('#btnDlgClose');
await page.waitForTimeout(500);
const dlgClosed = await page.evaluate(() => document.getElementById('dialogue').classList.contains('show'));
check('对话卡可关闭', dlgClosed === false);

// 传送到小镇，双击医生，验证新区域 + 新人物对话 + 新物品点击
await page.evaluate(() => {
  const a = window.__fairy.avatar;
  a.setPosition(-24.6, 28.8);
  a.heading = Math.PI;
  a.targetHeading = Math.PI;
});
await page.waitForTimeout(5600);
const townPts = await page.evaluate(() => {
  const F = window.__fairy;
  const w = innerWidth, h = innerHeight;
  const proj = (word) => {
    const it = F.world.items.find((i) => i.data.word === word);
    if (!it) return null;
    const v = it.center.clone().project(F.camera);
    return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, inView: Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.85 };
  };
  return { doctor: proj('doctor'), fountain: proj('fountain'), nurse: proj('nurse'), shop: proj('shop') };
});
console.log('town points:', JSON.stringify(townPts));
if (townPts.doctor && townPts.doctor.inView) {
  console.log('dblTap doctor ->', await dblTap('doctor'));
  await page.waitForTimeout(1100);
  const docDlg = await page.evaluate(() => ({
    show: document.getElementById('dialogue').classList.contains('show'),
    name: document.getElementById('dlgName').textContent,
    nameZh: document.getElementById('dlgNameZh').textContent,
    en: document.getElementById('dlgEn').textContent,
    last: window.__fairy.audio.lastPlayed,
  }));
  const docInfo = await page.evaluate(() => ({ lines: window.__fairy.DIALOGUES.doctor.map((d) => d.en), quizQ: window.__fairy.QUIZZES.doctor.q.en }));
  const docExpectedPath = docDlg.en === docInfo.quizQ ? 'quiz/doctor-q.mp3' : (docInfo.lines.includes(docDlg.en) ? `dialogues/doctor-${docInfo.lines.indexOf(docDlg.en) + 1}.mp3` : null);
  check('小镇医生双击对话正常', docDlg.show && docDlg.name === 'doctor' && docDlg.nameZh === '医生' && !!docExpectedPath && docDlg.last && docDlg.last.path === docExpectedPath && docDlg.last.text === docDlg.en, JSON.stringify({ name: docDlg.name, nameZh: docDlg.nameZh, en: docDlg.en.slice(0, 30), path: docDlg.last && docDlg.last.path }));
  await shot('58-interact-dialogue-town');
  await page.click('#btnDlgClose');
  await page.waitForTimeout(400);
}
if (townPts.fountain && townPts.fountain.inView) {
  // 精确点击喷泉左前侧池壁（世界坐标投影），避开站在喷泉前的医生与右侧气球
  const fPt = await page.evaluate(() => {
    const F = window.__fairy;
    const v = new F.THREE.Vector3(-26, 1.7, 21).project(F.camera);
    return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight };
  });
  await page.mouse.click(fPt.x, fPt.y);
  await page.waitForTimeout(800);
  const f = await page.evaluate(() => ({ learned: [...window.__fairy.learned], last: window.__fairy.audio.lastPlayed, card: document.getElementById('wcEn').textContent }));
  check('新物品（喷泉）点击发音', f.learned.includes('fountain') && f.last && f.last.path === 'words/fountain.mp3' && f.card === 'fountain', JSON.stringify(f));
}
await shot('59-interact-town');

console.log('\n==== 汇总 ====');
const failed = results.filter((r) => !r.ok);
console.log(`${results.length - failed.length}/${results.length} 通过`);
if (failed.length) console.log('失败项：', failed.map((f) => f.name).join(' | '));
console.log('页面错误：', errors.length ? errors.join('\n') : '(none)');

await browser.close();
server.close();
process.exit(failed.length ? 1 : 0);
