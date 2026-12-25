// P2 专项验证：左上角小地图（实时位置 / 随视角旋转 / 任务标记）与右侧滑动视角控制（360° 旋转 + 松手回正）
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
const URL_BASE = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch({
  channel: 'msedge', headless: true,
  args: [
    '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required',
    '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
  ],
});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 1 });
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

await page.goto(URL_BASE, { waitUntil: 'load' });
await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 20000 });
await wait(700);
await page.click('#btnStart');
await wait(600);
await page.click('#btnGo');
await wait(1800);
await page.click('#tutSkip');
await wait(1100);
const qOn = await page.evaluate(() => window.__fairy.quest.active);
if (qOn) { await page.click('#qbClose'); await wait(500); }
await wait(600);

// ============================================================ P2-1 小地图存在且位于左上角、已绘制内容
const mm = await page.evaluate(() => {
  const el = document.getElementById('minimap');
  const c = document.getElementById('minimapCanvas');
  const r = el.getBoundingClientRect();
  const ctx2 = c.getContext('2d');
  const d = ctx2.getImageData(0, 0, c.width, c.height).data;
  let opaque = 0, colors = new Set();
  for (let i = 0; i < d.length; i += 4 * 37) {
    if (d[i + 3] > 200) opaque++;
    colors.add((d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4));
  }
  return { x: r.left, y: r.top, w: r.width, h: r.height, cw: c.width, ch: c.height, opaque, colors: colors.size, last: window.__fairy.minimap && window.__fairy.minimap.last };
});
check('P2-1', '左上角显示小地图（尺寸正常、画布已绘制内容）', mm.x < 40 && mm.y < 60 && mm.w >= 100 && mm.w === mm.h && mm.cw > 0 && mm.opaque > 100 && mm.colors >= 8, JSON.stringify({ pos: [Math.round(mm.x), Math.round(mm.y)], size: Math.round(mm.w), canvas: [mm.cw, mm.ch], colors: mm.colors }));
await shot('77-p2-world-minimap');

// ============================================================ P2-2 实时显示当前位置：移动后标记同步、地图内容变化
const snap = () => page.evaluate(() => {
  const c = document.getElementById('minimapCanvas');
  const u = c.toDataURL();
  let h = 0;
  for (let i = 0; i < u.length; i += 7) h = (h * 31 + u.charCodeAt(i)) >>> 0;
  return { hash: h, last: { ...window.__fairy.minimap.last }, pos: { x: window.__fairy.avatar.position.x, z: window.__fairy.avatar.position.z } };
});
const s0 = await snap();
await page.evaluate(() => { const a = window.__fairy.avatar; a.setPosition(-15, 4.6); });
await wait(700);
const s1 = await snap();
await page.evaluate(() => { const a = window.__fairy.avatar; a.setPosition(24, 24); });
await wait(700);
const s2 = await snap();
const near = (a, b) => Math.abs(a - b) < 0.05;
check('P2-2', '人物移动后小地图标记实时跟随（中心始终为当前位置）', near(s1.last.x, -15) && near(s1.last.z, 4.6) && near(s2.last.x, 24) && near(s2.last.z, 24) && s0.hash !== s1.hash && s1.hash !== s2.hash, JSON.stringify({ s0: [s0.last.x, s0.last.z], s1: [s1.last.x, s1.last.z], s2: [s2.last.x, s2.last.z] }));

// 中心区域应出现橙色人物箭头
const markerPix = await page.evaluate(() => {
  const c = document.getElementById('minimapCanvas');
  const ctx2 = c.getContext('2d');
  const cx = Math.floor(c.width / 2), cy = Math.floor(c.height / 2);
  const d = ctx2.getImageData(cx - 22, cy - 22, 44, 44).data;
  let orange = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i] > 215 && d[i + 1] > 105 && d[i + 1] < 175 && d[i + 2] < 90) orange++;
  }
  return orange;
});
check('P2-2', '小地图中心绘制橙色当前位置标记', markerPix >= 8, `orange px=${markerPix}`);

