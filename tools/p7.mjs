// P7 专项（商店 + 城堡室内探索）：注册与传送门 / 进出 / 房间与物品 / 点读 / 任务 / 寻路 / 小地图 / 音频分桶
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

const results = [];
const check = (id, name, ok, extra = '') => {
  results.push({ id, name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  [${id}] ${name}${extra ? '  -> ' + extra : ''}`);
};

// ============================================================ 静态检查：清单 / SW 分桶 / 注册 / 源码
{
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/audio/manifest.json'), 'utf8'));
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const pre = JSON.parse(sw.match(/const PRECACHE = (\[.*?\]);/s)[1]);
  const lazy = JSON.parse(sw.match(/const LAZY = (\[.*?\]);/s)[1]);
  const by = JSON.parse(sw.match(/const LAZY_BY_SCENE = (\{.*?\});/s)[1]);
  const indoor = manifest.indoorWords || [];
  const byScene = manifest.indoorByScene || {};
  const walk = (v) => { let n = 0; if (typeof v === 'string') { if (v.endsWith('.mp3')) n++; } else if (Array.isArray(v)) v.forEach((x) => { n += walk(x); }); else if (v && typeof v === 'object') Object.values(v).forEach((x) => { n += walk(x); }); return n; };
  const audioN = walk(manifest);
  check('P7-1', '音频清单：338 词 / 1240 条；indoorWords 161，indoorByScene = home 135 / shop 15 / castle 11',
    Object.keys(manifest.words).length === 338 && audioN === 1240 && indoor.length === 161
      && byScene.home.length === 135 && byScene.shop.length === 15 && byScene.castle.length === 11
      && Object.keys(manifest.dialogues).length === 25 && Object.keys(manifest.quiz).length === 25
      && manifest.version === 4,
    JSON.stringify({ words: Object.keys(manifest.words).length, audioN, indoor: indoor.length, byScene: Object.fromEntries(Object.entries(byScene).map(([k, v]) => [k, v.length])) }));
  check('P7-2', 'SW 分桶：首访预缓存 769 项；LAZY 483 条按场景 = home 405 / shop 45 / castle 33',
    pre.length === 769 && lazy.length === 483 && by.home.length === 405 && by.shop.length === 45 && by.castle.length === 33
      && lazy.every((u) => fs.existsSync(path.join(ROOT, u))),
    JSON.stringify({ pre: pre.length, lazy: lazy.length, by: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, v.length])) }));
  const mainSrc = fs.readFileSync(path.join(ROOT, 'src/main.js'), 'utf8');
  const idxSrc = fs.readFileSync(path.join(ROOT, 'src/interior/index.js'), 'utf8');
  check('P7-3', '室内注册 3 个场景（home / shop / castle）与 3 个传送门定义；进入室内时按场景发送 WARM_INDOOR',
    /INTERIORS\s*=\s*\{\s*home:[^}]*shop:[^}]*castle:/.test(idxSrc)
      && (idxSrc.match(/word: '(house|shop|castle)'/g) || []).length === 3
      && mainSrc.includes("type: 'WARM_INDOOR', scene: target.id"),
    'ok');
}

const browser = await chromium.launch({
  channel: 'msedge', headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, serviceWorkers: 'block' });
const page = await ctx.newPage();
page.setDefaultNavigationTimeout(90000);
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const wait = (ms) => page.waitForTimeout(ms);

await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 60000 });
await wait(900);
await page.click('#btnStart');
await wait(500);
await page.click('#btnGo');
await wait(2000);
if (await page.evaluate(() => !!(window.__fairy.tutorial && window.__fairy.tutorial.active))) { await page.click('#tutSkip'); await wait(700); }
await wait(1000);
if (await page.evaluate(() => !!(window.__fairy.quest && window.__fairy.quest.active))) { await page.evaluate(() => window.__fairy.handlers.closeQuest()); await wait(400); }

// ============================================================ P7-4 传送门
const portals = await page.evaluate(() => window.__fairy.townWorld.portals.map((p) => ({ id: p.id, scene: p.scene, word: p.word, prompt: p.prompt, x: +p.x.toFixed(2), z: +p.z.toFixed(2) })));
check('P7-4', '室外 3 个建筑传送门：进屋 / 进商店 / 进城堡',
  portals.length === 3
    && portals.some((p) => p.scene === 'home' && p.prompt === '进屋')
    && portals.some((p) => p.scene === 'shop' && p.prompt === '进商店')
    && portals.some((p) => p.scene === 'castle' && p.prompt === '进城堡'),
  JSON.stringify(portals));

const enter = async (sid) => {
  const p = portals.find((x) => x.scene === sid);
  await page.evaluate(([x, z]) => window.__fairy.avatar.setPosition(x, z), [p.x, p.z]);
  await wait(1100);
  const near = await page.evaluate(() => ({ active: window.__fairy.activePortal && window.__fairy.activePortal.id, text: document.getElementById('portalText').textContent, visible: !document.getElementById('portalBtn').classList.contains('hidden') }));
  const before = await page.evaluate(() => ({ x: +window.__fairy.avatar.position.x.toFixed(2), z: +window.__fairy.avatar.position.z.toFixed(2) }));
  await page.click('#portalBtn');
  await page.waitForFunction((s) => window.__fairy.sceneId === s && !window.__fairy.transitioning, sid, { timeout: 30000 });
  await wait(1500);
  return { near, before };
};
const leave = async () => {
  const t = await page.evaluate(() => document.getElementById('portalText').textContent);
  await page.click('#portalBtn');
  await page.waitForFunction(() => window.__fairy.sceneId === 'town' && !window.__fairy.transitioning, null, { timeout: 30000 });
  await wait(900);
  return t;
};

// ============================================================ 商店
const shopEnter = await enter('shop');
const shopNear = shopEnter.near;
check('P7-5', '走到商店门口：按钮显示「进商店」，点击进入商店场景',
  shopNear.active === 'shop_door' && shopNear.text === '进商店' && shopNear.visible && (await page.evaluate(() => window.__fairy.sceneId)) === 'shop',
  JSON.stringify(shopNear));

const shopInfo = await page.evaluate(() => {
  const F = window.__fairy;
  const w = F.world;
  const words = [...new Set(w.items.map((i) => i.data.word))];
  const need = ['candy', 'chocolate', 'chips', 'lollipop', 'yogurt', 'crayon', 'sticker', 'cart', 'counter', 'money', 'coin', 'bag', 'tissue', 'box', 'cashier'];
  return {
    scene: F.sceneId, rooms: w.layout.rooms.map((r) => r.name), items: w.items.length, words: words.length,
    newWords: need.filter((x) => words.includes(x)), missing: need.filter((x) => !words.includes(x)),
    exit: w.portals[0].id + ':' + w.portals[0].prompt, exitBtn: document.getElementById('portalText').textContent,
    half: F.minimap && F.minimap.half, mapType: F.minimap && F.minimap.mapType,
    spawn: w.layout.spawn, npcs: w.items.filter((i) => i.data.kind === 'npc').length,
  };
});
check('P7-6', '商店内部：3 个区域（营业厅/仓库/收银角）、48 件物品、15 个新词（含 cashier）全部在场景内',
  shopInfo.scene === 'shop' && shopInfo.rooms.length === 3 && shopInfo.items === 48 && shopInfo.missing.length === 0 && shopInfo.npcs === 1,
  JSON.stringify({ rooms: shopInfo.rooms, items: shopInfo.items, words: shopInfo.words, missing: shopInfo.missing }));
check('P7-7', '商店小地图切到室内布局（覆盖 ±13.4m），出门按钮显示「出商店」',
  shopInfo.mapType === 'interior' && Math.abs(shopInfo.half - 13.4) < 0.01 && shopInfo.exitBtn === '出商店',
  JSON.stringify({ half: shopInfo.half, exitBtn: shopInfo.exitBtn }));

const shopTap = await page.evaluate(() => {
  const F = window.__fairy;
  const t = F.world.items.find((i) => i.data.word === 'candy');
  F.activateItem(t, performance.now());
  return { x: t.baseX, z: t.baseZ };
});
await wait(900);
const shopPlayed = await page.evaluate(() => ({ key: window.__fairy.audio.lastPlayed && window.__fairy.audio.lastPlayed.key, word: document.getElementById('wcEn').textContent }));
check('P7-8', '商店点读新词 candy：播放 words/candy.mp3 并显示单词卡',
  shopPlayed.key && shopPlayed.key.type === 'word' && shopPlayed.key.word === 'candy' && shopPlayed.word === 'candy',
  JSON.stringify(shopPlayed));

// 商店任务：目标词属于商店，副标题带区域名
await page.evaluate(() => window.__fairy.handlers.toggleQuest());
await wait(1200);
const shopQuest = await page.evaluate(() => {
  const F = window.__fairy;
  const w = F.world;
  const target = F.quest && F.quest.targetItem;
  const inWorld = !!(target && w.items.includes(target));
  return { active: !!(F.quest && F.quest.active), target: target && target.data.word, inWorld, sub: document.getElementById('qbSub').textContent };
});
check('P7-9', '商店内「听音找物」：目标词属于商店场景，任务条副标题提示“去<区域>找一找”',
  shopQuest.active && shopQuest.inWorld && /^去(营业厅|仓库|收银角)找一找$/.test(shopQuest.sub),
  JSON.stringify(shopQuest));
await page.evaluate(() => window.__fairy.handlers.closeQuest());
await wait(400);

// 商店寻路：出生点 → 3 个区域中心
const shopPaths = await page.evaluate(() => {
  const F = window.__fairy;
  const sp = F.world.layout.spawn;
  const pts = [['营业厅', -4, 2.4], ['仓库', -4, -3.8], ['收银角', 6.4, 1.0]];
  return pts.map(([n, x, z]) => ({ n, len: F.nav.findPath(sp.x, sp.z, x, z).length }));
});
check('P7-10', '商店寻路：出生点 → 营业厅 / 仓库 / 收银角 3 条路线全部可达',
  shopPaths.every((p) => p.len > 0), JSON.stringify(shopPaths));

const shopExitBtn = await leave();
const shopBack = await page.evaluate(() => ({ scene: window.__fairy.sceneId, x: +window.__fairy.avatar.position.x.toFixed(2), z: +window.__fairy.avatar.position.z.toFixed(2) }));
const shopDoor = portals.find((x) => x.scene === 'shop');
check('P7-11', '商店出门：按钮「出商店」→ 回到室外并恢复进门前位置',
  shopExitBtn === '出商店' && shopBack.scene === 'town' && Math.hypot(shopBack.x - shopEnter.before.x, shopBack.z - shopEnter.before.z) < 0.6,
  JSON.stringify({ shopExitBtn, shopBack, before: shopEnter.before, door: shopDoor }));

// ============================================================ 城堡
const castleEnter = await enter('castle');
const castleNear = castleEnter.near;
check('P7-12', '走到城堡门口：按钮显示「进城堡」，点击进入城堡场景',
  castleNear.active === 'castle_door' && castleNear.text === '进城堡' && castleNear.visible && (await page.evaluate(() => window.__fairy.sceneId)) === 'castle',
  JSON.stringify(castleNear));

const castleInfo = await page.evaluate(() => {
  const F = window.__fairy;
  const w = F.world;
  const words = [...new Set(w.items.map((i) => i.data.word))];
  const need = ['king', 'queen', 'prince', 'dragon', 'knight', 'sword', 'shield', 'throne', 'gold', 'gem', 'map'];
  return {
    scene: F.sceneId, rooms: w.layout.rooms.map((r) => r.name), items: w.items.length, words: words.length,
    newWords: need.filter((x) => words.includes(x)), missing: need.filter((x) => !words.includes(x)),
    exitBtn: document.getElementById('portalText').textContent,
    half: F.minimap && F.minimap.half, mapType: F.minimap && F.minimap.mapType,
  };
});
check('P7-13', '城堡内部：6 个房间（门厅/王座厅/宴会厅/守卫室/藏宝室/公主房）、65 件物品、11 个新词全部在场景内',
  castleInfo.scene === 'castle' && castleInfo.rooms.length === 6 && castleInfo.items === 65 && castleInfo.missing.length === 0,
  JSON.stringify({ rooms: castleInfo.rooms, items: castleInfo.items, words: castleInfo.words, missing: castleInfo.missing }));
check('P7-14', '城堡小地图切到室内布局（覆盖 ±18.4m），出门按钮显示「出城堡」',
  castleInfo.mapType === 'interior' && Math.abs(castleInfo.half - 18.4) < 0.01 && castleInfo.exitBtn === '出城堡',
  JSON.stringify({ half: castleInfo.half, exitBtn: castleInfo.exitBtn }));

const castleTap = await page.evaluate(() => {
  const F = window.__fairy;
  const t = F.world.items.find((i) => i.data.word === 'throne');
  F.activateItem(t, performance.now());
  return { x: t.baseX, z: t.baseZ };
});
await wait(900);
const castlePlayed = await page.evaluate(() => ({ key: window.__fairy.audio.lastPlayed && window.__fairy.audio.lastPlayed.key, word: document.getElementById('wcEn').textContent }));
check('P7-15', '城堡点读新词 throne：播放 words/throne.mp3 并显示单词卡',
  castlePlayed.key && castlePlayed.key.type === 'word' && castlePlayed.key.word === 'throne' && castlePlayed.word === 'throne',
  JSON.stringify(castlePlayed));

await page.evaluate(() => window.__fairy.handlers.toggleQuest());
await wait(1200);
const castleQuest = await page.evaluate(() => {
  const F = window.__fairy;
  const w = F.world;
  const target = F.quest && F.quest.targetItem;
  const inWorld = !!(target && w.items.includes(target));
  return { active: !!(F.quest && F.quest.active), target: target && target.data.word, inWorld, sub: document.getElementById('qbSub').textContent };
});
check('P7-16', '城堡内「听音找物」：目标词属于城堡场景，任务条副标题提示“去<房间>找一找”',
  castleQuest.active && castleQuest.inWorld && /^去(门厅|王座厅|宴会厅|守卫室|藏宝室|公主房)找一找$/.test(castleQuest.sub),
  JSON.stringify(castleQuest));
await page.evaluate(() => window.__fairy.handlers.closeQuest());
await wait(400);

const castlePaths = await page.evaluate(() => {
  const F = window.__fairy;
  const sp = F.world.layout.spawn;
  const pts = [['门厅', 0, 3.0], ['王座厅', 0, -5.0], ['宴会厅', -9.5, -1.2], ['守卫室', -9.5, 5.0], ['藏宝室', 9.0, -3.5], ['公主房', 8.5, 2.5]];
  return pts.map(([n, x, z]) => ({ n, len: F.nav.findPath(sp.x, sp.z, x, z).length }));
});
check('P7-17', '城堡寻路：出生点 → 6 个房间全部可达',
  castlePaths.every((p) => p.len > 0), JSON.stringify(castlePaths));

await page.screenshot({ path: path.join(OUT, 'castle-inside.png') });
const castleExitBtn = await leave();
const castleBack = await page.evaluate(() => ({ scene: window.__fairy.sceneId, x: +window.__fairy.avatar.position.x.toFixed(2), z: +window.__fairy.avatar.position.z.toFixed(2) }));
const castleDoor = portals.find((x) => x.scene === 'castle');
check('P7-18', '城堡出门：按钮「出城堡」→ 回到室外并恢复进门前位置',
  castleExitBtn === '出城堡' && castleBack.scene === 'town' && Math.hypot(castleBack.x - castleEnter.before.x, castleBack.z - castleEnter.before.z) < 0.6,
  JSON.stringify({ castleExitBtn, castleBack, before: castleEnter.before, door: castleDoor }));

// 再次进入商店：场景缓存复用（不重复构建）
const sizeBefore = await page.evaluate(() => window.__fairy.interiorWorlds.size);
await enter('shop');
const cacheInfo = await page.evaluate(() => ({ size: window.__fairy.interiorWorlds.size, scene: window.__fairy.sceneId, same: window.__fairy.interiorWorlds.get('shop') === window.__fairy.world }));
check('P7-19', '场景缓存复用：再次进入商店不重复构建场景（interiorWorlds 数量不变）',
  cacheInfo.scene === 'shop' && cacheInfo.same && cacheInfo.size === sizeBefore,
  JSON.stringify({ sizeBefore, ...cacheInfo }));
await leave();

// 音标：25 个新词都有音标
const ph = await page.evaluate(() => {
  const ui = window.__fairy.ui;
  const need = ['candy', 'chocolate', 'chips', 'lollipop', 'yogurt', 'crayon', 'sticker', 'cart', 'counter', 'money', 'coin', 'bag', 'tissue', 'box', 'cashier', 'king', 'queen', 'prince', 'dragon', 'knight', 'sword', 'shield', 'throne', 'gold', 'gem', 'map'];
  return { missing: need.filter((w) => !(ui.phonetics && ui.phonetics[w])) };
});
check('P7-20', '26 个新词全部有音标（candy … cashier … map）', ph.missing.length === 0, JSON.stringify(ph));


// ============================================================ 商店扩容 / 货架整齐 / 收银员 / 城堡扩容
await enter('shop');
await wait(1200);
const shelfCheck = await page.evaluate(() => {
  const F = window.__fairy;
  const L = F.interiorWorlds.get('shop').layout;
  const b = L.bounds;
  const shelves = L.items.filter((d) => d.word === 'shelf');
  const prodWords = ['candy', 'chocolate', 'chips', 'lollipop', 'milk', 'juice', 'yogurt', 'ice cream', 'apple', 'banana', 'orange', 'notebook', 'pencil', 'crayon', 'sticker', 'ball', 'blocks', 'doll', 'teddy bear', 'book', 'tissue', 'box', 'basket'];
  const prods = L.items.filter((d) => prodWords.includes(d.word));
  const levels = [0.48, 1.11, 1.74];
  const offLevel = prods.filter((d) => !(d.y > 0.4 && levels.some((lv) => Math.abs(d.y - lv) < 0.01)));
  const far = prods.filter((d) => !shelves.some((s) => {
    const dx = d.x - s.x, dz = d.z - s.z;
    const cs = Math.cos(s.ry), sn = Math.sin(s.ry);
    const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
    return Math.abs(lx) <= 0.8 && Math.abs(lz) <= 0.35;
  }));
  const groundProds = prods.filter((d) => d.y === 0).map((d) => d.word);
  return {
    w: b.maxX - b.minX, d: b.maxZ - b.minZ, area: (b.maxX - b.minX) * (b.maxZ - b.minZ),
    items: L.items.length, shelves: shelves.length, prods: prods.length,
    offLevel: offLevel.map((d) => d.word + '@' + d.y), far: far.map((d) => d.word), groundProds,
  };
});
check('P7-22', '商店扩容到 20×13m（260㎡）且商品全部整齐摆在货架层板上（无散落地面商品）',
  shelfCheck.w === 20 && shelfCheck.d === 13 && shelfCheck.area === 260 && shelfCheck.shelves === 10
    && shelfCheck.prods === 26 && shelfCheck.offLevel.length === 0 && shelfCheck.far.length === 0 && shelfCheck.groundProds.length === 0,
  JSON.stringify(shelfCheck));

// 收银员：NPC + 聊天气泡 + 单击读词 + 再点一次触发对话/问答
const cashierInfo = await page.evaluate(() => {
  const F = window.__fairy;
  const c = F.world.items.find((i) => i.data.word === 'cashier');
  if (!c) return { ok: false };
  F.activateItem(c, performance.now());
  return { ok: true, kind: c.data.kind, hasBubble: !!c.bubble, zh: c.data.zh, x: c.baseX, z: c.baseZ, ry: +c.data.ry.toFixed(2) };
});
await wait(500);
const cashierWord = await page.evaluate(() => ({ key: window.__fairy.audio.lastPlayed && window.__fairy.audio.lastPlayed.key, word: document.getElementById('wcEn').textContent }));
await page.evaluate(() => {
  const F = window.__fairy;
  const c = F.world.items.find((i) => i.data.word === 'cashier');
  F.activateItem(c, performance.now());
});
await wait(1400);
const cashierDlg = await page.evaluate(() => {
  const F = window.__fairy;
  const d = document.getElementById('dialogue');
  return {
    open: d.classList.contains('show'), quiz: d.classList.contains('quiz'),
    name: document.getElementById('dlgName').textContent, zh: document.getElementById('dlgNameZh').textContent,
    text: (document.getElementById('dlgEn').textContent || '').slice(0, 48),
    key: F.audio.lastPlayed && F.audio.lastPlayed.key,
    opts: document.querySelectorAll('#dlgOptions .dlg-opt').length,
  };
});
check('P7-23', '收银员 NPC：单击读词 cashier，再点一次弹出对话 / 问答（带聊天气泡，收银角柜台后）',
  cashierInfo.ok && cashierInfo.kind === 'npc' && cashierInfo.hasBubble && cashierInfo.zh === '收银员'
    && cashierWord.key && cashierWord.key.type === 'word' && cashierWord.key.word === 'cashier' && cashierWord.word === 'cashier'
    && cashierDlg.open && cashierDlg.name === 'cashier' && cashierDlg.zh === '收银员'
    && ((cashierDlg.quiz && cashierDlg.opts === 2) || (!cashierDlg.quiz && cashierDlg.text.length > 5)),
  JSON.stringify({ cashierInfo, cashierWord, cashierDlg }));
await page.click('#btnDlgClose');
await wait(900);
await leave();
await wait(600);

// 城堡扩容：28×18m（504㎡）、6 房间、密度更低
const castleScale = await page.evaluate(() => {
  const F = window.__fairy;
  const L = F.interiorWorlds.get('castle').layout;
  const b = L.bounds;
  const area = (b.maxX - b.minX) * (b.maxZ - b.minZ);
  return {
    w: b.maxX - b.minX, d: b.maxZ - b.minZ, area, items: L.items.length,
    rooms: L.rooms.map((r) => ({ name: r.name, area: (r.maxX - r.minX) * (r.maxZ - r.minZ), open: r.open })),
    density: +(L.items.length / area).toFixed(3),
  };
});
check('P7-24', '城堡扩容到 28×18m（504㎡）：6 个房间、65 件物品，密度降至 0.13 件/㎡（原 0.23）',
  castleScale.w === 28 && castleScale.d === 18 && castleScale.area === 504 && castleScale.items === 65
    && castleScale.rooms.length === 6 && castleScale.rooms.every((r) => r.area >= 70 && r.open >= 1.8)
    && castleScale.density <= 0.15,
  JSON.stringify(castleScale));

check('P7-21', '商店 / 城堡全流程无页面错误', errors.length === 0, errors.slice(0, 3).join(' | '));

await ctx.close();
await browser.close();
server.close();

const pass = results.filter((r) => r.ok).length;
console.log(`\n汇总：${pass}/${results.length} 通过`);
if (pass !== results.length) {
  console.log('失败项：', results.filter((r) => !r.ok).map((r) => r.id).join(', '));
  process.exitCode = 1;
}
