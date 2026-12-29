// P2 专项验证：左上角小地图（实时位置 / 随视角旋转 / 任务标记）+ 右侧滑动全方向视角控制
// （水平 360° + 上下俯仰，松手后保持当前视角不再自动回正）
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
page.setDefaultNavigationTimeout(120000);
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

// 等视角阻尼收敛到目标（无头环境帧率低，用轮询代替固定等待）
async function settleCam(timeoutMs = 6000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const ok = await page.evaluate(() => {
      const F = window.__fairy;
      return Math.abs(F.camYaw - F.camYawTarget) < 0.01 && Math.abs(F.camPitch - F.camPitchTarget) < 0.01 && !F.camDrag;
    });
    if (ok) return true;
    await wait(150);
  }
  return false;
}
// 等相机位置收敛到当前视角对应的球面轨道（无头环境相机跟随有滞后）
async function settleOrbit(timeoutMs = 8000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const ok = await page.evaluate(() => {
      const F = window.__fairy;
      const p = F.avatar.position, c = F.camera.position;
      const dx = c.x - p.x, dz = c.z - p.z;
      const eh = Math.cos(F.camPitch) * F.camRadius, ey = Math.sin(F.camPitch) * F.camRadius;
      return Math.abs(Math.hypot(dx, dz) - eh) < 0.25 && Math.abs(c.y - ey) < 0.25 && Math.abs(Math.atan2(dx, dz) - F.camYaw) < 0.03;
    });
    if (ok) return true;
    await wait(150);
  }
  return false;
}
// 读相机相对人物的轨道状态
const readOrbit = () => page.evaluate(() => {
  const F = window.__fairy;
  const p = F.avatar.position, c = F.camera.position;
  const dx = c.x - p.x, dz = c.z - p.z;
  return {
    yaw: F.camYaw, yawT: F.camYawTarget, pitch: F.camPitch, pitchT: F.camPitchTarget,
    camX: c.x, camY: c.y, camZ: c.z, px: p.x, pz: p.z,
    orbitH: Math.hypot(dx, dz), orbitR: Math.hypot(dx, c.y, dz), orbitAng: Math.atan2(dx, dz),
    mmYaw: F.minimap.last.yaw, drag: !!F.camDrag,
  };
});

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
const waitMinimapAt = async (x, z) => {
  for (let i = 0; i < 30; i++) {
    await wait(150);
    const ok = await page.evaluate(([tx, tz]) => {
      const l = window.__fairy.minimap.last;
      return Math.abs(l.x - tx) < 0.05 && Math.abs(l.z - tz) < 0.05;
    }, [x, z]);
    if (ok) return true;
  }
  return false;
};
const s0 = await snap();
await page.evaluate(() => { const a = window.__fairy.avatar; a.setPosition(-15, 4.6); });
await waitMinimapAt(-15, 4.6);
await wait(200);
const s1 = await snap();
await page.evaluate(() => { const a = window.__fairy.avatar; a.setPosition(24, 24); });
await waitMinimapAt(24, 24);
await wait(200);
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

// ============================================================ P2-3 右侧横向滑动：水平 360° 旋转，地图跟随旋转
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
await wait(400);
const mid = await page.evaluate(() => ({ yaw: window.__fairy.camYaw, target: window.__fairy.camYawTarget, camX: window.__fairy.camera.position.x, camZ: window.__fairy.camera.position.z, mmYaw: window.__fairy.minimap.last.yaw, camDrag: !!window.__fairy.camDrag, pitch: window.__fairy.camPitch, pitchBase: window.__fairy.camPitchBase }));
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
check('P2-3', '右侧横向滑动可旋转视角（相机绕人物转动，地图同步旋转）', moved >= 20 && Math.abs(mid.yaw) > 1.5 && Math.abs(mid.yaw - mid.target) < 0.15 && Math.abs(mid.mmYaw - mid.yaw) < 0.05 && Math.hypot(mid.camX - camBefore.x, mid.camZ - camBefore.z) > 3, JSON.stringify({ yaw: +mid.yaw.toFixed(2), mmYaw: +mid.mmYaw.toFixed(2), camMove: +Math.hypot(mid.camX - camBefore.x, mid.camZ - camBefore.z).toFixed(1) }));
check('P2-3', '可 360° 连续旋转（单次横向滑动累计转过一整圈）', unwrapped > Math.PI * 2 - 0.15, `unwrapped=${unwrapped.toFixed(2)} rad`);
check('P2-3', '纯横向滑动不会改变俯仰角', Math.abs(mid.pitch - mid.pitchBase) < 0.02, JSON.stringify({ pitch: +mid.pitch.toFixed(3), base: +mid.pitchBase.toFixed(3) }));

// 拖动过程中不触发点击 / 点地行走
const noTap = await page.evaluate(() => ({ walk: window.__fairy.walkPath, word: window.__fairy.ui._lastWord ? window.__fairy.ui._lastWord.word : null }));
check('P2-3', '右侧拖动旋转不会误触发点地行走或点击物品', noTap.walk === null, JSON.stringify(noTap));

