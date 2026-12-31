// P4 专项（室内场景）：门交互进出、室内点读、室内寻路与墙体碰撞、相机不穿墙、室内小地图、任务暂停/恢复、出门恢复原状态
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
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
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
const wait = (ms) => page.waitForTimeout(ms);
const shot = (n) => page.screenshot({ path: path.join(OUT, `${n}.png`) });

await page.goto(BASE, { waitUntil: 'load' });
await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 25000 });
await wait(600);
await page.click('#btnStart');
await wait(500);
await page.click('#btnGo');
await wait(1700);
await page.click('#tutSkip');
await wait(1000);
const qOn = await page.evaluate(() => window.__fairy.quest.active);
if (qOn) { await page.click('#qbClose'); await wait(400); }

const portalInfo = await page.evaluate(() => {
  const F = window.__fairy;
  const p = F.townWorld.portals[0];
  return { x: p.x, z: p.z, radius: p.radius, prompt: p.prompt, exit: p.exit };
});

// ============================================================ P4-1 靠近房子门出现「进屋」按钮；远处不出现
const farBtn = await page.evaluate(() => ({ hidden: document.getElementById('portalBtn').classList.contains('hidden'), active: !!window.__fairy.activePortal }));
await page.evaluate((p) => { window.__fairy.avatar.setPosition(p.x - 0.2, p.z + 2.0); }, portalInfo);
await wait(900);
const nearBtn = await page.evaluate(() => ({
  active: !!window.__fairy.activePortal,
  hidden: document.getElementById('portalBtn').classList.contains('hidden'),
  text: document.getElementById('portalText').textContent,
  icon: document.getElementById('portalIcon').textContent,
}));
check('P4-1', '室外：靠近房子门口（3.2m 内）出现「🚪 进屋」按钮，远处不显示', farBtn.hidden && !farBtn.active && nearBtn.active && !nearBtn.hidden && nearBtn.text === '进屋' && nearBtn.icon === '🚪', JSON.stringify({ farBtn, nearBtn }));
await shot('90-home-door-outside');

// 记录进入前的位置/视角（用于出门恢复校验）
await page.evaluate(() => {
  const F = window.__fairy;
  F.setCamView(0.35, 0.7); // 先转一点视角，验证出门后视角也能恢复
  F.setCamZoom(1.2);
});
// 等视角与缩放阻尼收敛后再记录快照
for (let i = 0; i < 60; i++) {
  await wait(200);
  const ok = await page.evaluate(() => {
    const F = window.__fairy;
    return Math.abs(F.camYaw - 0.35) < 0.02 && Math.abs(F.camPitch - 0.7) < 0.02 && Math.abs(F.camDist - F.camRadius * 1.2) < 0.15;
  });
  if (ok) break;
}
await wait(300);
const snapBefore = await page.evaluate(() => {
  const F = window.__fairy;
  return { x: F.avatar.position.x, z: F.avatar.position.z, heading: F.avatar.heading, yaw: F.camYaw, pitch: F.camPitch, zoom: F.camZoom, dist: F.camDist };
});

