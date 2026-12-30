// 商店与城堡室内截图（docs/images/exp-shop-*.png / exp-castle-*.png）
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'images');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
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
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, serviceWorkers: 'block' });
const page = await ctx.newPage();
page.setDefaultNavigationTimeout(90000);
await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 60000 });
await page.waitForTimeout(900);
await page.click('#btnStart');
await page.waitForTimeout(500);
await page.click('#btnGo');
await page.waitForTimeout(2000);
if (await page.evaluate(() => !!(window.__fairy.tutorial && window.__fairy.tutorial.active))) { await page.click('#tutSkip'); await page.waitForTimeout(700); }
await page.waitForTimeout(1000);
if (await page.evaluate(() => !!(window.__fairy.quest && window.__fairy.quest.active))) { await page.evaluate(() => window.__fairy.handlers.closeQuest()); await page.waitForTimeout(400); }
await page.evaluate(() => { for (const id of ['hint', 'rotateTip', 'camHint']) { const el = document.getElementById(id); if (el) el.classList.add('hidden'); } });

const portals = await page.evaluate(() => window.__fairy.townWorld.portals.map((p) => ({ scene: p.scene, x: p.x, z: p.z })));
async function go(scene) {
  const p = portals.find((x) => x.scene === scene);
  await page.evaluate(([x, z]) => window.__fairy.avatar.setPosition(x, z), [p.x, p.z]);
  await page.waitForFunction(() => window.__fairy.activePortal && !document.getElementById('portalBtn').classList.contains('hidden'), null, { timeout: 25000 });
  await page.click('#portalBtn');
  await page.waitForFunction((s) => window.__fairy.sceneId === s && !window.__fairy.transitioning, scene, { timeout: 30000 });
  await page.waitForTimeout(1500);
}
async function snap(name, x, z, yaw = 0) {
  if (typeof x === 'number') {
    await page.evaluate(([px, pz, y]) => { const F = window.__fairy; F.avatar.setPosition(px, pz); F.setCamView(y, 0.66); }, [x, z, yaw]);
    await page.waitForTimeout(1100);
  }
  await page.screenshot({ path: path.join(OUT, name) });
  console.log('saved', name);
}
async function back() {
  await page.evaluate(() => { const F = window.__fairy; const pt = F.world.portals[0]; F.avatar.setPosition(pt.x, pt.z - 0.2); });
  await page.waitForFunction(() => window.__fairy.activePortal && !document.getElementById('portalBtn').classList.contains('hidden'), null, { timeout: 25000 });
  await page.click('#portalBtn');
  await page.waitForFunction(() => window.__fairy.sceneId === 'town' && !window.__fairy.transitioning, null, { timeout: 30000 });
  await page.waitForTimeout(800);
}

await go('shop');
await snap('exp-shop.png', 0, 2.2, 0);
await snap('exp-shop-checkout.png', 3.6, 0.6, 0.5);
await snap('exp-shop-storage.png', -2.2, -1.6, Math.PI);
await back();
await go('castle');
await snap('exp-castle.png', 0, 4.6, 0);
await snap('exp-castle-throne.png', 0, -3.4, 0);
await snap('exp-castle-treasure.png', 6.6, -3.2, 0.9);
await snap('exp-castle-banquet.png', -6.6, -3.0, -0.9);
await back();
await browser.close();
server.close();