// ============================================================ P2-4 松开手指：保持当前视角不变（不再自动回正）
const heldYaw = mid.target;
await page.mouse.up();
await settleCam();
const after = await readOrbit();
await wait(1500);
const after2 = await readOrbit();
check('P2-4', '松开手指后保持当前视角不变（不再自动回正到人物前方）', !after.drag && Math.abs(after.yaw - heldYaw) < 0.05 && Math.abs(after.yawT - after.yaw) < 0.01 && Math.abs(after.yaw) > 1.5 && Math.abs(after2.yaw - after.yaw) < 0.01 && Math.abs(after2.pitch - after.pitch) < 0.01 && Math.abs(after.mmYaw - after.yaw) < 0.05 && Math.abs(after.orbitAng - after.yaw) < 0.08, JSON.stringify({ yaw: +after.yaw.toFixed(3), target: +after.yawT.toFixed(3), mmYaw: +after.mmYaw.toFixed(3), orbitAng: +after.orbitAng.toFixed(3), stillAfter1_5s: +after2.yaw.toFixed(3) }));

// ============================================================ P2-4b 右侧纵向滑动：俯仰角自由调整（上下视角）
await page.evaluate(() => { window.__fairy.setCamView(0, window.__fairy.camPitchBase); });
await settleCam();
await settleOrbit();
await wait(300);
const base = await readOrbit();
const lim = await page.evaluate(() => window.__fairy.camPitchLimits);
const camR = await page.evaluate(() => window.__fairy.camRadius);
// 斜向拖动：向左 100px（水平旋转）+ 向上 120px（抬高镜头）
await page.mouse.move(1100, 480);
await page.mouse.down();
for (let i = 0; i < 12; i++) {
  await page.mouse.move(1100 - (i + 1) * 100 / 12, 480 - (i + 1) * 120 / 12);
  await wait(20);
}
await wait(500);
const up = await readOrbit();
await shot('79-p2-pitch-up');
await page.mouse.up();
await settleCam();
const upHeld = await readOrbit();
await wait(1200);
const upHeld2 = await readOrbit();
const expYaw = 100 * 0.0085, expPitch = Math.min(lim.max, base.pitch + 120 * 0.0048);
check('P2-4b', '右侧斜向滑动同时改变水平视角与俯仰角（上下左右全方向控制）', Math.abs(up.yaw - expYaw) < 0.12 && Math.abs(up.pitch - expPitch) < 0.08 && up.camY > base.camY + 2 && up.orbitH < base.orbitH - 2 && Math.abs(up.mmYaw - up.yaw) < 0.08, JSON.stringify({ yaw: +up.yaw.toFixed(2), pitch: +up.pitch.toFixed(2), expPitch: +expPitch.toFixed(2), camY: +up.camY.toFixed(1), orbitH: +up.orbitH.toFixed(1), mmYaw: +up.mmYaw.toFixed(2) }));
check('P2-4b', '上下拖动后松手同样保持视角（水平与俯仰都不回弹）', Math.abs(upHeld.pitch - up.pitch) < 0.06 && Math.abs(upHeld.yaw - up.yaw) < 0.06 && Math.abs(upHeld2.pitch - upHeld.pitch) < 0.01 && Math.abs(upHeld2.yaw - upHeld.yaw) < 0.01, JSON.stringify({ pitch: +upHeld.pitch.toFixed(3), yaw: +upHeld.yaw.toFixed(3), after1_2s: [+upHeld2.yaw.toFixed(3), +upHeld2.pitch.toFixed(3)] }));
check('P2-4b', '俯仰变化时相机沿球面轨道绕人物移动（与人物距离保持恒定）', Math.abs(up.orbitR - camR) < 0.9 && Math.abs(base.orbitR - camR) < 0.9, JSON.stringify({ rBase: +base.orbitR.toFixed(2), rUp: +up.orbitR.toFixed(2), radius: +camR.toFixed(2) }));

// 向下大幅拖动：俯仰收敛到最低角（不会翻到地下）；向上大幅拖动：收敛到最高角（接近俯视）
await page.mouse.move(1000, 260);
await page.mouse.down();
for (let i = 0; i < 10; i++) { await page.mouse.move(1000, 260 + (i + 1) * 40); await wait(20); }
await wait(400);
await page.mouse.up();
await settleCam();
await settleOrbit();
const low = await readOrbit();
await page.mouse.move(1000, 640);
await page.mouse.down();
for (let i = 0; i < 10; i++) { await page.mouse.move(1000, 640 - (i + 1) * 50); await wait(20); }
await wait(400);
const highDuring = await readOrbit();
await page.mouse.up();
await settleCam();
await settleOrbit();
const high = await readOrbit();
await shot('80-p2-pitch-top');
check('P2-4b', '俯仰角上下有边界：最低约 15°（贴近平视）、最高约 80°（接近俯视），不会翻转', Math.abs(low.pitch - lim.min) < 0.04 && Math.abs(high.pitch - lim.max) < 0.04 && Math.abs(highDuring.pitchT - lim.max) < 0.001 && low.camY < 5 && high.camY > 13 && high.orbitH < 5, JSON.stringify({ min: lim.min, max: lim.max, lowPitch: +low.pitch.toFixed(3), lowCamY: +low.camY.toFixed(1), highPitch: +high.pitch.toFixed(3), highCamY: +high.camY.toFixed(1), highOrbitH: +high.orbitH.toFixed(1) }));