// ============================================================ P2-3 右侧滑动：视角 360° 旋转，地图跟随旋转
await page.evaluate(() => { const a = window.__fairy.avatar; a.setPosition(0, 8.6); a.heading = Math.PI; a.targetHeading = Math.PI; });
await wait(600);
const camBefore = await page.evaluate(() => ({ x: window.__fairy.camera.position.x, z: window.__fairy.camera.position.z, yaw: window.__fairy.camYaw }));
const dragSamples = [];
const y = 380;
await page.mouse.move(1230, y);
await page.mouse.down();
for (let i = 0; i < 24; i++) {
  await page.mouse.move(1230 - (i + 1) * 40, y);
  await wait(25);
  dragSamples.push(await page.evaluate(() => ({ target: window.__fairy.camYawTarget, yaw: window.__fairy.camYaw, camX: window.__fairy.camera.position.x, camZ: window.__fairy.camera.position.z, mmYaw: window.__fairy.minimap.last.yaw, moving: !!(window.__fairy.camDrag && window.__fairy.camDrag.moved) })));
}
await wait(250);
const mid = await page.evaluate(() => ({ yaw: window.__fairy.camYaw, target: window.__fairy.camYawTarget, camX: window.__fairy.camera.position.x, camZ: window.__fairy.camera.position.z, mmYaw: window.__fairy.minimap.last.yaw, camDrag: !!window.__fairy.camDrag }));
await shot('78-p2-rotated');
// 累计旋转角度（按最短弧展开）
let unwrapped = 0;
for (let i = 1; i < dragSamples.length; i++) {
  let d = dragSamples[i].target - dragSamples[i - 1].target;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  unwrapped += d;
}
const moved = dragSamples.filter((s) => s.moving).length;
check('P2-3', '右侧按住滑动可旋转视角（相机绕人物转动，地图同步旋转）', moved >= 20 && Math.abs(mid.yaw) > 1.5 && Math.abs(mid.yaw - mid.target) < 0.15 && Math.abs(mid.mmYaw - mid.yaw) < 0.05 && Math.hypot(mid.camX - camBefore.x, mid.camZ - camBefore.z) > 3, JSON.stringify({ yaw: +mid.yaw.toFixed(2), mmYaw: +mid.mmYaw.toFixed(2), camMove: +Math.hypot(mid.camX - camBefore.x, mid.camZ - camBefore.z).toFixed(1) }));
check('P2-3', '可 360° 连续旋转（单次横向滑动累计转过一整圈）', unwrapped > Math.PI * 2 - 0.15, `unwrapped=${unwrapped.toFixed(2)} rad`);

// 拖动过程中不触发点击 / 点地行走
const noTap = await page.evaluate(() => ({ walk: window.__fairy.walkPath, word: window.__fairy.ui._lastWord ? window.__fairy.ui._lastWord.word : null }));
check('P2-3', '右侧拖动旋转不会误触发点地行走或点击物品', noTap.walk === null, JSON.stringify(noTap));

// ============================================================ P2-4 松开手指自动回正到人物前方视角
await page.mouse.up();
// 等回正动画结束（无头环境帧率低，用轮询代替固定等待）
for (let i = 0; i < 40; i++) {
  await wait(200);
  const y = await page.evaluate(() => Math.abs(window.__fairy.camYaw));
  if (y < 0.01) break;
}
await wait(300);
const after = await page.evaluate(() => {
  const F = window.__fairy; const p = F.avatar.position;
  return { yaw: F.camYaw, target: F.camYawTarget, camX: F.camera.position.x, camZ: F.camera.position.z, px: p.x, pz: p.z, mmYaw: F.minimap.last.yaw, drag: !!F.camDrag };
});
check('P2-4', '松开手指后自动平滑回正到人物前方视角', !after.drag && after.target === 0 && Math.abs(after.yaw) < 0.02 && Math.abs(after.mmYaw) < 0.02 && after.camZ > after.pz + 8 && Math.abs(after.camX - after.px * 0.88) < 0.8, JSON.stringify({ yaw: +after.yaw.toFixed(3), camOffset: [+(after.camX - after.px * 0.88).toFixed(2), +(after.camZ - after.pz * 0.88).toFixed(2)] }));

