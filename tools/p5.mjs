// P5 专项（地图扩展）：5 个新场地 + 4 位新人物 + 11 个房间室内扩展 + 音频清单/SW 分桶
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

// ============================================================ 静态数据检查：音频清单 / SW 分桶
{
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/audio/manifest.json'), 'utf8'));
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const pre = JSON.parse(sw.match(/const PRECACHE = (\[.*?\]);/s)[1]);
  const lazy = JSON.parse(sw.match(/const LAZY = (\[.*?\]);/s)[1]);
  const indoor = manifest.indoorWords || [];
  const lazyOk = lazy.length === indoor.length * 3 && lazy.every((u) => fs.existsSync(path.join(ROOT, u)));
  const preOk = pre.length >= 750 && pre.every((u) => fs.existsSync(path.join(ROOT, u)));
  check('P5-1', '音频清单与 SW 分桶：338 词 / 1240 条；首访预缓存 769 项（核心+室外），室内 483 条按需缓存',
    Object.keys(manifest.words).length === 338 && Object.keys(manifest.quiz).length === 25 && indoor.length === 161 && preOk && lazyOk && !pre.some((u) => lazy.includes(u)),
    JSON.stringify({ words: Object.keys(manifest.words).length, quiz: Object.keys(manifest.quiz).length, indoor: indoor.length, pre: pre.length, lazy: lazy.length }));
}

await page.goto(BASE, { waitUntil: 'load' });
await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 25000 });
await wait(600);
await page.click('#btnStart');
await wait(500);
await page.click('#btnGo');
await wait(1700);
await page.click('#tutSkip');
await wait(1200);
const qOn = await page.evaluate(() => window.__fairy.quest.active);
if (qOn) { await page.click('#qbClose'); await wait(400); }

// ============================================================ P5-2 规模与 5 个新场地
const scale = await page.evaluate(() => {
  const F = window.__fairy;
  const w = F.townWorld;
  const npcs = w.items.filter((i) => i.data.kind === 'npc').length;
  const zones = [
    ['童话城堡', 0, -43, 10], ['果园花园', 43, 0, 10], ['动物乐园', 0, 43, 10], ['阳光沙滩', -43, 0, 10], ['玩具乐园', 11, 30, 7],
  ].map(([name, x, z, r]) => {
    const list = w.items.filter((i) => Math.hypot(i.baseX - x, i.baseZ - z) <= r);
    const path = F.nav.findPath(0.5, 8.6, x, z);
    return { name, count: list.length, reach: path.length > 0 };
  });
  return { items: w.items.length, npcs, words: F.allWords.length, zones, bounds: w.bounds, portal: { x: w.portals[0].x, z: w.portals[0].z } };
});
check('P5-2', '室外规模：半径 54m、281 件可点击物品、24 位人物、338 个单词',
  scale.items >= 275 && scale.npcs === 24 && scale.words === 338 && scale.bounds === 54,
  JSON.stringify({ items: scale.items, npcs: scale.npcs, words: scale.words, bounds: scale.bounds }));
check('P5-3', '5 个新场地（童话城堡/果园花园/动物乐园/阳光沙滩/玩具乐园）均有 14+ 物品且从广场可达',
  scale.zones.every((z) => z.count >= 14 && z.reach),
  JSON.stringify(scale.zones));

// ============================================================ 新词音频与音标
const newWords = await page.evaluate(() => {
  const F = window.__fairy;
  const samples = ['castle', 'crown', 'pear', 'giraffe', 'shell', 'puppet', 'princess', 'dressing table', 'bunk bed', 'oven', 'fish tank', 'sideboard', 'shower', 'printer', 'shoe bench', 'telescope', 'dress', 'bathrobe'];
  const missing = [];
  for (const w of samples) {
    const e = F.allWords.find((x) => x.word === w);
    const ipa = document.getElementById('wcIpa') ? true : false;
    if (!e) { missing.push(w + ':word'); continue; }
    for (const key of [{ type: 'word', word: w }, { type: 'word', word: w, rate: 'normal' }, { type: 'find', word: w }]) {
      if (!F.audio._resolvePack(key)) missing.push(w + ':' + key.type + (key.rate || ''));
    }
  }
  return { missing, count: F.allWords.length };
});
check('P5-4', '新词（抽样 18 个）词条 / 慢速 / 正常语速 / 找物音频全部可解析', newWords.missing.length === 0, JSON.stringify(newWords));