// 复位默认视角，继续后续测试
await page.evaluate(() => { window.__fairy.setCamView(0, window.__fairy.camPitchBase); });
await settleCam();
await wait(600);

// ============================================================ P2-5 右侧小位移仍是点击：点物品正常发音，且不会改变视角
// 先在几个候选地点里找一个"有物品投影在屏幕右侧区域"的机位
const findRightItem = () => page.evaluate(() => {
  const F = window.__fairy;
  const w = innerWidth, h = innerHeight;
  for (const it of F.world.items) {
    if (it.data.word === 'water' || it.data.kind === 'npc' || !it.holder.visible) continue;
    const v = it.center.clone().project(F.camera);
    if (v.z > 1 || v.z < -1) continue;
    const sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h;
    if (sx > w * 0.6 && sx < w * 0.9 && sy > h * 0.25 && sy < h * 0.68) return { x: sx, y: sy, word: it.data.word, before: F.stats.wordTaps[it.data.word] || 0, yaw: F.camYaw, pitch: F.camPitch };
  }
  return null;
});
let tapRes = await findRightItem();
if (!tapRes) {
  for (const w of ['shop', 'slide', 'fountain', 'house', 'tent', 'sandcastle', 'apple']) {
    await page.evaluate((word) => {
      const F = window.__fairy;
      const it = F.world.items.find((i) => i.data.word === word);
      if (!it) return;
      const a = F.avatar;
      a.setPosition(it.baseX - 3.0, it.baseZ + 4.4);
      a.heading = Math.PI; a.targetHeading = Math.PI;
      F.setCamView(0, F.camPitchBase);
    }, w);
    await wait(700);
    await settleOrbit();
    await wait(300);
    tapRes = await findRightItem();
    if (tapRes) break;
  }
}
if (tapRes) {
  await page.mouse.click(tapRes.x, tapRes.y);
  await wait(500);
  const tapped = await page.evaluate((w) => ({ after: window.__fairy.stats.wordTaps[w] || 0, card: document.getElementById('wordCard').classList.contains('show'), last: window.__fairy.ui._lastWord ? window.__fairy.ui._lastWord.word : null, yaw: window.__fairy.camYaw, pitch: window.__fairy.camPitch }), tapRes.word);
  check('P2-5', '右侧轻点（未滑动）仍是点击物品：正常发音并弹出单词卡，且不改变视角', tapped.after > tapRes.before && tapped.card && Math.abs(tapped.yaw - tapRes.yaw) < 0.01 && Math.abs(tapped.pitch - tapRes.pitch) < 0.01, JSON.stringify({ word: tapRes.word, before: tapRes.before, after: tapped.after, yaw: +tapped.yaw.toFixed(3), pitch: +tapped.pitch.toFixed(3) }));
} else {
  check('P2-5', '右侧轻点（未滑动）仍是点击物品：正常发音并弹出单词卡，且不改变视角', false, '右侧区域没有可点击物品');
}
await page.evaluate(() => { window.__fairy.ui.hideWord(); });
await wait(300);

// ============================================================ P2-6 镜头旋转时摇杆方向以镜头前方为准
await page.evaluate(() => { const a = window.__fairy.avatar; a.setPosition(0, 8.6); window.__fairy.setCamView(-Math.PI / 2, window.__fairy.camPitchBase); });
for (let i = 0; i < 40; i++) {
  await wait(200);
  const ok = await page.evaluate(() => {
    const F = window.__fairy; const c = F.camera.position; const p = F.avatar.position;
    return Math.abs(c.x - (p.x - 12.8)) < 0.4 && Math.abs(F.camYaw + Math.PI / 2) < 0.02;
  });
  if (ok) break;
}
const p0 = await page.evaluate(() => ({ x: window.__fairy.avatar.position.x, z: window.__fairy.avatar.position.z, yaw: window.__fairy.camYaw }));
const candidates = await page.evaluate(() => {
  const w = innerWidth, h = innerHeight;
  const out = [];
  for (const [fx, fy] of [[0.2, 0.72], [0.16, 0.78], [0.12, 0.68], [0.24, 0.82], [0.1, 0.86], [0.3, 0.9], [0.36, 0.66], [0.06, 0.62]]) {
    const x = Math.round(w * fx), y = Math.round(h * fy);
    const el = document.elementFromPoint(x, y);
    const onUi = el && el.closest && el.closest('button, .sheet, .quest-bar, .tutorial, .dialogue, .word-card, #joystick, .minimap');
    if (!onUi && !window.__fairy.hitTestAt(x, y)) out.push({ x, y });
  }
  return out;
});
let joyState = { floating: false };
let spot = null;
for (const c of candidates) {
  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  await page.mouse.move(c.x, c.y - 30, { steps: 2 });
  await page.mouse.move(c.x, c.y - 58, { steps: 2 });
  await wait(900);
  joyState = await page.evaluate(() => ({ floating: document.getElementById('joystick').classList.contains('floating') }));
  if (joyState.floating) { spot = c; break; }
  await page.mouse.up();
  await wait(300);
}
if (!joyState.floating) await page.mouse.up();
await wait(300);
const p1 = await page.evaluate(() => ({ x: window.__fairy.avatar.position.x, z: window.__fairy.avatar.position.z }));
const dx = p1.x - p0.x, dz = p1.z - p0.z;
check('P2-6', '视角旋转后摇杆方向随镜头（镜头朝东时摇杆向上 = 向东走）', joyState.floating && dx > 0.8 && dx > Math.abs(dz) * 2, JSON.stringify({ yaw: +p0.yaw.toFixed(2), dx: +dx.toFixed(2), dz: +dz.toFixed(2), floating: joyState.floating }));
await page.evaluate(() => { const F = window.__fairy; F.setCamView(0, F.camPitchBase); F.avatar.setPosition(0, 8.6); });
await settleCam();
await wait(600);