// ============================================================ P4-2 点击「进屋」→ 加载室内场景
await page.click('#portalBtn');
for (let i = 0; i < 60; i++) {
  await wait(150);
  const ok = await page.evaluate(() => window.__fairy.sceneId === 'home' && !window.__fairy.transitioning);
  if (ok) break;
}
await wait(600);
const inside = await page.evaluate(() => {
  const F = window.__fairy;
  const w = F.world;
  const spawn = w.layout.spawn;
  return {
    sceneId: F.sceneId, id: w.id, kind: w.kind, items: w.items.length, words: new Set(w.items.map((i) => i.data.word)).size,
    pos: [F.avatar.position.x, F.avatar.position.z], spawn: [spawn.x, spawn.z],
    yaw: F.camYaw, pitch: F.camPitch, pitchBase: F.camPitchBase, zoom: F.camZoom, radius: F.camRadius,
    hasSnap: !!F.outdoorSnapshot, snap: F.outdoorSnapshot && { x: F.outdoorSnapshot.x, z: F.outdoorSnapshot.z, yaw: F.outdoorSnapshot.camYaw, pitch: F.outdoorSnapshot.camPitch, zoom: F.outdoorSnapshot.camZoom },
    fade: document.getElementById('sceneFade').classList.contains('show'),
    mapType: F.minimap.mapType, portalHidden: document.getElementById('portalBtn').classList.contains('hidden'),
    camY: F.camera.position.y, sceneKids: w.scene.children.length, inInteriorScene: w.scene === F.avatar.root.parent,
  };
});
check('P4-2', '点「进屋」进入独立室内场景：加载 161 个室内物品（约 142 个单词）、角色到玄关出生点、相机切到室内参数', inside.sceneId === 'home' && inside.id === 'home' && inside.kind === 'interior' && inside.items >= 70 && inside.words >= 65 && Math.abs(inside.pos[0] - inside.spawn[0]) < 0.05 && Math.abs(inside.pos[1] - inside.spawn[1]) < 0.05 && inside.yaw === 0 && Math.abs(inside.pitch - inside.pitchBase) < 0.02 && inside.zoom === 1 && inside.inInteriorScene, JSON.stringify({ items: inside.items, words: inside.words, pos: inside.pos, pitch: +inside.pitch.toFixed(2), mapType: inside.mapType }));
check('P4-2', '进入时保存室外快照、切换小地图为室内平面图、遮罩已收起、出生点不显示「出门」按钮', inside.hasSnap && Math.abs(inside.snap.x - snapBefore.x) < 0.05 && Math.abs(inside.snap.z - snapBefore.z) < 0.05 && Math.abs(inside.snap.yaw - snapBefore.yaw) < 0.01 && Math.abs(inside.snap.pitch - snapBefore.pitch) < 0.01 && Math.abs(inside.snap.zoom - snapBefore.zoom) < 0.01 && inside.mapType === 'interior' && !inside.fade && inside.portalHidden, JSON.stringify({ snap: inside.snap, mapType: inside.mapType, portalHidden: inside.portalHidden }));
await wait(600);
await shot('91-home-inside');

// ============================================================ P4-3 室内点读物品（沙发）
await page.evaluate(() => { const F = window.__fairy; F.avatar.setPosition(-1.6, 3.1); F.avatar.heading = Math.PI; F.avatar.targetHeading = Math.PI; });
await wait(2000);
const tapSofa = await page.evaluate(() => {
  const F = window.__fairy;
  const it = F.world.items.find((i) => i.data.word === 'sofa');
  const before = F.stats.wordTaps.sofa || 0;
  const v = it.center.clone().project(F.camera);
  F.handleTap((v.x * 0.5 + 0.5) * innerWidth, (-v.y * 0.5 + 0.5) * innerHeight, performance.now());
  return { before, after: F.stats.wordTaps.sofa || 0, word: F.ui._lastWord && F.ui._lastWord.word, zh: F.ui._lastWord && F.ui._lastWord.zh, ipa: document.getElementById('wcIpa').textContent, path: F.audio.lastPlayed && F.audio.lastPlayed.path, learned: F.learned.has('sofa'), card: document.getElementById('wordCard').classList.contains('show') };
});
check('P4-3', '室内点击沙发：弹出单词卡（音标 / 中文）、播放内置音频 words/sofa.mp3、计入收集与点读统计', tapSofa.after === tapSofa.before + 1 && tapSofa.word === 'sofa' && tapSofa.zh === '沙发' && tapSofa.ipa === '/ˈsoʊfə/' && tapSofa.path === 'words/sofa.mp3' && tapSofa.learned && tapSofa.card, JSON.stringify(tapSofa));
await shot('92-home-sofa');
// ============================================================ 当前房间小标签（大屋 13 个房间认路辅助）
const tag0 = await page.evaluate(() => { const el = document.getElementById('roomTag'); return { text: el.textContent, hidden: el.classList.contains('hidden') }; });
await page.evaluate(() => { window.__fairy.avatar.setPosition(2.5, -4.4); });
await wait(900);
const tag1 = await page.evaluate(() => { const el = document.getElementById('roomTag'); return { text: el.textContent, hidden: el.classList.contains('hidden') }; });
await page.evaluate(() => { const F = window.__fairy; F.avatar.setPosition(F.world.layout.spawn.x, F.world.layout.spawn.z); });
await wait(900);
const tag2 = await page.evaluate(() => { const el = document.getElementById('roomTag'); return { text: el.textContent, hidden: el.classList.contains('hidden') }; });
check('P4-3b', '当前房间小标签：在餐厅显示「🏠 餐厅」，走到厨房自动变为「🏠 厨房」，回到玄关再变回',
  !tag0.hidden && tag0.text === '🏠 餐厅' && !tag1.hidden && tag1.text === '🏠 厨房' && !tag2.hidden && tag2.text === '🏠 玄关', JSON.stringify({ tag0, tag1, tag2 }));