// ============================================================ 新人物独白 + 问答音频
const npcInfo = await page.evaluate(() => {
  const F = window.__fairy;
  const names = ['princess', 'gardener', 'zookeeper', 'lifeguard'];
  const bad = [];
  for (const n of names) {
    const q = F.QUIZZES[n];
    if (!q || q.options.length < 2) { bad.push(n + ':quiz'); continue; }
    for (const part of ['q', 'o0', 'r0', 'o1', 'r1']) {
      if (!F.audio._resolvePack({ type: 'quiz', word: n, part })) bad.push(n + ':' + part);
    }
    const arr = F.audio.pack.dialogues && F.audio.pack.dialogues[n];
    if (!arr || arr.length < 3) bad.push(n + ':dialogues');
  }
  return { bad, total: Object.keys(F.QUIZZES).length };
});
check('P5-5', '4 位新人物（公主/园丁/饲养员/救生员）均有 3 条独白 + 问答，音频完整（全站问答 25 组）', npcInfo.bad.length === 0 && npcInfo.total === 25, JSON.stringify(npcInfo));

// ============================================================ 点击新场地物品
/** 点世界坐标 (x,y,z) 处的屏幕投影（用于验证贴墙叠放 / 区域型目标 / 门垫等精确拾取） */
async function tapWorldPoint(pt, setup) {
  if (setup) await page.evaluate(setup);
  await wait(1600);
  const res = await page.evaluate(([x, y, z]) => {
    const F = window.__fairy;
    const v = new F.THREE.Vector3(x, y, z).project(F.camera);
    const cx = (v.x * 0.5 + 0.5) * innerWidth, cy = (-v.y * 0.5 + 0.5) * innerHeight;
    const before = F.audio.playCount;
    F.handleTap(cx, cy, performance.now());
    const card = document.getElementById('wordCard');
    const last = F.audio.lastPlayed || {};
    return {
      cx: +cx.toFixed(0), cy: +cy.toFixed(0), inView: v.z < 1 && v.z > -1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1,
      card: card.classList.contains('show'), en: document.getElementById('wcEn').textContent,
      lastWord: last.key && last.key.word, lastPath: last.path, played: F.audio.playCount > before, scene: F.sceneId, activePortal: !!F.activePortal,
    };
  }, pt);
  await wait(250);
  return res;
}

async function tapWord(word) {
  const prep = await page.evaluate((w) => {
    const F = window.__fairy;
    const TAU = Math.PI * 2;
    const it = F.world.items.find((i) => i.data.word === w);
    if (!it) return { ok: false };
    const cands = [];
    for (let r = 1.0; r <= 5.2; r += 0.25) {
      cands.push([it.baseX, it.baseZ + r], [it.baseX - 0.6, it.baseZ + r], [it.baseX + 0.6, it.baseZ + r]);
    }
    for (let r = 1.0; r <= 5.2; r += 0.25) {
      for (let a = 0; a < 16; a++) cands.push([it.baseX + Math.cos((a / 16) * TAU) * r, it.baseZ + Math.sin((a / 16) * TAU) * r]);
    }
    let spot = null;
    for (const [x, z] of cands) {
      if (F.nav.isWalkable(x, z)) { spot = { x, z }; break; }
    }
    if (!spot) return { ok: false };
    F.avatar.setPosition(spot.x, spot.z);
    F.avatar.faceTo(it.baseX, it.baseZ);
    // 镜头从角色身后看向物品：保证物品在画面内且不被角色/墙体挡住
    const yaw = Math.atan2(spot.x - it.baseX, spot.z - it.baseZ);
    F.setCamView(yaw, 0.72);
    return { ok: true, spot, yaw: +yaw.toFixed(2) };
  }, word);
  if (!prep.ok) return { ok: false, stage: 'prep' };
  await wait(1500);
  const res = await page.evaluate((w) => {
    const F = window.__fairy;
    const it = F.world.items.find((i) => i.data.word === w);
    const v = it.center.clone().project(F.camera);
    const x = (v.x * 0.5 + 0.5) * innerWidth, y = (-v.y * 0.5 + 0.5) * innerHeight;
    const before = F.audio.playCount;
    F.handleTap(x, y, performance.now());
    const card = document.getElementById('wordCard');
    const last = F.audio.lastPlayed || {};
    return {
      inView: v.z < 1 && v.z > -1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1,
      card: card.classList.contains('show'), en: document.getElementById('wcEn').textContent,
      ipa: document.getElementById('wcIpa').textContent,
      lastWord: last.key && last.key.word, lastPath: last.path, lastType: last.key && last.key.type, played: F.audio.playCount > before,
    };
  }, word);
  await wait(200);
  return res;
}