// ============================================================ P2-7 任务目标在小地图上显示标记
await page.evaluate(() => { window.__fairy.quest.start(); });
await wait(900);
const qm = await page.evaluate(() => ({ active: window.__fairy.quest.active, target: window.__fairy.quest.targetItem ? window.__fairy.quest.targetItem.data.word : null, markers: window.__fairy.minimap.last.markers }));
await shot('81-p2-quest-minimap');
check('P2-7', '听音找物进行中：小地图显示目标位置标记', qm.active && qm.target && qm.markers === 1, JSON.stringify(qm));
await page.evaluate(() => { window.__fairy.quest.stop(true); });
await wait(500);

// ============================================================ P2-8 小地图与既有 HUD 不重叠（桌面）
const overlap = await page.evaluate(() => {
  const r = (id) => { const e = document.getElementById(id); const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
  const hit = (a, b) => !(a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t);
  const mmR = r('minimap');
  document.getElementById('wordCard').classList.add('show');
  const wcShow = r('wordCard');
  return { mm: mmR, wc: wcShow, inter: hit(mmR, wcShow) };
});
check('P2-8', '小地图与单词卡等 HUD 不重叠（桌面 1280×760）', !overlap.inter, JSON.stringify({ mm: [Math.round(overlap.mm.r), Math.round(overlap.mm.b)], wc: [Math.round(overlap.wc.l), Math.round(overlap.wc.t)] }));

// ============================================================ P2-9 手机竖屏布局：小地图可见且不与单词卡重叠；触摸上下滑动可俯仰
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const mpage = await mctx.newPage();
mpage.setDefaultNavigationTimeout(120000);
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
  return { mm: mmR, wc: wcR, pill, interWC: hit(mmR, wcR), interPill: hit(mmR, pill), cw: document.getElementById('minimapCanvas').width, cardShown: document.getElementById('wordCard').classList.contains('show'), base: window.__fairy.camPitchBase, radius: window.__fairy.camRadius };
});
await mpage.screenshot({ path: path.join(OUT, '82-p2-mobile.png') });
// 手机竖屏同样支持上下滑动俯仰
await mpage.evaluate(() => { const F = window.__fairy; F.setCamView(0, F.camPitchBase); });
await mpage.waitForTimeout(900);
const mBefore = await mpage.evaluate(() => ({ pitch: window.__fairy.camPitch, y: window.__fairy.camera.position.y }));
await mpage.evaluate(() => {
  const canvas = document.getElementById('scene');
  const fire = (type, x, y) => canvas.dispatchEvent(new PointerEvent(type, { pointerId: 31, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, bubbles: true, cancelable: true }));
  fire('pointerdown', 330, 480);
  for (let i = 1; i <= 8; i++) window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 31, pointerType: 'touch', isPrimary: true, clientX: 330, clientY: 480 - i * 15, bubbles: true }));
  window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 31, pointerType: 'touch', isPrimary: true, clientX: 330, clientY: 360, bubbles: true }));
});
for (let i = 0; i < 40; i++) {
  await mpage.waitForTimeout(200);
  const ok = await mpage.evaluate(() => Math.abs(window.__fairy.camPitch - window.__fairy.camPitchTarget) < 0.02 && !window.__fairy.camDrag);
  if (ok) break;
}
await mpage.waitForTimeout(300);
const mAfter = await mpage.evaluate(() => ({ pitch: window.__fairy.camPitch, y: window.__fairy.camera.position.y, drag: !!window.__fairy.camDrag }));
check('P2-9', '手机竖屏（390×844）：小地图在左上角正常显示，不与单词卡、收集胶囊重叠', mob.mm.w >= 90 && mob.mm.l < 30 && mob.mm.t < 40 && mob.cw > 0 && !mob.interWC && !mob.interPill && merr.length === 0, JSON.stringify({ mm: [Math.round(mob.mm.l), Math.round(mob.mm.t), Math.round(mob.mm.w)], card: [Math.round(mob.wc.t), Math.round(mob.wc.b)], interWC: mob.interWC, interPill: mob.interPill, errs: merr }));
check('P2-9', '手机竖屏触摸：右侧上下滑动可抬高镜头（俯仰生效且松手保持）', mAfter.pitch > mBefore.pitch + 0.4 && mAfter.y > mBefore.y + 1.5 && !mAfter.drag, JSON.stringify({ before: +mBefore.pitch.toFixed(2), after: +mAfter.pitch.toFixed(2), yBefore: +mBefore.y.toFixed(1), yAfter: +mAfter.y.toFixed(1), base: +mob.base.toFixed(2), radius: +mob.radius.toFixed(1) }));

