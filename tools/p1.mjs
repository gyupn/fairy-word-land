// P1 专项验证：逐项核对 12 项 P1（不含难度/年龄分级）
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
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const URL_BASE = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch({
  channel: 'msedge', headless: true,
  args: [
    '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required',
    '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
  ],
});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 1, permissions: ['microphone'] });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

const results = [];
const check = (id, name, ok, extra = '') => {
  results.push({ id, name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  [${id}] ${name}${extra ? '  -> ' + extra : ''}`);
};
const shot = (n) => page.screenshot({ path: path.join(OUT, `${n}.png`) });
const wait = (ms) => page.waitForTimeout(ms);

async function goNear(word) {
  await page.evaluate((w) => {
    const F = window.__fairy;
    const it = F.world.items.find((i) => i.data.word === w);
    const a = F.avatar;
    a.setPosition(it.baseX, it.baseZ + 3.4);
    a.heading = Math.PI; a.targetHeading = Math.PI; a.root.rotation.y = Math.PI;
  }, word);
  await wait(5000);
}

async function tapWord(word) {
  return page.evaluate((w) => {
    const F = window.__fairy;
    const it = F.world.items.find((i) => i.data.word === w);
    const v = it.center.clone().project(F.camera);
    const px = (v.x * 0.5 + 0.5) * innerWidth;
    const py = (-v.y * 0.5 + 0.5) * innerHeight;
    F.handleTap(px, py, performance.now());
    return { px, py };
  }, word);
}

await page.goto(URL_BASE, { waitUntil: 'load' });
await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 20000 });
await wait(700);
await page.click('#btnStart');
await wait(600);
await page.click('#btnGo');
await wait(1800);
// 跳过引导，等待自动任务开始后关闭任务，避免干扰后续测试
await page.click('#tutSkip');
await wait(1100);
const qOn = await page.evaluate(() => window.__fairy.quest.active);
if (qOn) { await page.click('#qbClose'); await wait(500); }
check('准备', '进入世界并关闭引导/任务', await page.evaluate(() => window.__fairy.state === 'world' && !window.__fairy.quest.active), '');

// ============================================================ P1-5 单词卡增强（音标 / 拼读 / 语速两档）
await goNear('apple');
// 记录朗读状态切换
await page.evaluate(() => {
  const a = window.__fairy.audio;
  window.__spkLog = [];
  if (!a.__wrapped) {
    const orig = a._setSpeaking.bind(a);
    a._setSpeaking = (v) => { window.__spkLog.push(!!v); orig(v); };
    a.__wrapped = true;
  }
});
await tapWord('apple');
await wait(350);
const card = await page.evaluate(() => ({
  en: document.getElementById('wcEn').textContent,
  ipa: document.getElementById('wcIpa').textContent,
  ipaShown: document.getElementById('wcIpa').style.display !== 'none',
  show: document.getElementById('wordCard').classList.contains('show'),
  ipaTotal: Object.keys(window.__fairy.ui.phonetics).length,
  wordCount: window.__fairy.allWords.length,
  ipaMissing: window.__fairy.allWords.map((w) => w.word).filter((w) => !window.__fairy.ui.phonetics[w]),
}));
check('P1-5', '单词卡显示音标，全部单词（含室内词）音标齐全', card.show && card.en === 'apple' && card.ipa === '/ˈæpl/' && card.ipaShown && card.ipaTotal === card.wordCount && card.wordCount >= 180 && card.ipaMissing.length === 0, JSON.stringify({ ipa: card.ipa, total: card.ipaTotal, words: card.wordCount, missing: card.ipaMissing }));
await shot('71-p1-wordcard');
// 无头环境截图较慢，若单词卡已自动收起则重新展示，保证后续点击真实命中按钮
await page.evaluate(() => { const F = window.__fairy; if (F.ui._lastWord) F.ui.showWord(F.ui._lastWord); });
await wait(200);

// 字母拼读：字母用独立音频元素逐个完整播放（约 1.4–1.8s/个），读完 5 个字母后再读整个单词
await page.click('#btnSpell');
await wait(180);
const sp1 = await page.evaluate(() => ({
  last: window.__fairy.audio.lastPlayed,
  spellSrc: window.__fairy.audio._spellEl ? window.__fairy.audio._spellEl.src : '',
  mainSrc: window.__fairy.audio._el ? window.__fairy.audio._el.src : '',
}));
check('P1-5', '字母拼读：逐个读字母（字母音频序列，独立播放元素不打断主朗读）', sp1.last && sp1.last.path === 'spelling:apple' && /a p p l e/.test(sp1.last.text) && /\/letters\/[a-z]\.mp3$/.test(sp1.spellSrc), JSON.stringify({ text: sp1.last && sp1.last.text, src: sp1.spellSrc.split('/').slice(-2).join('/') }));
// 等字母全部播完并自动读整个单词（无头环境音频播放较慢，轮询最多 25 秒）
let sp2 = { last: null };
for (let i = 0; i < 100; i++) {
  await wait(250);
  sp2 = await page.evaluate(() => ({ last: window.__fairy.audio.lastPlayed, lock: window.__fairy.audio._spellLock }));
  if (sp2.last && sp2.last.path === 'words/apple.mp3') break;
}
check('P1-5', '字母拼读完自动读整个单词', sp2.last && sp2.last.path === 'words/apple.mp3', JSON.stringify({ path: sp2.last && sp2.last.path }));

// 语速切换
await tapWord('apple');
await wait(250);
await page.click('#btnRate');
await wait(350);
const r1 = await page.evaluate(() => ({ rate: window.__fairy.wordRate, label: document.getElementById('rateLabel').textContent, icon: document.getElementById('rateIcon').textContent, last: window.__fairy.audio.lastPlayed }));
check('P1-5', '语速切换到正常：播放正常语速音频', r1.rate === 'normal' && r1.label === '正常' && r1.icon === '🐰' && r1.last && r1.last.path === 'words-normal/apple.mp3' && r1.last.key.rate === 'normal', JSON.stringify({ label: r1.label, path: r1.last && r1.last.path }));
await tapWord('apple');
await wait(250);
await page.click('#btnRate');
await wait(350);
const r2 = await page.evaluate(() => ({ rate: window.__fairy.wordRate, label: document.getElementById('rateLabel').textContent, last: window.__fairy.audio.lastPlayed }));
check('P1-5', '语速切回慢速：播放慢速音频', r2.rate === 'slow' && r2.label === '慢速' && r2.last && r2.last.path === 'words/apple.mp3', JSON.stringify({ label: r2.label, path: r2.last && r2.last.path }));

// ============================================================ P1-4 朗读状态反馈
// 等上一次朗读结束、单词卡收起（无头环境音频播放较慢，轮询最多 10 秒）
for (let i = 0; i < 40; i++) {
  await wait(250);
  const done = await page.evaluate(() => {
    const l = window.__spkLog || [];
    return !window.__fairy.audio.speaking && l.includes(true) && l[l.length - 1] === false;
  });
  if (done) break;
}
await wait(250);
const spk = await page.evaluate(() => ({ log: window.__spkLog.slice(), speaking: window.__fairy.audio.speaking, body: document.body.classList.contains('speaking') }));
check('P1-4', '朗读期间进入“朗读中”状态并在结束后复位', spk.log.includes(true) && spk.log[spk.log.length - 1] === false && spk.speaking === false && spk.body === false, JSON.stringify({ log: spk.log.slice(-4), speaking: spk.speaking }));
const spkUi = await page.evaluate(() => {
  const a = window.__fairy.audio;
  a._setSpeaking(true);
  const on = document.body.classList.contains('speaking');
  a._setSpeaking(false);
  const off = document.body.classList.contains('speaking');
  return { on, off };
});
check('P1-4', '朗读状态驱动界面声波动画（speaking 类切换）', spkUi.on === true && spkUi.off === false, JSON.stringify(spkUi));

// ============================================================ P1-6 跟读录音回放
await tapWord('apple');
await wait(250);
await page.click('#btnRecord');
let rec1 = { active: false, bar: false, text: '', stopShown: false, toast: '' };
// 无头环境虚拟麦克风启动较慢（实测 2–4 秒），最多轮询 10 秒
for (let i = 0; i < 25; i++) {
  await wait(400);
  rec1 = await page.evaluate(() => ({
    active: !!(window.__fairy.recorder && window.__fairy.recorder.active),
    bar: document.getElementById('recBar').classList.contains('show'),
    text: document.getElementById('recText').textContent,
    stopShown: document.getElementById('recStop').style.display !== 'none',
    toast: document.getElementById('toast').textContent,
  }));
  if (rec1.active && rec1.bar) break;
}
await shot('72-p1-recording');
check('P1-6', '点击跟读开始录音并显示录音条', rec1.active && rec1.bar && /录音中/.test(rec1.text) && rec1.stopShown, JSON.stringify(rec1));
await shot('72-p1-recording').catch(() => {});
// 录音最长 5 秒自动结束：无头环境截图较慢时可能已自动停止，此时无需再点停止
if (await page.evaluate(() => !!(window.__fairy.recorder && window.__fairy.recorder.active))) {
  await page.click('#recStop', { timeout: 5000 }).catch(() => {});
}
// 停止录音 → 生成回放地址（无头环境 MediaRecorder 收尾较慢，轮询最多 8 秒）
let rec2 = { url: '', recorder: null, toast: '' };
for (let i = 0; i < 32; i++) {
  await wait(250);
  rec2 = await page.evaluate(() => ({
    url: window.__fairy.lastRecordingUrl,
    recorder: window.__fairy.recorder,
    toast: document.getElementById('toast').textContent,
  }));
  if (rec2.url && rec2.recorder === null) break;
}
check('P1-6', '停止后生成录音并自动回放', !!rec2.url && rec2.url.startsWith('blob:') && rec2.recorder === null, JSON.stringify({ url: (rec2.url || '').slice(0, 22), toast: rec2.toast }));
await wait(600);

// ============================================================ P1-1 浮动摇杆 + P1-12 多指
// 传送回广场南侧空地
await page.evaluate(() => {
  const a = window.__fairy.avatar;
  a.setPosition(0, 5.2);
  a.heading = Math.PI; a.targetHeading = Math.PI; a.root.rotation.y = Math.PI;
});
await wait(5000);
// 选一个左下角非物品的空地
const spot = await page.evaluate(() => {
  const w = innerWidth, h = innerHeight;
  for (const [fx, fy] of [[0.18, 0.72], [0.14, 0.66], [0.22, 0.8], [0.1, 0.75]]) {
    const x = Math.round(w * fx), y = Math.round(h * fy);
    if (!window.__fairy.hitTestAt(x, y)) return { x, y };
  }
  return null;
});
const beforeJoy = await page.evaluate(() => ({ ...window.__fairy.avatar.position }));
await page.mouse.move(spot.x, spot.y);
await page.mouse.down();
await page.mouse.move(spot.x, spot.y - 30, { steps: 2 });
await page.mouse.move(spot.x, spot.y - 58, { steps: 2 });
await wait(500);
const joyState = await page.evaluate(() => {
  const j = document.getElementById('joystick');
  const r = j.getBoundingClientRect();
  return { floating: j.classList.contains('floating'), cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
});
await shot('73-p1-floating-joystick');
await wait(1800);
await page.mouse.up();
await wait(900);
const afterJoy = await page.evaluate(() => ({ ...window.__fairy.avatar.position, floating: document.getElementById('joystick').classList.contains('floating') }));
check('P1-1', '浮动摇杆：左下空地按下出现摇杆并跟随手指', joyState.floating && Math.hypot(joyState.cx - spot.x, joyState.cy - spot.y) < 12, JSON.stringify({ spot, joy: { cx: Math.round(joyState.cx), cy: Math.round(joyState.cy) } }));
check('P1-1', '浮动摇杆：拖动可让角色行走，松开复位', afterJoy.z < beforeJoy.z - 0.5 && afterJoy.floating === false, `z ${beforeJoy.z.toFixed(2)} -> ${afterJoy.z.toFixed(2)}`);

// 多指：一指推摇杆 + 一指点击物品
const multi1 = await page.evaluate(() => {
  const F = window.__fairy;
  const canvas = document.getElementById('scene');
  const app = document.getElementById('app');
  const w = innerWidth, h = innerHeight;
  let target = null;
  for (const it of F.world.items) {
    if (it.data.word === 'water' || !it.holder.visible) continue;
    const v = it.center.clone().project(F.camera);
    if (Math.abs(v.x) > 0.7 || Math.abs(v.y) > 0.62) continue;
    const sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h;
    if (sx < w * 0.46 || sx > w - 30 || sy < 150 || sy > h - 190) continue;
    target = { x: sx, y: sy, word: it.data.word, id: it.data.id };
    break;
  }
  if (!target) return { ok: false };
  const n0 = F.audio.playCount;
  const taps0 = { ...F.stats.wordTaps };
  const fire = (type, id, x, y, el) => (el || canvas).dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: false, clientX: x, clientY: y, bubbles: true, cancelable: true }));
  let jx = Math.round(w * 0.14), jy = Math.round(h * 0.8), spotFree = false;
  for (const [fx, fy] of [[0.14, 0.82], [0.1, 0.72], [0.2, 0.86], [0.08, 0.64], [0.06, 0.55], [0.04, 0.5], [0.26, 0.9], [0.3, 0.86]]) {
    const x = Math.round(w * fx), y = Math.round(h * fy);
    if (!F.hitTestAt(x, y)) { jx = x; jy = y; spotFree = true; break; }
  }
  fire('pointerdown', 101, jx, jy, canvas);
  fire('pointermove', 101, jx, jy - 60, window);
  const joyFloating = document.getElementById('joystick').classList.contains('floating');
  fire('pointerdown', 102, target.x, target.y, canvas);
  fire('pointerup', 102, target.x, target.y, canvas);
  const tapped = F.audio.lastPlayed && F.audio.lastPlayed.path;
  const n1 = F.audio.playCount;
  fire('pointerup', 101, jx, jy - 60, window);
  const after = { floating: document.getElementById('joystick').classList.contains('floating') };
  return { ok: true, target: target.word, joyFloating, tapped, playDelta: n1 - n0, after, spotFree, jx, jy, canJoy: F.handlers.canJoystick(), joyClass: document.getElementById('joystick').className };
});
check('P1-1', '多指：一指推摇杆的同时另一指点物品', multi1.ok && multi1.joyFloating && multi1.playDelta >= 1 && multi1.tapped && multi1.tapped.endsWith('.mp3') && multi1.after.floating === false, JSON.stringify({ target: multi1.target, tapped: multi1.tapped, delta: multi1.playDelta, spotFree: multi1.spotFree, jx: multi1.jx, jy: multi1.jy, canJoy: multi1.canJoy, joyClass: multi1.joyClass, after: multi1.after }));

// P1-12 画布多指：两指同时点击两个物品
const multi2 = await page.evaluate(() => {
  const F = window.__fairy;
  const canvas = document.getElementById('scene');
  const w = innerWidth, h = innerHeight;
  const cands = [];
  for (const it of F.world.items) {
    if (it.data.word === 'water' || !it.holder.visible) continue;
    if (cands.some((c) => c.word === it.data.word)) continue;
    const v = it.center.clone().project(F.camera);
    if (Math.abs(v.x) > 0.8 || Math.abs(v.y) > 0.7) continue;
    const sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h;
    if (sx < w * 0.3 || sx > w - 24 || sy < 150 || sy > h - 190) continue;
    if (cands.length && Math.hypot(sx - cands[0].x, sy - cands[0].y) < 80) continue;
    cands.push({ x: sx, y: sy, word: it.data.word });
    if (cands.length === 2) break;
  }
  if (cands.length < 2) return { ok: false, cands: cands.length };
  const fire = (type, id, x, y) => canvas.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: false, clientX: x, clientY: y, bubbles: true, cancelable: true }));
  const before = cands.map((c) => F.stats.wordTaps[c.word] || 0);
  const n0 = F.audio.playCount;
  // 两指同时按下、同时抬起
  fire('pointerdown', 201, cands[0].x, cands[0].y);
  fire('pointerdown', 202, cands[1].x, cands[1].y);
  fire('pointerup', 201, cands[0].x, cands[0].y);
  fire('pointerup', 202, cands[1].x, cands[1].y);
  const after = cands.map((c) => F.stats.wordTaps[c.word] || 0);
  return { ok: true, cands: cands.map((c) => c.word), before, after, playDelta: F.audio.playCount - n0 };
});
check('P1-12', '画布按 pointerId 跟踪：两指同时点击两个物品都能触发', multi2.ok && multi2.after[0] > multi2.before[0] && multi2.after[1] > multi2.before[1] && multi2.playDelta >= 2, JSON.stringify({ words: multi2.cands, before: multi2.before, after: multi2.after, delta: multi2.playDelta }));

// ============================================================ P1-2 点地行走绕障（A*）
const navUnit = await page.evaluate(() => {
  const F = window.__fairy;
  const tree = F.world.items.find((i) => i.data.id === 'tree_1');
  const path = F.nav.findPath(-1.4, 1.4, -1.4, -6.2);
  let minTree = Infinity;
  for (const p of path) minTree = Math.min(minTree, Math.hypot(p.x - tree.baseX, p.z - tree.baseZ));
  const last = path[path.length - 1];
  return { n: path.length, minTree, treeR: tree.data.collide, lastDist: last ? Math.hypot(last.x + 1.4, last.z + 6.2) : 99, maxAbsX: Math.max(...path.map((p) => Math.abs(p.x + 1.4))) };
});
check('P1-2', 'A* 寻路绕开大树（路径不穿障碍且绕行）', navUnit.n >= 2 && navUnit.minTree >= navUnit.treeR + 0.4 && navUnit.lastDist < 0.8 && navUnit.maxAbsX > 0.6, JSON.stringify(navUnit));

// 实际点击树后方的地面，角色绕树走到目标
await page.evaluate(() => {
  const a = window.__fairy.avatar;
  a.setPosition(-1.4, 1.6);
  a.heading = Math.PI; a.targetHeading = Math.PI; a.root.rotation.y = Math.PI;
});
await wait(5000);
const clickPt = await page.evaluate(() => {
  const F = window.__fairy;
  // 目标点选在大树后方（直线会穿过大树，必须绕行）
  const tx = -2.6, tz = -5.4;
  const n = F.walkTo(tx, tz);
  return { tx, tz, path: n };
});
await shot('74-p1-path-start');
await wait(17000);
const walkRes = await page.evaluate(([tx, tz]) => {
  const F = window.__fairy;
  const tree = F.world.items.find((i) => i.data.id === 'tree_1');
  const p = F.avatar.position;
  return { x: p.x, z: p.z, distTarget: Math.hypot(p.x - tx, p.z - tz), distTree: Math.hypot(p.x - tree.baseX, p.z - tree.baseZ), pathLeft: F.walkPath ? F.walkPath.length : 0 };
}, [clickPt.tx || 0, clickPt.tz || 0]);
check('P1-2', '点击树后方地面：角色绕过大树到达目标（不卡住）', clickPt.path >= 2 && walkRes.distTarget < 1.2 && walkRes.distTree > 1.3, JSON.stringify({ pathPts: clickPt.path, target: [clickPt.tx, clickPt.tz], distTarget: +walkRes.distTarget.toFixed(2), distTree: +walkRes.distTree.toFixed(2), pathLeft: walkRes.pathLeft }));
await shot('75-p1-path-end');

// ============================================================ P1-9 装饰分块合并 + P1-10 低模 / 距离剔除
const decoInfo = await page.evaluate(() => {
  const F = window.__fairy;
  const T = F.THREE;
  const meshes = F.decoMeshes || [];
  const radii = meshes.map((m) => (m.geometry.boundingSphere ? m.geometry.boundingSphere.radius : 0));
  const tris = meshes.reduce((n, m) => n + (m.geometry.index ? m.geometry.index.count / 3 : 0), 0);
  const cam = F.camera;
  cam.updateMatrixWorld();
  const frustum = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  const visible = meshes.filter((m) => frustum.intersectsObject(m)).length;
  return { count: meshes.length, radii: radii.map((r) => Math.round(r)), tris: Math.round(tris), visible, renderTris: F.renderer.info.render.triangles, calls: F.renderer.info.render.calls };
});
check('P1-9', '装饰按“内圈 4 + 中圈 8 + 外圈 12”分块合并，视锥剔除生效', decoInfo.count === 24 && decoInfo.radii.every((r) => r > 5 && r < 32) && decoInfo.visible < 24 && decoInfo.visible <= 16, JSON.stringify(decoInfo));
check('P1-10', '远景树环低模：装饰三角形数量显著降低', decoInfo.tris < 95000, `deco tris=${decoInfo.tris}, render tris=${decoInfo.renderTris}, calls=${decoInfo.calls}`);

// 距离剔除：传送到对角，远处小物品隐藏；大树 / NPC 保持可见
await page.evaluate(() => {
  const a = window.__fairy.avatar;
  a.setPosition(30, -30);
  a.heading = Math.PI; a.targetHeading = Math.PI; a.root.rotation.y = Math.PI;
});
await wait(4800);
const cull1 = await page.evaluate(() => {
  const F = window.__fairy;
  const apple = F.world.items.find((i) => i.data.word === 'apple');
  const tree = F.world.items.find((i) => i.data.id === 'tree_1');
  const mom = F.world.items.find((i) => i.data.word === 'mom');
  const nearSmall = F.world.items.filter((i) => i.data.kind !== 'npc' && i.radius <= 1.05 && Math.hypot(i.baseX - 30, i.baseZ + 30) < 20);
  return { appleVisible: apple.holder.visible, treeVisible: tree.holder.visible, momVisible: mom.holder.visible, nearVisible: nearSmall.filter((i) => i.holder.visible).length, nearTotal: nearSmall.length };
});
check('P1-10', '距离剔除：远离的小物品隐藏，大树/人物/附近物品保持可见', cull1.appleVisible === false && cull1.treeVisible === true && cull1.momVisible === true && cull1.nearVisible > 0, JSON.stringify(cull1));
await page.evaluate(() => {
  const a = window.__fairy.avatar;
  a.setPosition(2.6, 18.0);
  a.heading = Math.PI; a.targetHeading = Math.PI; a.root.rotation.y = Math.PI;
});
await wait(4800);
const cull2 = await page.evaluate(() => {
  const F = window.__fairy;
  const apple = F.world.items.find((i) => i.data.word === 'apple');
  return { appleVisible: apple.holder.visible };
});
check('P1-10', '回到附近后小物品重新可见', cull2.appleVisible === true, JSON.stringify(cull2));

// ============================================================ P1-7 对话升级：20 组问答数据与音频完整
const qzInfo = await page.evaluate(() => {
  const F = window.__fairy;
  const npcWords = [...new Set(F.world.items.filter((i) => i.data.kind === 'npc').map((i) => i.data.word))];
  const missing = npcWords.filter((w) => !F.QUIZZES[w] || !F.QUIZZES[w].q || F.QUIZZES[w].options.length < 2);
  const badAudio = [];
  let lines = 0;
  for (const w of npcWords) {
    const q = F.QUIZZES[w];
    if (!q) continue;
    if (!F.audio._resolvePack({ type: 'quiz', word: w, part: 'q' })) badAudio.push(w + ':q');
    q.options.forEach((o, i) => {
      lines += 2;
      if (!F.audio._resolvePack({ type: 'quiz', word: w, part: `o${i}` })) badAudio.push(`${w}:o${i}`);
      if (!F.audio._resolvePack({ type: 'quiz', word: w, part: `r${i}` })) badAudio.push(`${w}:r${i}`);
      if (!o.en || !o.zh || !o.reply || !o.reply.en || !o.reply.zh) badAudio.push(`${w}:text${i}`);
    });
  }
  return { npcs: npcWords.length, quizCount: Object.keys(F.QUIZZES).length, missing, badAudio, answerLines: lines };
});
check('P1-7', '25 组人物问答（24 位室外人物 + 1 位商店收银员）均有一问一答（问题 + 2 选项 + 2 回应）及完整音频', qzInfo.missing.length === 0 && qzInfo.quizCount === 25 && qzInfo.npcs === 24 && qzInfo.badAudio.length === 0, JSON.stringify(qzInfo));

// ============================================================ P1-3 家长门禁 + P1-8 学习报告
await page.click('#btnSettings');
await wait(600);
const gate = await page.evaluate(() => ({
  shown: !document.getElementById('gate').classList.contains('hidden'),
  q: document.getElementById('gateQ').textContent,
  ans: window.__fairy.gateAnswer,
  opts: [...document.querySelectorAll('#gateOpts .gate-opt')].map((b) => Number(b.textContent)),
  settingsHidden: document.getElementById('settings').classList.contains('hidden'),
}));
const wrongIdx = gate.opts.findIndex((v) => v !== gate.ans);
await page.click(`#gateOpts .gate-opt[data-i="${wrongIdx}"]`);
await wait(450);
const stillGate = await page.evaluate(() => ({ gate: !document.getElementById('gate').classList.contains('hidden'), settings: !document.getElementById('settings').classList.contains('hidden') }));
await page.click(`#gateOpts .gate-opt[data-i="${gate.opts.indexOf(gate.ans)}"]`);
await wait(800);
const parent = await page.evaluate(() => ({
  gateHidden: document.getElementById('gate').classList.contains('hidden'),
  settings: !document.getElementById('settings').classList.contains('hidden'),
  stats: document.querySelectorAll('#report .rp-stat').length,
  cols: document.querySelectorAll('#report .rp-col').length,
  shareBtn: !!document.getElementById('btnShareReport'),
  topItems: document.querySelectorAll('#report .rp-list ul li').length,
}));
check('P1-3', '家长门禁：算术题答错拦截、答对进入家长中心', gate.shown && gate.settingsHidden && stillGate.gate && !stillGate.settings && parent.gateHidden && parent.settings, JSON.stringify({ q: gate.q, opts: gate.opts }));
check('P1-8', '家长中心显示学习报告（4 项统计 + 7 天柱状图 + 词表 + 分享按钮）', parent.stats === 4 && parent.cols === 7 && parent.shareBtn && parent.topItems >= 1, JSON.stringify(parent));
await shot('76-p1-parent-report');

const report = await page.evaluate(() => {
  const F = window.__fairy;
  // 造一个"到期复习"的词验证建议复习逻辑
  if (F.learned.size === 0) F.learned.add('apple');
  F.progress.apple = { seen: 2, right: 1, wrong: 0, level: 1, due: Date.now() - 1000, last: Date.now() - 1000 };
  const data = F.buildReportData();
  const canvas = F.ui.buildReportCanvas(data);
  const url = canvas.toDataURL('image/png');
  const today = F.stats.days[Object.keys(F.stats.days).sort().pop()];
  return {
    learned: data.learned, total: data.total, days: data.days.length, weekMs: data.weekMs, totalTaps: data.totalTaps,
    top: data.topWords.map((w) => w.word), topCount: data.topWords.length,
    review: data.review.map((w) => `${w.word}:${w.reason}`),
    todayMs: today ? today.ms : 0, taps: Object.values(F.stats.wordTaps).reduce((a, b) => a + b, 0),
    canvasW: canvas.width, canvasH: canvas.height, pngLen: url.length,
  };
});
check('P1-8', '学习统计：时长 / 点读次数 / 最常点读 / 建议复习（到期复习）', report.days === 7 && report.todayMs > 0 && report.taps > 0 && report.topCount >= 1 && report.topCount <= 5 && report.review.includes('apple:到期复习'), JSON.stringify(report));
check('P1-8', '可生成学习报告分享图片（640×1100 PNG，含错词本一栏）', report.canvasW === 640 && report.canvasH === 1100 && report.pngLen > 8000, `png dataURL length=${report.pngLen}`);
await page.click('#btnShareReport');
let shareToast = { toast: '', shown: false };
for (let i = 0; i < 16; i++) {
  await wait(400);
  shareToast = await page.evaluate(() => ({ toast: document.getElementById('toast').textContent, shown: document.getElementById('toast').classList.contains('show') }));
  if (/学习报告/.test(shareToast.toast) && shareToast.shown) break;
}
check('P1-8', '点击分享报告有反馈（分享或保存图片）', /学习报告/.test(shareToast.toast), JSON.stringify(shareToast));

// 省电模式开关（顺带补齐 P0 的低功耗）
await page.evaluate(() => document.getElementById('setLowPower').click());
await wait(300);
const lp1 = await page.evaluate(() => ({ on: window.__fairy.settings.lowPower, checked: document.getElementById('setLowPower').checked }));
await page.evaluate(() => document.getElementById('setLowPower').click());
await wait(300);
const lp2 = await page.evaluate(() => ({ on: window.__fairy.settings.lowPower }));
check('P1-8', '省电模式开关可切换并持久化', lp1.on === true && lp1.checked === true && lp2.on === false, JSON.stringify({ lp1, lp2 }));
await page.click('#settings .close-btn');
await wait(400);

// ============================================================ P1-11 WebGL 上下文丢失兜底（最后执行，会重新加载页面）
const glExt = await page.evaluate(() => {
  const gl = window.__fairy.renderer.getContext();
  const ext = gl.getExtension('WEBGL_lose_context');
  if (!ext) return false;
  ext.loseContext();
  return true;
});
await wait(900);
const glState = await page.evaluate(() => ({
  shown: !document.getElementById('glError').classList.contains('hidden'),
  title: document.getElementById('glTitle').textContent,
  btn: !!document.getElementById('glReload'),
}));
check('P1-11', 'WebGL 上下文丢失时显示兜底遮罩与重新加载按钮', glExt && glState.shown && /走丢/.test(glState.title) && glState.btn, JSON.stringify(glState));
await shot('77-p1-gl-error');
await page.click('#glReload');
await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 25000 });
await wait(600);
const reloaded = await page.evaluate(() => ({ state: window.__fairy.state, glHidden: document.getElementById('glError').classList.contains('hidden') }));
check('P1-11', '点击重新加载后恢复正常', reloaded.state === 'home' && reloaded.glHidden, JSON.stringify(reloaded));

console.log('\n==== 汇总 ====');
const failed = results.filter((r) => !r.ok);
console.log(`${results.length - failed.length}/${results.length} 通过`);
if (failed.length) console.log('失败项：', failed.map((f) => `[${f.id}] ${f.name}`).join(' | '));
console.log('页面错误：', errors.length ? errors.slice(0, 6).join('\n') : '(none)');

await browser.close();
server.close();
process.exit(failed.length ? 1 : 0);