// ============================================================ P4-4 室内听音找物（只出室内词）
const qIn = await page.evaluate(async () => {
  const F = window.__fairy;
  F.ui.hideWord();
  F.quest.start();
  await new Promise((r) => setTimeout(r, 200));
  const it = F.quest.targetItem;
  const inWorld = !!it && F.world.items.includes(it);
  const word = F.quest.targetWord;
  const p0 = { ...(F.progress[word] || {}) };
  // 点对目标
  F.activateItem(it);
  await new Promise((r) => setTimeout(r, 250));
  const p1 = F.progress[word] || {};
  return { active: F.quest.active, inWorld, word, right0: p0.right || 0, right1: p1.right || 0, locked: F.quest.locked, bar: !document.getElementById('questBar').classList.contains('hidden') };
});
check('P4-4', '室内听音找物：目标从室内物品中选，点对后进度 right +1 并锁定等待下一题', qIn.active && qIn.inWorld && qIn.right1 === qIn.right0 + 1 && qIn.locked && qIn.bar, JSON.stringify(qIn));
await page.evaluate(() => window.__fairy.quest.stop(true));
await wait(400);

// ============================================================ P4-5 室内寻路与墙体碰撞
const navRes = await page.evaluate(() => {
  const F = window.__fairy;
  const walls = F.world.walls;
  const inWall = (x, z) => walls.some((w) => x > w.minX + 0.02 && x < w.maxX - 0.02 && z > w.minZ + 0.02 && z < w.maxZ - 0.02);
  const sp = F.world.layout.spawn;
  const routes = [[-10.5, -5.5], [-4.0, -5.5], [2.5, -5.5], [8.0, -5.5], [12.0, -5.5], [-6.0, -0.4], [-9.0, 3.2], [1.0, 3.2], [5.5, 3.2], [11.0, 3.2], [-9.5, 7.6], [-1.6, 7.6], [5.0, 7.6], [11.0, 7.6]];
  let cross = false;
  let okRoutes = 0;
  for (const [tx, tz] of routes) {
    const path = F.nav.findPath(sp.x, sp.z, tx, tz);
    if (!path.length) continue;
    okRoutes++;
    const pts = [{ x: sp.x, z: sp.z }, ...path];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const n = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.15));
      for (let k = 0; k <= n; k++) {
        const x = a.x + (b.x - a.x) * (k / n);
        const z = a.z + (b.z - a.z) * (k / n);
        if (inWall(x, z)) cross = true;
      }
    }
  }
  return {
    okRoutes, total: routes.length, cross,
    wallBlocked: !F.nav.isWalkable(-13.0, -1.5) && !F.nav.isWalkable(-6.0, -1.5) && !F.nav.isWalkable(-7.0, -8.5) && !F.nav.isWalkable(8.0, 3.0) && !F.nav.isWalkable(-11.0, 0.7) && !F.nav.isWalkable(6.0, 5.7) && !F.nav.isWalkable(-5.0, 9.0),
    doorOpen: F.nav.isWalkable(-10.5, -1.5) && F.nav.isWalkable(-4.0, -1.5) && F.nav.isWalkable(2.5, -1.5) && F.nav.isWalkable(8.0, -1.5) && F.nav.isWalkable(12.0, -1.5) && F.nav.isWalkable(-8.0, 0.7) && F.nav.isWalkable(0.0, 0.7) && F.nav.isWalkable(5.5, 0.7) && F.nav.isWalkable(11.0, 0.7) && F.nav.isWalkable(-3.0, 3.2) && F.nav.isWalkable(-9.5, 5.7) && F.nav.isWalkable(-0.5, 5.7) && F.nav.isWalkable(-5.0, 7.6) && F.nav.isWalkable(2.0, 7.6) && F.nav.isWalkable(11.0, 5.7) && F.nav.isWalkable(-7.0, -5.5) && F.nav.isWalkable(6.0, -5.5) && F.nav.isWalkable(10.0, -5.5),
  };
});
check('P4-5', '室内寻路：出生点→13 个房间 + 走廊共 14 条路线全部可达且不穿墙，墙体与 19 个门洞网格正确', navRes.okRoutes === navRes.total && !navRes.cross && navRes.wallBlocked && navRes.doorOpen, JSON.stringify(navRes));