// ============================================================ P2-13 动态分辨率：窗口尺寸变化（地址栏收放/横竖屏）后保留已适配档位
const dprBefore = await mpage.evaluate(() => {
  const F = window.__fairy;
  const p = F.perf;
  F.setDprIndex(p.steps.length - 1);
  return { steps: p.steps, dpr: F.perf.dpr };
});
await mpage.setViewportSize({ width: 391, height: 844 });
await mpage.waitForTimeout(700);
const dprAfter = await mpage.evaluate(() => window.__fairy.perf);
check('P2-13', '动态分辨率在窗口 resize 后保持当前档位（不被重置回最高分辨率）', dprBefore.steps.length >= 3 && dprBefore.dpr < dprBefore.steps[0] && dprAfter.dpr === dprBefore.dpr, JSON.stringify({ steps: dprBefore.steps, before: dprBefore.dpr, after: dprAfter.dpr }));
await mctx.close();

// ============================================================ P2-10 视角回正按钮（U1）
await page.evaluate(() => { window.__fairy.ui.hideWord(); const F = window.__fairy; F.setCamView(1.3, 1.1); });
await settleCam();
await settleOrbit();
await wait(400);
const dev = await page.evaluate(() => ({
  yaw: window.__fairy.camYaw, pitch: window.__fairy.camPitch,
  btnOn: document.getElementById('btnCamReset').classList.contains('on'),
  btnRect: (() => { const r = document.getElementById('btnCamReset').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })(),
}));
await page.click('#btnCamReset');
await settleCam();
await settleOrbit();
await wait(300);
const back = await page.evaluate(() => ({
  yaw: window.__fairy.camYaw, yawT: window.__fairy.camYawTarget,
  pitch: window.__fairy.camPitch, pitchT: window.__fairy.camPitchTarget, base: window.__fairy.camPitchBase,
  btnOn: document.getElementById('btnCamReset').classList.contains('on'),
}));
check('P2-10', '视角偏离默认时回正按钮高亮；点击后水平与俯仰平滑回到默认人物前方视角', dev.btnOn && back.btnOn === false && Math.abs(back.yaw) < 0.02 && Math.abs(back.yawT) < 0.001 && Math.abs(back.pitch - back.base) < 0.02 && Math.abs(back.pitchT - back.base) < 0.001, JSON.stringify({ devYaw: +dev.yaw.toFixed(2), devPitch: +dev.pitch.toFixed(2), backYaw: +back.yaw.toFixed(3), backPitch: +back.pitch.toFixed(3), base: +back.base.toFixed(3), btn: dev.btnRect }));

// ============================================================ P2-11 双击小地图回正
await page.evaluate(() => { window.__fairy.setCamView(-2.0, 0.6); });
await settleCam();
await wait(300);
await page.evaluate(() => {
  const mm = document.getElementById('minimap');
  mm.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
  mm.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
});
await settleCam();
await settleOrbit();
await wait(300);
const dbl = await page.evaluate(() => ({ yaw: window.__fairy.camYaw, pitch: window.__fairy.camPitch, base: window.__fairy.camPitchBase }));
check('P2-11', '双击小地图同样可把视角回正到默认', Math.abs(dbl.yaw) < 0.02 && Math.abs(dbl.pitch - dbl.base) < 0.02, JSON.stringify({ yaw: +dbl.yaw.toFixed(3), pitch: +dbl.pitch.toFixed(3), base: +dbl.base.toFixed(3) }));