// ============================================================ P2-5 右侧小位移仍是点击：点物品正常发音
// 先确保回正动画完全结束
for (let i = 0; i < 20; i++) {
  const y = await page.evaluate(() => Math.abs(window.__fairy.camYaw));
  if (y < 0.01) break;
  await wait(200);
}
const tapRes = await page.evaluate(() => {
  const F = window.__fairy;
  const w = innerWidth, h = innerHeight;
  // 找一个投影在屏幕右侧区域内的物品
  for (const it of F.world.items) {
    if (it.data.word === 'water' || it.data.kind === 'npc' || !it.holder.visible) continue;
    const v = it.center.clone().project(F.camera);
    if (v.z > 1 || v.z < -1) continue;
    const sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h;
    if (sx > w * 0.6 && sx < w * 0.9 && sy > h * 0.25 && sy < h * 0.68) return { x: sx, y: sy, word: it.data.word, before: F.stats.wordTaps[it.data.word] || 0 };
  }
  return null;
});
if (tapRes) {
  await page.mouse.click(tapRes.x, tapRes.y);
  await wait(450);
  const tapped = await page.evaluate((w) => ({ after: window.__fairy.stats.wordTaps[w] || 0, card: document.getElementById('wordCard').classList.contains('show'), last: window.__fairy.ui._lastWord ? window.__fairy.ui._lastWord.word : null, yaw: window.__fairy.camYaw }), tapRes.word);
  check('P2-5', '右侧轻点（未滑动）仍是点击物品：正常发音并弹出单词卡', tapped.after > tapRes.before && tapped.card && Math.abs(tapped.yaw) < 0.05, JSON.stringify({ word: tapRes.word, before: tapRes.before, after: tapped.after, yaw: +tapped.yaw.toFixed(3) }));
} else {
  check('P2-5', '右侧轻点（未滑动）仍是点击物品：正常发音并弹出单词卡', false, '右侧区域没有可点击物品');
}
await page.evaluate(() => { window.__fairy.ui.hideWord(); });
await wait(300);

// ============================================================ P2-6 镜头旋转时摇杆方向以镜头前方为准
await page.evaluate(() => { const a = window.__fairy.avatar; a.setPosition(0, 8.6); window.__fairy.setCamYaw(-Math.PI / 2, true); });
// 等相机旋转到位（无头环境帧率低，轮询相机偏移量）
for (let i = 0; i < 40; i++) {
  await wait(200);
  const ok = await page.evaluate(() => {
    const F = window.__fairy; const c = F.camera.position; const p = F.avatar.position;
    return Math.abs(c.x - (p.x * 0.88 - 12.8)) < 0.4 && Math.abs(F.camYaw + Math.PI / 2) < 0.02;
  });
  if (ok) break;
}
const p0 = await page.evaluate(() => ({ x: window.__fairy.avatar.position.x, z: window.__fairy.avatar.position.z, yaw: window.__fairy.camYaw }));
// 在左下空白区按下（浮动摇杆），垂直向上推（自动找一个没有物品遮挡的空地）
const spot = await page.evaluate(() => {
  const w = innerWidth, h = innerHeight;
  for (const [fx, fy] of [[0.2, 0.72], [0.16, 0.78], [0.12, 0.68], [0.24, 0.82], [0.1, 0.86], [0.3, 0.9], [0.36, 0.66], [0.06, 0.62]]) {
    const x = Math.round(w * fx), y = Math.round(h * fy);
    const el = document.elementFromPoint(x, y);
    const onUi = el && el.closest && el.closest('button, .sheet, .quest-bar, .tutorial, .dialogue, .word-card, #joystick, .minimap');
    if (!onUi && !window.__fairy.hitTestAt(x, y)) return { x, y };
  }
  return null;
});
await page.mouse.move(spot.x, spot.y);
await page.mouse.down();
await page.mouse.move(spot.x, spot.y - 30, { steps: 2 });
await page.mouse.move(spot.x, spot.y - 58, { steps: 2 });
await wait(1000);
const joyState = await page.evaluate(() => ({ floating: document.getElementById('joystick').classList.contains('floating'), jx: window.__fairy.ui._joyCx, jy: window.__fairy.ui._joyCy }));
await page.mouse.up();
await wait(250);
const p1 = await page.evaluate(() => ({ x: window.__fairy.avatar.position.x, z: window.__fairy.avatar.position.z }));
const dx = p1.x - p0.x, dz = p1.z - p0.z;
check('P2-6', '视角旋转后摇杆方向随镜头（镜头朝东时摇杆向上 = 向东走）', joyState.floating && dx > 0.8 && dx > Math.abs(dz) * 2, JSON.stringify({ yaw: +p0.yaw.toFixed(2), dx: +dx.toFixed(2), dz: +dz.toFixed(2), floating: joyState.floating, spot }));
await page.evaluate(() => { window.__fairy.setCamYaw(0); const a = window.__fairy.avatar; a.setPosition(0, 8.6); });
await wait(700);

