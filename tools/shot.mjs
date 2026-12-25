// 本地静态服务器 + Playwright 实测截图脚本
// 用法：node tools/shot.mjs [场景...]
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
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp3': 'audio/mpeg',
};

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/') p = '/index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404); res.end('not found'); return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const URL_BASE = `http://127.0.0.1:${port}/`;

async function launch() {
  for (const channel of ['msedge', 'chrome']) {
    try {
      const b = await chromium.launch({ channel, headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
      return b;
    } catch (e) {
      console.log('launch fail', channel, String(e).slice(0, 120));
    }
  }
  throw new Error('no browser');
}

const scenario = process.argv[2] || 'desktop';
const browser = await launch();
const errors = [];
const logs = [];

async function newPage(w, h, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: opts.dpr || 1, hasTouch: !!opts.touch, isMobile: !!opts.mobile });
  await ctx.addInitScript(() => {
    window.__spoken = [];
    try {
      const s = window.speechSynthesis;
      if (s) {
        const orig = s.speak.bind(s);
        s.speak = (u) => {
          try { window.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate, pitch: u.pitch }); } catch (e) { /* ignore */ }
          try { return orig(u); } catch (e) { /* ignore */ }
        };
      }
    } catch (e) { /* ignore */ }
  });
  const page = await ctx.newPage();
  page.on('console', (m) => {
    const t = m.text();
    logs.push(`[${m.type()}] ${t}`);
    if (m.type() === 'error') errors.push(t);
  });
  page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
  return { ctx, page };
}

async function waitReady(page) {
  await page.goto(URL_BASE, { waitUntil: 'load' });
  try {
    await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 20000 });
  } catch (e) {
    console.log('--- logs on failure ---');
    console.log(logs.join('\n'));
    console.log('--- errors on failure ---');
    console.log(errors.join('\n'));
    await page.screenshot({ path: path.join(OUT, 'fail.png') });
    throw e;
  }
  await page.waitForTimeout(1200);
}

async function shot(page, name) {
  const f = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: f });
  console.log('shot ->', f);
}

if (scenario === 'desktop') {
  const { page } = await newPage(1366, 800, { dpr: 1 });
  await waitReady(page);
  await shot(page, '01-home-desktop');
  await page.click('#btnStart');
  await page.waitForTimeout(900);
  await shot(page, '02-creator-desktop');
  await page.click('#btnGo');
  await page.waitForTimeout(1800);
  await shot(page, '03-world-desktop');
  // 点击大树（屏幕坐标由内部计算）
  const pt = await page.evaluate(() => {
    const F = window.__fairy;
    const it = F.world.items.find((i) => i.data.word === 'tree' && i.baseX < 0 && i.baseZ < 0 && i.data.scale > 1.2);
    const v = it.center.clone().project(F.camera);
    return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight, id: it.data.id };
  });
  console.log('click tree at', pt);
  await page.mouse.click(pt.x, pt.y);
  await page.waitForTimeout(700);
  await shot(page, '04-word-tree');
  console.log('spoken:', JSON.stringify(await page.evaluate(() => window.__spoken)));
  // 走路测试：按住 W 2 秒
  await page.keyboard.down('w');
  await page.waitForTimeout(1600);
  await shot(page, '05-walking');
  await page.keyboard.up('w');
  await page.waitForTimeout(500);
  const pos = await page.evaluate(() => ({ x: window.__fairy.avatar.position.x, z: window.__fairy.avatar.position.z, learned: [...window.__fairy.learned] }));
  console.log('after walk', pos);
  // 打开单词本
  await page.click('#btnBook');
  await page.waitForTimeout(600);
  await shot(page, '06-collection');
  await page.click('#collection .close-btn');
  await page.waitForTimeout(400);
  // 设置
  await page.click('#btnSettings');
  await page.waitForTimeout(500);
  await shot(page, '07-settings');
  await page.click('#settings .close-btn');
  const fps = await page.evaluate(() => new Promise((res) => {
    let n = 0; const t0 = performance.now();
    function f() { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else res(n / 2); }
    requestAnimationFrame(f);
  }));
  console.log('approx fps (swiftshader):', fps);
}