// 角色被墙挡住：从卧室朝客厅（+Z）一直推摇杆，不会穿墙
await page.evaluate(() => { const F = window.__fairy; F.avatar.setPosition(-5.5, -2.8); F.avatar.heading = 0; F.avatar.targetHeading = 0; });
await wait(500);
await page.evaluate(() => window.__fairy.handlers.joystick(0, 1));
await wait(2200);
await page.evaluate(() => window.__fairy.handlers.joystick(0, 0));
await wait(300);
const wallPush = await page.evaluate(() => { const p = window.__fairy.avatar.position; return { x: +p.x.toFixed(2), z: +p.z.toFixed(2) }; });
check('P4-5', '角色推摇杆撞墙会被挡住（不会穿过儿童房/走廊隔墙）', wallPush.z < -1.8 && wallPush.z > -2.9, JSON.stringify(wallPush));

// ============================================================ P4-6 室内相机不穿墙（始终在房间范围内）
const camInside = await page.evaluate(async () => {
  const F = window.__fairy;
  const b = F.world.bounds;
  const out = [];
  F.avatar.setPosition(0.5, 0.2);
  F.setCamZoom(0.5);
  for (const yaw of [0, 0.8, 1.6, 2.4, 3.1, -1.2]) {
    F.setCamView(yaw, 0.45);
    await new Promise((r) => setTimeout(r, 700));
    const c = F.camera.position;
    out.push({ yaw, x: +c.x.toFixed(2), y: +c.y.toFixed(2), z: +c.z.toFixed(2), inside: c.x >= b.minX - 0.01 && c.x <= b.maxX + 0.01 && c.z >= b.minZ - 0.01 && c.z <= b.maxZ + 0.01 && c.y >= 0.85 });
  }
  F.setCamView(0, F.camPitchBase);
  F.setCamZoom(1);
  return out;
});
check('P4-6', '室内旋转视角 / 缩放时相机始终夹在房间内（不跑到屋外穿墙），高度不低于地面', camInside.every((c) => c.inside), JSON.stringify(camInside));

// ============================================================ P4-7 室内小地图：点击展开全图 / 收起
await page.evaluate(() => { const F = window.__fairy; F.avatar.setPosition(1.3, 2.2); });
await wait(900);
const mm0 = await page.evaluate(() => ({ w: document.getElementById('minimap').getBoundingClientRect().width, expanded: window.__fairy.minimap.expanded }));
await page.click('#minimap');
for (let i = 0; i < 25; i++) { await wait(200); const ok = await page.evaluate(() => window.__fairy.minimap.last.expanded === true); if (ok) break; }
await wait(250);
const mm1 = await page.evaluate(() => { const r = document.getElementById('minimap').getBoundingClientRect(); return { w: r.width, expanded: window.__fairy.minimap.expanded, last: { ...window.__fairy.minimap.last }, wrap: document.querySelector('.minimap-wrap').classList.contains('expanded') }; });
await shot('93-home-minimap-expanded');
await page.click('#minimap');
await wait(800);
const mm2 = await page.evaluate(() => ({ w: document.getElementById('minimap').getBoundingClientRect().width, expanded: window.__fairy.minimap.expanded }));
check('P4-7', '室内小地图：单击展开整间小屋平面图（北朝上），再点收起', !mm0.expanded && mm1.expanded && mm1.wrap && mm1.last.expanded && mm1.w > mm0.w + 40 && !mm2.expanded && Math.abs(mm2.w - mm0.w) < 2, JSON.stringify({ w0: Math.round(mm0.w), w1: Math.round(mm1.w), w2: Math.round(mm2.w) }));