// ============================================================ P2-7 任务目标在小地图上显示标记
await page.evaluate(() => { window.__fairy.quest.start(); });
await wait(900);
const qm = await page.evaluate(() => ({ active: window.__fairy.quest.active, target: window.__fairy.quest.targetItem ? window.__fairy.quest.targetItem.data.word : null, markers: window.__fairy.minimap.last.markers }));
await shot('79-p2-quest-minimap');
check('P2-7', '听音找物进行中：小地图显示目标位置标记', qm.active && qm.target && qm.markers === 1, JSON.stringify(qm));
await page.evaluate(() => { window.__fairy.quest.stop(true); });
await wait(500);

// ============================================================ P2-8 小地图与既有 HUD 不重叠（桌面）
const overlap = await page.evaluate(() => {
  const r = (id) => { const e = document.getElementById(id); const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
  const hit = (a, b) => !(a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t);
  const mmR = r('minimap'), wcR = r('wordCard');
  document.getElementById('wordCard').classList.add('show');
  const wcShow = r('wordCard');
  return { mm: mmR, wc: wcShow, inter: hit(mmR, wcShow) };
});
check('P2-8', '小地图与单词卡等 HUD 不重叠（桌面 1280×760）', !overlap.inter, JSON.stringify({ mm: [Math.round(overlap.mm.r), Math.round(overlap.mm.b)], wc: [Math.round(overlap.wc.l), Math.round(overlap.wc.t)] }));

// ============================================================ P2-9 手机竖屏布局：小地图可见且不与单词卡重叠
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const mpage = await mctx.newPage();
const merr = [];
mpage.on('pageerror', (e) => merr.push(e.message));
await mpage.goto(URL_BASE, { waitUntil: 'load' });
await mpage.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 20000 });
await mpage.waitForTimeout(700);
await mpage.tap('#btnStart');
await mpage.waitForTimeout(600);
await mpage.tap('#btnGo');
await mpage.waitForTimeout(1800);
await mpage.tap('#tutSkip');
await mpage.waitForTimeout(1300);
const qOnM = await mpage.evaluate(() => window.__fairy.quest.active);
if (qOnM) { await mpage.tap('#qbClose'); await mpage.waitForTimeout(500); }
// 点击苹果弹出单词卡，检查与小地图是否重叠
await mpage.evaluate(() => {
  const F = window.__fairy;
  const it = F.world.items.find((i) => i.data.word === 'apple');
  const v = it.center.clone().project(F.camera);
  F.handleTap((v.x * 0.5 + 0.5) * innerWidth, (-v.y * 0.5 + 0.5) * innerHeight, performance.now());
});
await mpage.waitForTimeout(600);
const mob = await mpage.evaluate(() => {
  const r = (id) => { const e = document.getElementById(id); const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width }; };
  const hit = (a, b) => !(a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t);
  const mmR = r('minimap'), wcR = r('wordCard');
  const pill = r('btnCollectionTop');
  return { mm: mmR, wc: wcR, pill, interWC: hit(mmR, wcR), interPill: hit(mmR, pill), cw: document.getElementById('minimapCanvas').width, cardShown: document.getElementById('wordCard').classList.contains('show') };
});
await mpage.screenshot({ path: path.join(OUT, '80-p2-mobile.png') });
check('P2-9', '手机竖屏（390×844）：小地图在左上角正常显示，不与单词卡、收集胶囊重叠', mob.mm.w >= 90 && mob.mm.l < 30 && mob.mm.t < 40 && mob.cw > 0 && !mob.interWC && !mob.interPill && merr.length === 0, JSON.stringify({ mm: [Math.round(mob.mm.l), Math.round(mob.mm.t), Math.round(mob.mm.w)], card: [Math.round(mob.wc.t), Math.round(mob.wc.b)], interWC: mob.interWC, interPill: mob.interPill, errs: merr }));
await mctx.close();

// ============================================================ 汇总
console.log('\n==== 汇总 ====');
const pass = results.filter((r) => r.ok).length;
console.log(`${pass}/${results.length} 通过`);
const fails = results.filter((r) => !r.ok);
if (fails.length) console.log('失败项： ' + fails.map((f) => `[${f.id}] ${f.name}`).join(' | '));
console.log('页面错误：', errors.length ? errors.join(' | ') : '(none)');
await browser.close();
server.close();
process.exit(fails.length ? 1 : 0);