// ============================================================ P2-12 听音找物中单词卡自动收起后，任务条恢复显示（B2）
await page.evaluate(() => window.__fairy.quest.start());
await wait(800);
await page.evaluate(() => window.__fairy.ui.showWord({ word: 'apple', zh: '苹果', emoji: '🍎', cat: 'fruit' }));
await wait(300);
const qbDuring = await page.evaluate(() => ({ temp: document.getElementById('questBar').classList.contains('temp-hide'), card: document.getElementById('wordCard').classList.contains('show') }));
let qbAfter = null;
for (let i = 0; i < 45; i++) {
  await wait(300);
  qbAfter = await page.evaluate(() => {
    const el = document.getElementById('questBar');
    const cs = getComputedStyle(el);
    return { card: document.getElementById('wordCard').classList.contains('show'), temp: el.classList.contains('temp-hide'), op: cs.opacity, pe: cs.pointerEvents };
  });
  if (!qbAfter.card) break;
}
// 等任务条淡入过渡完成（无头环境帧率很低，过渡按帧推进，用轮询代替固定等待）
for (let i = 0; i < 30; i++) {
  await wait(250);
  qbAfter = await page.evaluate(() => {
    const el = document.getElementById('questBar');
    const cs = getComputedStyle(el);
    return { card: document.getElementById('wordCard').classList.contains('show'), temp: el.classList.contains('temp-hide'), op: cs.opacity, pe: cs.pointerEvents };
  });
  if (!qbAfter.temp && Number(qbAfter.op) > 0.9) break;
}
check('P2-12', '听音找物中弹出单词卡：卡片自动收起后任务条恢复显示与可点（不再永久透明）', qbDuring.temp && qbDuring.card && !qbAfter.card && !qbAfter.temp && qbAfter.op !== '0' && qbAfter.pe !== 'none', JSON.stringify({ during: qbDuring, after: qbAfter }));
await page.evaluate(() => window.__fairy.quest.stop(true));
await wait(400);

// ============================================================ P2-13 字母拼读：逐个等播完再读下一个（B1）
const spellSeq = await page.evaluate(async () => {
  const a = window.__fairy.audio;
  const seq = [];
  const orig = a._playLetter.bind(a);
  a._playLetter = (path) => { seq.push(path.split('/').pop()); return new Promise((r) => setTimeout(() => r(true), 45)); };
  a.speakSpelling('bee', { rate: 'slow' });
  const t0 = performance.now();
  await new Promise((res) => {
    const iv = setInterval(() => {
      if (a.lastPlayed && a.lastPlayed.key && a.lastPlayed.key.type === 'word' && a.lastPlayed.key.word === 'bee') { clearInterval(iv); res(); }
      if (performance.now() - t0 > 4000) { clearInterval(iv); res(); }
    }, 30);
  });
  a._playLetter = orig;
  return { seq, last: a.lastPlayed, lock: a._spellLock };
});
check('P2-13', '字母拼读：每个字母播完才读下一个，字母读完后读整词（不再固定 360ms 截断）', spellSeq.seq.join(',') === 'b.mp3,e.mp3,e.mp3' && spellSeq.last && spellSeq.last.key && spellSeq.last.key.type === 'word' && spellSeq.last.key.word === 'bee' && spellSeq.lock === false, JSON.stringify({ seq: spellSeq.seq, last: spellSeq.last && spellSeq.last.key, lock: spellSeq.lock }));

// ============================================================ P2-14 右侧点物品手抖不误转视角（B5）
await page.evaluate(() => { window.__fairy.ui.hideWord(); const F = window.__fairy; F.setCamView(0, F.camPitchBase); });
await settleCam();
let tapRes2 = null;
for (const w of ['shop', 'slide', 'fountain', 'house', 'tent', 'sandcastle', 'apple']) {
  await page.evaluate((word) => {
    const F = window.__fairy;
    const it = F.world.items.find((i) => i.data.word === word);
    if (!it) return;
    const a = F.avatar;
    a.setPosition(it.baseX - 3.0, it.baseZ + 4.4);
    a.heading = Math.PI; a.targetHeading = Math.PI;
    F.setCamView(0, F.camPitchBase);
  }, w);
  await wait(700);
  await settleOrbit();
  await wait(300);
  tapRes2 = await findRightItem();
  if (tapRes2) break;
}
if (tapRes2) {
  const jit0 = await page.evaluate(([x, y]) => {
    const F = window.__fairy;
    const canvas = document.getElementById('scene');
    const hit = F.hitTestAt(x, y);
    const ev = (type, el, px, py) => el.dispatchEvent(new PointerEvent(type, { pointerId: 1, pointerType: 'mouse', isPrimary: true, clientX: px, clientY: py, bubbles: true, cancelable: true }));
    ev('pointerdown', canvas, x, y);
    ev('pointermove', window, x + 5, y - 3);
    ev('pointermove', window, x + 8, y - 5); // 手抖约 9px（在物品上起手的 20px 容差内）
    ev('pointerup', canvas, x + 8, y - 5);
    ev('pointerup', window, x + 8, y - 5);
    return { hit };
  }, [tapRes2.x, tapRes2.y]);
  await wait(500);
  const jit = await page.evaluate((w) => ({ after: window.__fairy.stats.wordTaps[w] || 0, card: document.getElementById('wordCard').classList.contains('show'), yaw: window.__fairy.camYaw, pitch: window.__fairy.camPitch }), tapRes2.word);
  check('P2-14', '右侧点物品时手指轻微抖动（约 9px）仍算点击：正常发音、不转视角', jit.after > tapRes2.before && jit.card && Math.abs(jit.yaw - tapRes2.yaw) < 0.01 && Math.abs(jit.pitch - tapRes2.pitch) < 0.01, JSON.stringify({ word: tapRes2.word, before: tapRes2.before, after: jit.after, yaw: +jit.yaw.toFixed(3), pitch: +jit.pitch.toFixed(3), hit: jit0.hit }));
} else {
  check('P2-14', '右侧点物品时手指轻微抖动（约 9px）仍算点击：正常发音、不转视角', false, '右侧区域没有可点击物品');
}