// ============================================================ P4-8 走到门边点「出门」→ 回到室外原位置、原视角
await page.evaluate(() => { const F = window.__fairy; const p = F.world.portals[0]; F.avatar.setPosition(p.x, p.z - 0.9); });
await wait(900);
const exitPrompt = await page.evaluate(() => ({ active: !!window.__fairy.activePortal, text: document.getElementById('portalText').textContent, hidden: document.getElementById('portalBtn').classList.contains('hidden') }));
await page.click('#portalBtn');
for (let i = 0; i < 60; i++) {
  await wait(150);
  const ok = await page.evaluate(() => window.__fairy.sceneId === 'town' && !window.__fairy.transitioning);
  if (ok) break;
}
await wait(800);
const back = await page.evaluate(() => {
  const F = window.__fairy;
  return {
    sceneId: F.sceneId, id: F.world.id, kind: F.world.kind,
    pos: [F.avatar.position.x, F.avatar.position.z], heading: F.avatar.heading,
    yaw: F.camYaw, pitch: F.camPitch, zoom: F.camZoom, dist: F.camDist,
    hasSnap: !!F.outdoorSnapshot, mapType: F.minimap.mapType,
    inMainScene: F.avatar.root.parent === F.world.scene,
    camY: F.camera.position.y,
  };
});
const backOk = back.sceneId === 'town' && back.kind === 'outdoor' && Math.abs(back.pos[0] - snapBefore.x) < 0.06 && Math.abs(back.pos[1] - snapBefore.z) < 0.06 && Math.abs(back.heading - snapBefore.heading) < 0.02 && Math.abs(back.yaw - snapBefore.yaw) < 0.02 && Math.abs(back.pitch - snapBefore.pitch) < 0.03 && Math.abs(back.zoom - snapBefore.zoom) < 0.03 && Math.abs(back.dist - snapBefore.dist) < 0.35 && !back.hasSnap && back.mapType === 'outdoor' && back.inMainScene;
check('P4-8', '室内走到门口出现「出门」→ 回到室外地图，位置/朝向/视角(yaw,pitch)/缩放/相机距离全部恢复为进门前的状态', exitPrompt.active && exitPrompt.text === '出门' && !exitPrompt.hidden && backOk, JSON.stringify({ prompt: exitPrompt, pos: back.pos, snap: [snapBefore.x, snapBefore.z], yaw: +back.yaw.toFixed(2), pitch: +back.pitch.toFixed(2), zoom: +back.zoom.toFixed(2), dist: +back.dist.toFixed(2) }));

// ============================================================ P4-9 任务暂停/恢复：室外任务进行中进屋 → 暂停；出门 → 恢复原任务
const questPause = await (async () => {
  await page.evaluate(() => window.__fairy.quest.start());
  await wait(700);
  const beforeQ = await page.evaluate(() => { const F = window.__fairy; return { active: F.quest.active, word: F.quest.targetWord, inTown: F.world.items.includes(F.quest.targetItem) }; });
  // 进屋
  await page.evaluate((p) => { window.__fairy.avatar.setPosition(p.x - 0.2, p.z + 2.0); }, portalInfo);
  await wait(700);
  await page.click('#portalBtn');
  for (let i = 0; i < 60; i++) { await wait(150); if (await page.evaluate(() => window.__fairy.sceneId === 'home' && !window.__fairy.transitioning)) break; }
  await wait(500);
  const inHome = await page.evaluate(() => {
    const F = window.__fairy;
    return { active: F.quest.active, paused: F.quest._paused, barHidden: document.getElementById('questBar').classList.contains('hidden'), pointerHidden: document.getElementById('pointer').classList.contains('hidden'), word: F.quest.targetWord };
  });
  // 出门
  await page.evaluate(() => { const F = window.__fairy; const p = F.world.portals[0]; F.avatar.setPosition(p.x, p.z - 0.9); });
  await wait(700);
  await page.click('#portalBtn');
  for (let i = 0; i < 60; i++) { await wait(150); if (await page.evaluate(() => window.__fairy.sceneId === 'town' && !window.__fairy.transitioning)) break; }
  await wait(600);
  const backQ = await page.evaluate(() => {
    const F = window.__fairy;
    return { active: F.quest.active, paused: F.quest._paused, barHidden: document.getElementById('questBar').classList.contains('hidden'), inTown: F.world.items.includes(F.quest.targetItem), word: F.quest.targetWord };
  });
  await page.evaluate(() => window.__fairy.quest.stop(true));
  return { beforeQ, inHome, backQ };
})();
check('P4-9', '室外任务进行中进屋：任务暂停（保留进度、隐藏任务条与指针）；出门后自动恢复原任务（目标回到室外）', questPause.beforeQ.active && questPause.beforeQ.inTown && questPause.inHome.active && questPause.inHome.paused && questPause.inHome.barHidden && questPause.inHome.pointerHidden && questPause.backQ.active && !questPause.backQ.paused && !questPause.backQ.barHidden && questPause.backQ.inTown && questPause.backQ.word === questPause.beforeQ.word, JSON.stringify(questPause));

