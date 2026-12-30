// 生成分享用的静态图：og 封面（1200×630）+ 手机截图（1080×1920，用于 manifest screenshots 与分享卡片插图）
// 用法：node tools/gen-share.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'share');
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

async function enterWorld(page) {
  await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 30000 });
  await page.waitForTimeout(900);
  await page.click('#btnStart');
  await page.waitForTimeout(500);
  await page.click('#btnGo');
  await page.waitForTimeout(2000);
  const tut = await page.evaluate(() => !!(window.__fairy.tutorial && window.__fairy.tutorial.active));
  if (tut) { await page.click('#tutSkip'); await page.waitForTimeout(700); }
  await page.waitForTimeout(1400);
  const q = await page.evaluate(() => !!(window.__fairy.quest && window.__fairy.quest.active));
  if (q) { await page.evaluate(() => window.__fairy.handlers.closeQuest()); await page.waitForTimeout(500); }
  await page.waitForTimeout(700);
}

// ------------------------------------------------------------ 1) 手机竖屏：首页 + 世界（1080×1920）
{
  const ctx = await browser.newContext({
    viewport: { width: 540, height: 960 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
  });
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(120000);
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 30000 });
  await page.waitForTimeout(1100);
  await page.screenshot({ path: path.join(OUT, 'screenshot-home.png') });
  console.log('screenshot-home.png saved');

  await page.click('#btnStart');
  await page.waitForTimeout(500);
  await page.click('#btnGo');
  await page.waitForTimeout(2000);
  const tut = await page.evaluate(() => !!(window.__fairy.tutorial && window.__fairy.tutorial.active));
  if (tut) { await page.click('#tutSkip'); await page.waitForTimeout(700); }
  await page.waitForTimeout(1200);
  const q = await page.evaluate(() => !!(window.__fairy.quest && window.__fairy.quest.active));
  if (q) { await page.evaluate(() => window.__fairy.handlers.closeQuest()); await page.waitForTimeout(500); }
  await page.evaluate(() => {
    for (const id of ['rotateTip', 'hint', 'camHint']) {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    }
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, 'screenshot-world.png') });
  console.log('screenshot-world.png saved');
  await ctx.close();
}

// ------------------------------------------------------------ 2) og 封面（1200×630，隐藏 HUD）
{
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(120000);
  await page.goto(BASE, { waitUntil: 'load' });
  await enterWorld(page);
  await page.evaluate(() => {
    for (const id of ['hud', 'rotateTip', 'hint', 'camHint', 'tutorial']) {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    }
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, 'og-cover.png') });
  console.log('og-cover.png saved');
  await ctx.close();
}

await browser.close();
server.close();

// 打印尺寸
const size = (f) => {
  const b = fs.readFileSync(path.join(OUT, f));
  return { file: f, w: b.readUInt32BE(16), h: b.readUInt32BE(20), kb: Math.round(b.length / 1024) };
};
console.log(JSON.stringify([size('og-cover.png'), size('screenshot-home.png'), size('screenshot-world.png')]));