for (const [id, word, scene] of [
  ['P5-6', 'castle', '童话城堡'], ['P5-7', 'pear', '果园花园'], ['P5-8', 'giraffe', '动物乐园'], ['P5-9', 'lighthouse', '阳光沙滩'], ['P5-10', 'puppet', '玩具乐园'],
]) {
  const r = await tapWord(word);
  const ok = r.ok !== false && r.card && r.en === word && r.lastWord === word && r.lastType === 'word' && r.lastPath === `words/${word.replace(/ /g, '-')}.mp3` && r.ipa && r.ipa.startsWith('/');
  check(id, `室外新场地（${scene}）点击 ${word}：弹出单词卡（音标/中文）并播放内置音频`, ok, JSON.stringify(r));
  if (id === 'P5-6') await shot('p5-castle');
  if (id === 'P5-9') await shot('p5-beach');
}

// ============================================================ P5-30 沙滩区域点击（湖面偏离中心 1.9m 处仍能读到 beach）
{
  const r = await tapWorldPoint([-44.8, 0.08, 0.5], () => {
    const F = window.__fairy;
    F.avatar.setPosition(-36.2, 0.6);
    F.avatar.faceTo(-43, 0);
    F.setCamView(Math.PI / 2, 0.62);
    F.setCamZoom(1.1);
  });
  check('P5-30', '阳光沙滩：点击湖面（偏离中心约 1.9m）仍命中“沙滩”并播放 beach 音频（区域命中，且不抢贝壳等小物品）',
    r.card && r.en === 'beach' && r.lastWord === 'beach' && r.lastPath === 'words/beach.mp3', JSON.stringify(r));
  await shot('p5-beach-area');
}

// ============================================================ 新人物双击对话
{
  await page.evaluate(() => {
    const F = window.__fairy;
    F.avatar.setPosition(3.4, -39.6);
    F.avatar.faceTo(3.0, -41.6);
    F.setCamView(Math.atan2(0.4, 2.0), 0.55);
  });
  await wait(2200);
  const dlg = await page.evaluate(() => {
    const F = window.__fairy;
    const it = F.world.items.find((i) => i.data.kind === 'npc' && i.data.word === 'princess');
    const v = it.center.clone().project(F.camera);
    const x = (v.x * 0.5 + 0.5) * innerWidth, y = (-v.y * 0.5 + 0.5) * innerHeight;
    const t = performance.now();
    F.handleTap(x, y, t);
    F.handleTap(x, y, t + 180);
    const last = F.audio.lastPlayed || {};
    return {
      open: document.body.classList.contains('dlg-open'),
      name: (document.getElementById('dlgName') || {}).textContent,
      lastWord: last.key && last.key.word, lastPath: last.path, lastType: last.key && last.key.type,
    };
  });
  await wait(300);
  check('P5-11', '新人物（公主）双击弹出对话并朗读内置音频（独白或问答）',
    dlg.open && dlg.lastWord === 'princess' && (dlg.lastPath || '').includes('princess') && ['dialogue', 'quiz'].includes(dlg.lastType),
    JSON.stringify(dlg));
  await shot('p5-princess');
  // 关闭对话
  await page.evaluate(() => { const b = document.getElementById('dlgClose'); if (b) b.click(); });
  await wait(500);
}

// ============================================================ 小地图覆盖新边界
const mm = await page.evaluate(() => {
  const F = window.__fairy;
  const m = F.minimap;
  F.setMinimapExpanded(true);
  const a = m.update(0, 0, 0, Math.PI, [], performance.now() + 100);
  return { half: m.half, mapRadius: m.mapRadius, ppm: +m.ppm.toFixed(2), expanded: m.expanded, type: m.mapType };
});
await wait(500);
await shot('p5-minimap-overview');
await page.evaluate(() => window.__fairy.setMinimapExpanded(false));
check('P5-12', '小地图覆盖新边界（静态底图 ±58m、可贴边 54m）并可展开全图总览',
  mm.half === 58 && mm.mapRadius === 54 && mm.expanded && mm.type === 'outdoor', JSON.stringify(mm));