// ============================================================ P2-15 右侧视角把手常驻显示，拖动时高亮（U2）
await page.evaluate(() => { window.__fairy.ui.hideWord(); const F = window.__fairy; F.setCamView(0, F.camPitchBase); });
await settleCam();
await wait(300);
const handle0 = await page.evaluate(() => {
  const el = document.getElementById('camHandle');
  if (!el) return null;
  const cs = getComputedStyle(el);
  return { op: Number(cs.opacity), pe: cs.pointerEvents, w: el.getBoundingClientRect().width };
});
await page.mouse.move(1150, 300);
await page.mouse.down();
await page.mouse.move(1110, 300, { steps: 3 });
await wait(120);
const dragging = await page.evaluate(() => ({ cls: document.body.classList.contains('cam-dragging'), hintHidden: document.getElementById('camHint').classList.contains('hidden'), stored: localStorage.getItem('fairy-word-land-cam-hint') }));
await page.mouse.up();
await wait(150);
const afterDrag = await page.evaluate(() => ({ cls: document.body.classList.contains('cam-dragging'), yaw: window.__fairy.camYaw }));
check('P2-15', '右侧视角把手常驻显示且不拦截点击；拖动视角时高亮（cam-dragging），松手取消', !!handle0 && handle0.op > 0.3 && handle0.pe === 'none' && dragging.cls && afterDrag.cls === false && Math.abs(afterDrag.yaw) > 0.05, JSON.stringify({ handle: handle0, dragging, after: afterDrag }));
check('P2-15', '首次拖动后视角提示自动收起并记住（localStorage），不再反复弹出', dragging.hintHidden && dragging.stored === '1', JSON.stringify({ hintHidden: dragging.hintHidden, stored: dragging.stored }));

// ============================================================ P2-16 双指捏合缩放（U3）
await page.evaluate(() => { window.__fairy.setCamView(0, window.__fairy.camPitchBase); window.__fairy.setCamZoom(1); });
await settleCam();
const zoomBefore = await page.evaluate(() => window.__fairy.camZoom);
const pinchRes = await page.evaluate(async () => {
  const canvas = document.getElementById('scene');
  const fire = (type, id, x, y) => canvas.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: id === 41, clientX: x, clientY: y, bubbles: true, cancelable: true }));
  const move = (id, x, y) => window.dispatchEvent(new PointerEvent('pointermove', { pointerId: id, pointerType: 'touch', isPrimary: id === 41, clientX: x, clientY: y, bubbles: true }));
  fire('pointerdown', 41, 860, 420);
  fire('pointerdown', 42, 960, 420);
  const pinching = !!window.__fairy.pinch;
  move(42, 1060, 420);
  move(42, 1160, 420);
  const target = window.__fairy.camZoomTarget;
  window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 42, pointerType: 'touch', clientX: 1160, clientY: 420, bubbles: true }));
  window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 41, pointerType: 'touch', clientX: 860, clientY: 420, bubbles: true }));
  return { pinching, target, pinchAfter: !!window.__fairy.pinch };
});
for (let i = 0; i < 60; i++) {
  await wait(200);
  const ok = await page.evaluate(() => {
    const F = window.__fairy; const p = F.avatar.position, c = F.camera.position;
    return Math.abs(F.camZoom - F.camZoomTarget) < 0.005 && Math.abs(Math.hypot(c.x - p.x, c.y, c.z - p.z) - F.camRadius * F.camZoom) < 0.3;
  });
  if (ok) break;
}
const zoomAfter = await page.evaluate(() => {
  const F = window.__fairy; const p = F.avatar.position, c = F.camera.position;
  return { zoom: F.camZoom, dist: Math.hypot(c.x - p.x, c.y, c.z - p.z), radius: F.camRadius };
});
check('P2-16', '双指张开可放大视角（捏合缩放）：两指距离变大 → 镜头拉远，实际距离随之变化', pinchRes.pinching && pinchRes.target > 1.3 && !pinchRes.pinchAfter && Math.abs(zoomAfter.zoom - pinchRes.target) < 0.02 && Math.abs(zoomAfter.dist - zoomAfter.radius * zoomAfter.zoom) < 0.4, JSON.stringify({ before: zoomBefore, target: pinchRes.target, after: zoomAfter }));

// 缩放后回正按钮可恢复默认远近
await page.click('#btnCamReset');
for (let i = 0; i < 30; i++) { await wait(150); const ok = await page.evaluate(() => Math.abs(window.__fairy.camZoom - 1) < 0.02); if (ok) break; }
const zoomReset = await page.evaluate(() => window.__fairy.camZoom);
check('P2-16', '点“回正”同时恢复默认缩放（镜头远近回到 1.0）', Math.abs(zoomReset - 1) < 0.02, `zoom=${zoomReset}`);

