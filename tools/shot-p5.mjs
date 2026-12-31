// 扩展内容截图：5 个新场地 + 室内新户型（保存到 docs/images/exp-*.png）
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
const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.setDefaultNavigationTimeout(120000);
const wait = (ms) => page.waitForTimeout(ms);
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

// 室外 5 个新场地
const zones = [
  ['castle', 0, -33.5, 0, 0.6],
  ['orchard', 35.6, 1.6, 1.1, 0.62],
  ['zoo', 0, 35.2, Math.PI, 0.62],
  ['beach', -36.2, 0.6, Math.PI / 2, 0.62],
  ['toys', 11, 24.8, Math.PI, 0.62],
];
for (const [name, x, z, yaw, pitch] of zones) {
  await page.evaluate(([x, z, yaw, pitch]) => {
    const F = window.__fairy;
    F.avatar.setPosition(x, z);
    F.avatar.heading = yaw + Math.PI;
    F.avatar.targetHeading = yaw + Math.PI;
    F.setCamView(yaw, pitch);
    F.setCamZoom(1.15);
  }, [x, z, yaw, pitch]);
  await wait(2600);
  await page.screenshot({ path: path.join(OUT, `exp-${name}.png`) });
  console.log('shot', name);
}
// 展开小地图总览
await page.evaluate(() => { const F = window.__fairy; F.avatar.setPosition(0, 8.6); F.setCamView(0, 0.62); F.setCamZoom(1); F.setMinimapExpanded(true); });
await wait(1800);
await page.screenshot({ path: path.join(OUT, 'exp-minimap-overview.png') });
await page.evaluate(() => window.__fairy.setMinimapExpanded(false));

// 进屋
await page.evaluate(() => { const F = window.__fairy; const p = F.townWorld.portals[0]; F.avatar.setPosition(p.x, p.z + 1.2); });
await wait(500);
await page.evaluate(() => window.__fairy.switchScene(window.__fairy.townWorld.portals[0]));
await wait(1800);
const homes = [
  ['home-overview', 0.0, 0.2, 0, 1.08, 1.4],
  ['home-north', 0.0, -4.6, 0, 1.0, 1.3],
  ['home-living', -9.0, 3.0, 0.5, 1.0, 1.3],
  ['home-south', -1.6, 7.5, 3.14, 1.0, 1.35],
  ['home-east', 8.8, 3.4, -1.4, 1.0, 1.3],
  ['home-storage', 11.5, -4.6, 0, 1.0, 1.3],
];
for (const [name, x, z, yaw, pitch, zoom] of homes) {
  await page.evaluate(([x, z, yaw, pitch, zoom]) => {
    const F = window.__fairy;
    F.avatar.setPosition(x, z);
    F.setCamView(yaw, pitch);
    F.setCamZoom(zoom);
  }, [x, z, yaw, pitch, zoom]);
  await wait(2600);
  await page.screenshot({ path: path.join(OUT, `exp-${name}.png`) });
  console.log('shot', name);
}
await browser.close();
server.close();