// ============================================================ 室外任务只出当前场景词
const qOut = await page.evaluate(() => {
  const F = window.__fairy;
  const present = new Set(F.world.items.filter((i) => i.data.word !== 'water').map((i) => i.data.word));
  const picked = F.quest._pickWords(60);
  const allPresent = picked.every((w) => present.has(w));
  F.quest.start();
  const t = F.quest.targetItem;
  const zone = t ? F.zoneNameOf(t) : '';
  const sub = document.getElementById('qbSub').textContent;
  const info = { picked: picked.length, allPresent, hasTarget: !!t, targetInWorld: !!t && F.world.items.includes(t), targetWord: F.quest.targetWord, zone, sub, zoneOk: !zone || (sub.includes(zone) && sub.startsWith('去')) };
  F.quest.stop(true);
  return info;
});
check('P5-13', '室外听音找物只从当前场景出题，开始任务即有有效目标，任务条提示“去<场地>找一找”', qOut.allPresent && qOut.hasTarget && qOut.targetInWorld && qOut.zoneOk, JSON.stringify(qOut));

// ============================================================ 进屋
await page.evaluate(() => {
  const F = window.__fairy;
  const p = F.townWorld.portals[0];
  F.avatar.setPosition(p.x, p.z + 1.2);
});
await wait(500);
await page.evaluate(() => window.__fairy.switchScene(window.__fairy.townWorld.portals[0]));
await wait(1600);
const homeInfo = await page.evaluate(() => {
  const F = window.__fairy;
  const w = F.world;
  const rooms = w.layout.rooms;
  const routes = rooms.map((r) => {
    const cx = (r.minX + r.maxX) / 2, cz = (r.minZ + r.maxZ) / 2;
    // 房间中心可能被家具占用：在房间内扫描一个可走点
    let target = null;
    for (let rr = 0; rr <= 1.6 && !target; rr += 0.25) {
      for (let a = 0; a < 16 && !target; a++) {
        const x = cx + Math.cos((a / 16) * Math.PI * 2) * rr, z = cz + Math.sin((a / 16) * Math.PI * 2) * rr;
        if (x > r.minX + 0.3 && x < r.maxX - 0.3 && z > r.minZ + 0.3 && z < r.maxZ - 0.3 && F.nav.isWalkable(x, z)) target = { x, z };
      }
    }
    const p = target ? F.nav.findPath(w.layout.spawn.x, w.layout.spawn.z, target.x, target.z) : [];
    return { name: r.name, ok: p.length > 0 };
  });
  let inst = 0;
  w.scene.traverse((o) => { if (o.isInstancedMesh) inst++; });
  return {
    scene: F.sceneId, items: w.items.length, rooms: rooms.length, doors: w.layout.doors.length, routes,
    cam: { r: F.camRadius, pitch: +F.camPitchBase.toFixed(2) }, mapHalf: F.minimap.half, mapType: F.minimap.mapType,
    calls: F.renderer.info.render.calls, inst,
  };
});
check('P5-14', '进屋：161 件物品 / 13 个房间 + 走廊（14 个区域）/ 19 个门洞，相机与室内小地图参数切换',
  homeInfo.scene === 'home' && homeInfo.items === 161 && homeInfo.rooms === 14 && homeInfo.doors === 19 && homeInfo.mapType === 'interior' && homeInfo.mapHalf === 18.4,
  JSON.stringify({ scene: homeInfo.scene, items: homeInfo.items, rooms: homeInfo.rooms, doors: homeInfo.doors, cam: homeInfo.cam, mapHalf: homeInfo.mapHalf }));
check('P5-14b', '室内阴影合并为 InstancedMesh（1 次 draw call），室内 draw calls ≤ 180', homeInfo.inst >= 1 && homeInfo.calls <= 180, JSON.stringify({ calls: homeInfo.calls, inst: homeInfo.inst }));
check('P5-15', '室内 13 个房间 + 走廊全部可从玄关出生点寻路到达', homeInfo.routes.every((r) => r.ok), JSON.stringify(homeInfo.routes));