// ============================================================ P2-17 小地图点击展开全图总览 / 再点收起（U4）
await page.evaluate(() => { const a = window.__fairy.avatar; a.setPosition(0, 8.6); a.heading = Math.PI; a.targetHeading = Math.PI; });
await wait(500);
const mm0 = await page.evaluate(() => { const r = document.getElementById('minimap').getBoundingClientRect(); return { w: r.width, expanded: window.__fairy.minimap.expanded }; });
await page.click('#minimap');
for (let i = 0; i < 20; i++) {
  await wait(200);
  const drawn = await page.evaluate(() => window.__fairy.minimap.last.expanded === true);
  if (drawn) break;
}
await wait(200);
const mm1 = await page.evaluate(() => {
  const r = document.getElementById('minimap').getBoundingClientRect();
  return { w: r.width, expanded: window.__fairy.minimap.expanded, wrap: document.querySelector('.minimap-wrap').classList.contains('expanded'), last: { ...window.__fairy.minimap.last } };
});
await shot('85-p2-minimap-expanded');
await page.click('#minimap');
await wait(700);
const mm2 = await page.evaluate(() => { const r = document.getElementById('minimap').getBoundingClientRect(); return { w: r.width, expanded: window.__fairy.minimap.expanded, wrap: document.querySelector('.minimap-wrap').classList.contains('expanded') }; });
check('P2-17', '单击小地图展开全图总览（放大显示整张世界地图、北朝上），再点收起', !mm0.expanded && mm1.expanded && mm1.wrap && mm1.last.expanded && mm1.w > mm0.w + 40 && mm1.w === mm1.w && !mm2.expanded && !mm2.wrap && Math.abs(mm2.w - mm0.w) < 2, JSON.stringify({ w0: mm0.w, w1: mm1.w, w2: mm2.w, expanded: [mm0.expanded, mm1.expanded, mm2.expanded] }));

// ============================================================ P2-18 低仰角相机避障：不进入树冠/房屋内部（B6）
const blockSpot = await page.evaluate(() => {
  const F = window.__fairy;
  const R = F.camRadius, pitch = 0.26;
  const cosP = Math.cos(pitch);
  for (const b of F.camBlockers) {
    if (b.r < 1.3) continue;
    const px = b.x, pz = b.z - cosP * R * 0.92;
    if (Math.hypot(px, pz) > 40 || !F.nav.isWalkable(px, pz)) continue;
    // 相机初始落点应位于该障碍物内部，且附近没有别的高大障碍物干扰
    const camZ = pz + cosP * R;
    const inside = Math.hypot(b.x - px, camZ - b.z) < b.r - 0.2;
    if (!inside) continue;
    return { px, pz, b, camZ };
  }
  return null;
});
if (blockSpot) {
  await page.evaluate(({ px, pz }) => {
    const F = window.__fairy;
    F.avatar.setPosition(px, pz);
    F.avatar.heading = Math.PI; F.avatar.targetHeading = Math.PI;
    F.setCamView(0, 0.26);
  }, blockSpot);
  await settleCam();
  for (let i = 0; i < 50; i++) {
    await wait(200);
    const ok = await page.evaluate(() => {
      const F = window.__fairy; const p = F.avatar.position, c = F.camera.position;
      const ex = p.x + Math.sin(F.camYaw) * Math.cos(F.camPitch) * F.camDist;
      const ez = p.z + Math.cos(F.camYaw) * Math.cos(F.camPitch) * F.camDist;
      const ey = Math.sin(F.camPitch) * F.camDist;
      return Math.hypot(c.x - ex, c.y - ey, c.z - ez) < 0.25;
    });
    if (ok) break;
  }
  await wait(600);
  const camBlock = await page.evaluate(() => {
    const F = window.__fairy;
    const c = F.camera.position, p = F.avatar.position;
    let insideAny = 0;
    let minMargin = Infinity;
    for (const b of F.camBlockers) {
      if (c.y > b.top + 0.35) continue;
      const m = Math.hypot(c.x - b.x, c.z - b.z) - b.r;
      if (m < minMargin) minMargin = m;
      if (m < -0.05) insideAny++;
    }
    return { insideAny, minMargin, camDist: F.camDist, radius: F.camRadius, zoom: F.camZoom, cam: [c.x, c.y, c.z], pos: [p.x, p.z], top: F.camBlockers.length };
  });
  check('P2-18', '低仰角时相机遇到树冠/房屋会自动拉近避障（相机点不落入高大障碍物内部）', camBlock.insideAny === 0 && camBlock.camDist < camBlock.radius * camBlock.zoom - 0.5 && camBlock.minMargin > -0.05, JSON.stringify({ inside: camBlock.insideAny, minMargin: +camBlock.minMargin.toFixed(2), camDist: +camBlock.camDist.toFixed(2), radius: +camBlock.radius.toFixed(2), blockers: camBlock.top }));
} else {
  check('P2-18', '低仰角时相机遇到树冠/房屋会自动拉近避障（相机点不落入高大障碍物内部）', false, '未找到合适的高大障碍物测试点');
}
// 复位
await page.evaluate(() => { const F = window.__fairy; F.avatar.setPosition(0, 8.6); F.setCamView(0, F.camPitchBase); F.setCamZoom(1); });
await settleCam();
await wait(500);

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