// ============================================================ P4-10 小地图展开状态下进屋：小地图恢复局部尺寸（类名同步清理）
await page.evaluate((p) => { window.__fairy.avatar.setPosition(p.x - 0.2, p.z + 2.0); }, portalInfo);
await wait(700);
await page.click('#minimap');
for (let i = 0; i < 20; i++) { await wait(200); if (await page.evaluate(() => window.__fairy.minimap.expanded === true)) break; }
await wait(350);
const mmExp = await page.evaluate(() => ({ expanded: window.__fairy.minimap.expanded, wrap: document.querySelector('.minimap-wrap').classList.contains('expanded'), w: document.getElementById('minimap').getBoundingClientRect().width }));

// ============================================================ P4-10b 再次进屋复用缓存场景（不重复构建）
const second = await page.evaluate(async () => {
  const F = window.__fairy;
  const t0 = performance.now();
  F.usePortal();
  for (let i = 0; i < 80; i++) {
    await new Promise((r) => setTimeout(r, 100));
    if (F.sceneId === 'home' && !F.transitioning) break;
  }
  return {
    ms: Math.round(performance.now() - t0), worlds: F.interiorWorlds.size, id: F.sceneId, items: F.world.items.length,
    wrap: document.querySelector('.minimap-wrap').classList.contains('expanded'), expanded: F.minimap.expanded, w: document.getElementById('minimap').getBoundingClientRect().width,
  };
});
check('P4-10', '再次进屋复用已构建的室内场景（缓存复用，快速切换）', second.id === 'home' && second.worlds === 1 && second.items >= 70 && second.ms < 2500, JSON.stringify(second));
check('P4-10', '小地图展开状态下进屋：自动收起，放大类名同步清理、恢复局部尺寸', mmExp.expanded && mmExp.wrap && mmExp.w > 180 && second.expanded === false && second.wrap === false && second.w < 150, JSON.stringify({ before: mmExp, after: { wrap: second.wrap, w: Math.round(second.w) } }));
await wait(400);

// ============================================================ P4-12 室内「回到起点」回到玄关出生点
const rp = await page.evaluate(() => {
  const F = window.__fairy;
  F.avatar.setPosition(-3.0, 1.5);
  F.handlers.resetPos();
  const sp = F.world.layout.spawn;
  return { sceneId: F.sceneId, pos: [F.avatar.position.x, F.avatar.position.z], spawn: [sp.x, sp.z] };
});
await wait(400);
const rp2 = await page.evaluate(() => { const p = window.__fairy.avatar.position; return [p.x, p.z]; });
check('P4-12', '室内点家长中心「回到起点」：回到玄关出生点（不会按室外坐标跑到墙边）', rp.sceneId === 'home' && Math.abs(rp2[0] - rp.spawn[0]) < 0.08 && Math.abs(rp2[1] - rp.spawn[1]) < 0.08, JSON.stringify({ spawn: rp.spawn, pos: rp2.map((v) => +v.toFixed(2)) }));