// ============================================================ 室内精确拾取回归（B1/B2/B13）
{
  // 门垫：站在门口（activePortal 为真）点门垫，应读 doormat 而不是出门
  const r = await tapWorldPoint([-1.6, 0.06, 8.8], () => {
    const F = window.__fairy;
    F.avatar.setPosition(-1.6, 8.25);
    F.avatar.faceTo(-1.6, 8.8);
    F.setCamView(0, 0.66);
    F.setCamZoom(1);
  });
  check('P5-31', '室内门口：靠近门（出现出门提示）时点门垫仍读 doormat，不会误触发出门',
    r.activePortal && r.scene === 'home' && r.card && r.en === 'doormat' && r.lastWord === 'doormat' && r.lastPath === 'words/doormat.mp3',
    JSON.stringify(r));
  // 主卧：窗帘（左侧布帘）与窗户（中间露出部分）都能分别点中
  const rCurtain = await tapWorldPoint([-12.0 - 0.62, 1.55, -9.32], () => {
    const F = window.__fairy;
    F.avatar.setPosition(-12.0, -7.6);
    F.avatar.faceTo(-12.0, -9.4);
    F.setCamView(0, 0.72);
    F.setCamZoom(0.55);
  });
  const rWindow = await tapWorldPoint([-12.0, 1.55, -9.37], null);
  check('P5-32', '主卧：点窗帘布帘读 curtain、点中间窗户读 window（贴墙叠放不再互相抢点击）',
    rCurtain.card && rCurtain.en === 'curtain' && rCurtain.lastWord === 'curtain' && rWindow.card && rWindow.en === 'window' && rWindow.lastWord === 'window',
    JSON.stringify({ curtain: rCurtain, window: rWindow }));
  // 卫生间：浴帘（左侧半开）与淋浴都能分别点中
  const rCurt = await tapWorldPoint([6.15, 1.4, 5.47], async () => {
    const F = window.__fairy;
    F.avatar.setPosition(5.2, 3.4);
    F.avatar.faceTo(6.8, 5.2);
    F.setCamView(-Math.PI / 2, 0.72);
    F.setCamZoom(0.75);
    await new Promise((r) => setTimeout(r, 1200));
  });
  const rShower = await tapWorldPoint([7.25, 1.05, 4.95], null);
  check('P5-33', '卫生间：点半开浴帘读 shower curtain、点淋浴主体读 shower（两者都能点中）',
    rCurt.card && rCurt.en === 'shower curtain' && rCurt.lastWord === 'shower curtain' && rShower.card && rShower.en === 'shower' && rShower.lastWord === 'shower',
    JSON.stringify({ curtain: rCurt, shower: rShower }));
  // 点屋外地面（隔着南墙）不应产生寻路目标
  const wallClick = await page.evaluate(async () => {
    const F = window.__fairy;
    F.avatar.setPosition(-1.6, 6.6);
    F.setCamView(Math.PI, 0.72);
    F.setCamZoom(0.7);
    await new Promise((r) => setTimeout(r, 1500));
    const v = new F.THREE.Vector3(-1.6, 0.05, 10.8).project(F.camera);
    const cx = (v.x * 0.5 + 0.5) * innerWidth, cy = (-v.y * 0.5 + 0.5) * innerHeight;
    F.handleTap(cx, cy, performance.now());
    return { walk: F.walkTarget, scene: F.sceneId };
  });
  check('P5-34', '室内点墙外/屋外地面被忽略（不会产生走到屋外的寻路目标）', wallClick.walk === null && wallClick.scene === 'home', JSON.stringify(wallClick));
}

// ============================================================ 室内新物品点击（11 个房间抽样）
let firstHomeShot = true;
for (const [id, word, room] of [
  ['P5-16', 'stool', '主卧'], ['P5-17', 'bunk bed', '儿童房'], ['P5-18', 'kitchen island', '厨房'], ['P5-19', 'dryer', '洗衣房'],
  ['P5-20', 'robot vacuum', '客厅'], ['P5-21', 'sideboard', '餐厅'], ['P5-22', 'shower curtain', '卫生间'], ['P5-23', 'printer', '书房'],
  ['P5-24', 'shoe bench', '玄关'], ['P5-25', 'telescope', '阳台'], ['P5-26', 'dress', '衣帽间'],
  ['P5-26b', 'vacuum cleaner', '储藏室'], ['P5-26c', 'blocks', '游戏室'],
]) {
  const r = await tapWord(word);
  const ok = r.ok !== false && r.card && r.en === word && r.lastWord === word && r.lastType === 'word' && r.lastPath === `words/${word.replace(/ /g, '-')}.mp3`;
  check(id, `室内新房间（${room}）点击 ${word}：弹出单词卡并播放内置音频`, ok, JSON.stringify(r));
  if (firstHomeShot) { firstHomeShot = false; await shot('p5-home'); }
}