if (scenario === 'mobile') {
  // 手机竖屏
  const { page } = await newPage(390, 844, { dpr: 2, touch: true, mobile: true });
  await waitReady(page);
  await shot(page, '11-home-mobile');
  await page.tap('#btnStart');
  await page.waitForTimeout(900);
  await shot(page, '12-creator-mobile');
  await page.tap('#btnGo');
  await page.waitForTimeout(2000);
  await shot(page, '13-world-mobile');
  // 跳过引导，进入听音找物任务
  await page.tap('#tutSkip');
  await page.waitForTimeout(1100);
  await shot(page, '13b-world-mobile-quest');
  const pt = await page.evaluate(() => {
    const F = window.__fairy;
    const w = innerWidth, h = innerHeight;
    let best = null;
    for (const it of F.world.items) {
      if (it.data.word === 'water') continue;
      const v = it.center.clone().project(F.camera);
      if (Math.abs(v.x) > 0.7 || Math.abs(v.y) > 0.6) continue;
      const sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h;
      if (sy < 150 || sy > h - 220) continue;
      const d = Math.hypot(sx - w / 2, sy - h * 0.45);
      if (!best || d < best.d) best = { x: sx, y: sy, d, word: it.data.word, id: it.data.id };
    }
    return best;
  });
  console.log('mobile target', pt);
  if (pt) {
    await page.touchscreen.tap(pt.x + 8, pt.y + 6);
    await page.waitForTimeout(900);
    const st = await page.evaluate(() => ({
      learned: [...window.__fairy.learned],
      last: window.__fairy.audio.lastPlayed,
      card: document.getElementById('wcEn').textContent,
      show: document.getElementById('wordCard').classList.contains('show'),
    }));
    console.log('mobile tap result', JSON.stringify(st));
    await shot(page, '14-world-mobile-word');
  }
  await shot(page, '15-world-mobile-hud');
  // 手机竖屏：双击可见人物触发对话
  const npcPt = await page.evaluate(() => {
    const F = window.__fairy;
    const w = innerWidth, h = innerHeight;
    let best = null;
    for (const it of F.world.items) {
      if (it.data.kind !== 'npc') continue;
      const v = it.center.clone().project(F.camera);
      if (Math.abs(v.x) > 0.75 || Math.abs(v.y) > 0.6) continue;
      const sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h;
      if (sy < 170 || sy > h - 300) continue;
      const d = Math.hypot(sx - w / 2, sy - h * 0.4);
      if (!best || d < best.d) best = { x: sx, y: sy, d, word: it.data.word };
    }
    return best;
  });
  console.log('mobile npc', npcPt);
  if (npcPt) {
    await page.touchscreen.tap(npcPt.x, npcPt.y);
    await page.waitForTimeout(150);
    await page.touchscreen.tap(npcPt.x, npcPt.y);
    await page.waitForTimeout(1100);
    const dlg = await page.evaluate(() => ({
      show: document.getElementById('dialogue').classList.contains('show'),
      name: document.getElementById('dlgName').textContent,
      en: document.getElementById('dlgEn').textContent,
      last: window.__fairy.audio.lastPlayed,
    }));
    console.log('mobile dialogue', JSON.stringify(dlg));
    await shot(page, '16-world-mobile-dialogue');
  }
}