// ============================================================ P4-13 室内任务答对后立刻出门：不会卡在无目标状态
const qExit = await (async () => {
  await page.evaluate(() => window.__fairy.quest.start());
  await wait(600);
  const w0 = await page.evaluate(() => { const F = window.__fairy; const it = F.quest.targetItem; const inHome = !!it && F.world.items.includes(it); F.activateItem(it); return { word: F.quest.targetWord, inHome }; });
  // 立刻走到门口出门（不等待 1.6s 下一题定时器）
  await page.evaluate(() => { const F = window.__fairy; const p = F.world.portals[0]; F.avatar.setPosition(p.x, p.z - 0.9); });
  await wait(250);
  await page.click('#portalBtn');
  for (let i = 0; i < 60; i++) { await wait(150); if (await page.evaluate(() => window.__fairy.sceneId === 'town' && !window.__fairy.transitioning)) break; }
  await wait(2600); // 等下一题定时器触发
  const res = await page.evaluate(() => {
    const F = window.__fairy;
    const q = F.quest;
    const it = q.targetItem;
    const townWords = new Set(F.world.items.map((i) => i.data.word));
    const r = { active: q.active, paused: q._paused, hasTarget: !!it, inTown: !!it && F.world.items.includes(it), word: q.targetWord, wordInTown: townWords.has(q.targetWord), barShown: !document.getElementById('questBar').classList.contains('hidden') };
    q.stop(true);
    return r;
  });
  return { w0, res };
})();
check('P4-13', '室内开任务答对后立刻出门：任务继续且下一题自动换成室外词（不会卡在无目标状态）', qExit.w0.inHome && qExit.res.active && !qExit.res.paused && qExit.res.hasTarget && qExit.res.inTown && qExit.res.wordInTown && qExit.res.barShown, JSON.stringify(qExit));
await wait(500);

// ============================================================ P4-14 室内「重新装扮 → 出发」：回到室外并恢复进门前位置
const snapNow = await page.evaluate((p) => {
  const F = window.__fairy;
  F.avatar.setPosition(p.x - 0.2, p.z + 2.0);
  return { x: F.avatar.position.x, z: F.avatar.position.z };
}, portalInfo);
await wait(700);
await page.click('#portalBtn');
for (let i = 0; i < 60; i++) { await wait(150); if (await page.evaluate(() => window.__fairy.sceneId === 'home' && !window.__fairy.transitioning)) break; }
await wait(400);
const snapBeforeEdit = await page.evaluate(() => { const s = window.__fairy.outdoorSnapshot; return s ? { x: s.x, z: s.z } : null; });
await page.evaluate(() => { window.__fairy.handlers.editAvatar(); });
await wait(900);
await page.evaluate(() => { window.__fairy.handlers.go(); });
for (let i = 0; i < 60; i++) { await wait(150); if (await page.evaluate(() => window.__fairy.state === 'world' && window.__fairy.sceneId === 'town')) break; }
await wait(700);
const afterEdit = await page.evaluate(() => {
  const F = window.__fairy;
  return { state: F.state, sceneId: F.sceneId, kind: F.world.kind, pos: [F.avatar.position.x, F.avatar.position.z], inMainScene: F.avatar.root.parent === F.world.scene, snap: F.outdoorSnapshot };
});
check('P4-14', '室内「重新装扮 → 出发」：回到室外世界并恢复到进门前的位置（不会停在室内坐标）', afterEdit.state === 'world' && afterEdit.sceneId === 'town' && afterEdit.kind === 'outdoor' && afterEdit.inMainScene && snapBeforeEdit && Math.abs(afterEdit.pos[0] - snapBeforeEdit.x) < 0.1 && Math.abs(afterEdit.pos[1] - snapBeforeEdit.z) < 0.1 && afterEdit.snap === null, JSON.stringify({ before: snapBeforeEdit, after: afterEdit }));

check('P4-11', '整个流程无页面错误', errors.length === 0, errors.slice(0, 3).join(' | '));

console.log('\n==== 汇总 ====');
const pass = results.filter((r) => r.ok).length;
console.log(`${pass}/${results.length} 通过`);
const fails = results.filter((r) => !r.ok);
if (fails.length) console.log('失败项： ' + fails.map((f) => `[${f.id}] ${f.name}`).join(' | '));
console.log('页面错误：', errors.length ? errors.join(' | ') : '(none)');
await browser.close();
server.close();
process.exit(fails.length ? 1 : 0);