// ============================================================ 室内任务只出室内词 + 出门恢复
const qIn = await page.evaluate(() => {
  const F = window.__fairy;
  const present = new Set(F.world.items.map((i) => i.data.word));
  const picked = F.quest._pickWords(60);
  const allPresent = picked.every((w) => present.has(w));
  F.quest.start();
  const t = F.quest.targetItem;
  const ok = !!t && F.world.items.includes(t);
  const zone = t ? F.zoneNameOf(t) : '';
  const sub = document.getElementById('qbSub').textContent;
  const zoneOk = !zone || (sub.includes(zone) && sub.startsWith('去'));
  F.quest.stop(true);
  return { picked: picked.length, allPresent, hasTarget: ok, zone, sub, zoneOk };
});
check('P5-27', '室内听音找物只从室内物品出题，开始任务即有有效目标，任务条提示“去<房间>找一找”', qIn.allPresent && qIn.hasTarget && qIn.zoneOk, JSON.stringify(qIn));

const back = await page.evaluate(() => {
  const F = window.__fairy;
  const p = F.world.portals[0];
  F.avatar.setPosition(p.x, p.z);
  return { x: p.x, z: p.z };
});
await wait(700);
await page.evaluate(() => window.__fairy.usePortal());
await wait(1600);
const backInfo = await page.evaluate(() => {
  const F = window.__fairy;
  const p = F.avatar.position;
  return { scene: F.sceneId, kind: F.world.kind, x: +p.x.toFixed(1), z: +p.z.toFixed(1), items: F.world.items.length };
});
check('P5-28', '室内走到门口点「出门」回到室外，场景与位置恢复正常', backInfo.scene === 'town' && backInfo.kind === 'outdoor' && backInfo.items >= 275, JSON.stringify(backInfo));
const navBack = await page.evaluate(() => {
  const F = window.__fairy;
  const p = F.avatar.position;
  return { hasNav: !!F.nav, pathLen: F.walkTo(0, 8.6), scene: F.sceneId };
});
check('P5-28b', '出门回到室外后点地寻路仍可用（nav 未丢失）', navBack.hasNav && navBack.pathLen > 0, JSON.stringify(navBack));

// ============================================================ P5-35/36 首页文案与城堡多碰撞圆
const copy = await page.evaluate(() => document.querySelector('.home-features').textContent.replace(/\s+/g, ' '));
check('P5-35', '首页文案与新规模一致（300+ 生活单词 / 25 位人物对话）', copy.includes('300+ 生活单词') && copy.includes('25 位人物对话'), copy);
const castleCol = await page.evaluate(() => {
  const F = window.__fairy;
  const castle = F.townWorld.items.find((i) => i.data.word === 'castle');
  return {
    cornerBlocked: !F.nav.isWalkable(3.2, -44.0), // 旧单圆碰撞时可走进去的角部
    frontOpen: F.nav.isWalkable(0, -41.5),
    cols: F.townWorld.colliders.filter((c) => Math.hypot(c.x - castle.baseX, c.z - castle.baseZ) < 4.5).length,
  };
});
check('P5-36', '城堡使用多碰撞圆：四角不再能穿入、正门台阶前仍可通行', castleCol.cornerBlocked && castleCol.frontOpen && castleCol.cols >= 4, JSON.stringify(castleCol));

const perfOut = await page.evaluate(() => {
  const F = window.__fairy;
  let inst = 0;
  F.townWorld.scene.traverse((o) => { if (o.isInstancedMesh) inst++; });
  const bubbles = F.world.items.filter((i) => i.data.kind === 'npc' && i.bubble && i.bubble.visible).length;
  return { calls: F.renderer.info.render.calls, tris: F.renderer.info.render.triangles, inst, bubbles };
});
check('P5-37', '室外阴影合并为 InstancedMesh、远处人物气泡隐藏：室外 draw calls ≤ 380', perfOut.inst >= 1 && perfOut.calls <= 380 && perfOut.bubbles <= 14, JSON.stringify(perfOut));

check('P5-29', '整个扩展流程无页面错误', errors.length === 0, errors.slice(0, 3).join(' | '));

console.log(`\n==== 汇总 ====\n${results.filter((r) => r.ok).length}/${results.length} 通过`);
const failed = results.filter((r) => !r.ok).map((r) => `[${r.id}] ${r.name}`);
if (failed.length) console.log('失败项：', failed.join(' | '));
console.log('页面错误：', errors.length ? errors.slice(0, 5).join(' | ') : '(none)');
await browser.close();
server.close();
process.exit(failed.length ? 1 : 0);