if (scenario === 'landscape') {
  const { page } = await newPage(844, 390, { dpr: 2, touch: true, mobile: true });
  await waitReady(page);
  await shot(page, '21-home-landscape');
  await page.tap('#btnStart');
  await page.waitForTimeout(900);
  await shot(page, '22-creator-landscape');
  await page.tap('#btnGo');
  await page.waitForTimeout(2000);
  await shot(page, '23-world-landscape');
  await page.tap('#tutSkip');
  await page.waitForTimeout(1100);
  await shot(page, '23b-world-landscape-quest');
  await page.tap('#btnBook');
  await page.waitForTimeout(600);
  await shot(page, '24-collection-landscape');
  await page.tap('#collection .close-btn');
  await page.waitForTimeout(500);
  // 横屏：双击可见人物
  const npcPt = await page.evaluate(() => {
    const F = window.__fairy;
    const w = innerWidth, h = innerHeight;
    let best = null;
    for (const it of F.world.items) {
      if (it.data.kind !== 'npc') continue;
      const v = it.center.clone().project(F.camera);
      if (Math.abs(v.x) > 0.7 || Math.abs(v.y) > 0.55) continue;
      const sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h;
      if (sy < 110 || sy > h - 120) continue;
      const d = Math.hypot(sx - w / 2, sy - h * 0.42);
      if (!best || d < best.d) best = { x: sx, y: sy, d, word: it.data.word };
    }
    return best;
  });
  console.log('landscape npc', npcPt);
  if (npcPt) {
    await page.touchscreen.tap(npcPt.x, npcPt.y);
    await page.waitForTimeout(150);
    await page.touchscreen.tap(npcPt.x, npcPt.y);
    await page.waitForTimeout(1100);
    console.log('landscape dialogue', JSON.stringify(await page.evaluate(() => ({ show: document.getElementById('dialogue').classList.contains('show'), name: document.getElementById('dlgName').textContent, en: document.getElementById('dlgEn').textContent }))));
    await shot(page, '25-world-landscape-dialogue');
  }
}

if (scenario === 'tablet') {
  const { page } = await newPage(1180, 820, { dpr: 1, touch: true, mobile: true });
  await waitReady(page);
  await shot(page, '31-home-tablet');
  await page.tap('#btnStart');
  await page.waitForTimeout(900);
  await shot(page, '32-creator-tablet');
  await page.tap('#btnGo');
  await page.waitForTimeout(2200);
  await shot(page, '33-world-tablet');
  await page.tap('#tutSkip');
  await page.waitForTimeout(1100);
  await shot(page, '34-world-tablet-quest');
}

if (scenario === 'tour') {
  const { page } = await newPage(1280, 760, { dpr: 1 });
  await waitReady(page);
  await page.click('#btnStart');
  await page.waitForTimeout(600);
  await page.click('#btnGo');
  await page.waitForTimeout(1500);
  const spots = [
    ['41-tour-forest', 1.5, -6.5, Math.PI],
    ['42-tour-farm', 10.5, 0.5, Math.PI / 2],
    ['43-tour-pond', -6.5, 5.2, -Math.PI / 2],
    ['44-tour-picnic', 4.5, 10.2, 0],
    ['45-tour-toys', 9.5, 15.0, Math.PI / 2],
    ['46-tour-west', -14, -4.5, -Math.PI / 2],
    ['47-tour-town', -24.5, 28.2, Math.PI],
    ['48-tour-playground', 27.0, 34.2, Math.PI],
    ['49-tour-camp', -25.5, -19.2, Math.PI],
    ['50-tour-sports', 28.5, -16.3, Math.PI],
    ['51-tour-north', 0.0, -19.0, Math.PI],
  ];
  for (const [name, x, z, ry] of spots) {
    await page.evaluate(([x, z, ry]) => {
      const a = window.__fairy.avatar;
      a.setPosition(x, z);
      a.heading = ry; a.targetHeading = ry; a.root.rotation.y = ry;
    }, [x, z, ry]);
    await page.waitForTimeout(5200);
    await shot(page, name);
  }
  const info = await page.evaluate(() => {
    const r = window.__fairy.renderer.info;
    return { calls: r.render.calls, triangles: r.render.triangles, geometries: r.memory.geometries, textures: r.memory.textures };
  });
  console.log('renderer.info', info);
}

console.log('--- console errors ---');
console.log(errors.length ? errors.join('\n') : '(none)');
console.log('--- last logs ---');
console.log(logs.slice(-12).join('\n'));
await browser.close();
server.close();
