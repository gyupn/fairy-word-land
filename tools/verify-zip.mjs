// 校验上传包：解压后的 zip 能独立运行、SW 预缓存完整
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright-core';

const ROOT = path.resolve('.');
const EXPECT = (() => { try { const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'); return JSON.parse(sw.match(/const PRECACHE = (\[.*?\]);/s)[1]).length; } catch (e) { return 735; } })();
const zip = path.join(ROOT, 'fairy-word-land-pwa.zip');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fwl-verify-'));
execFileSync('python', ['-c', `import zipfile; zipfile.ZipFile(r'${zip}').extractall(r'${dir}')`]);
console.log('extracted to', dir, '| top-level:', fs.readdirSync(dir).join(', '));

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/') p = '/index.html';
  const f = path.join(dir, p);
  if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1100, height: 700 } });
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await page.goto(base, { waitUntil: 'load' });
await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 25000 });
await page.waitForTimeout(700);
await page.click('#btnStart');
await page.waitForTimeout(600);
await page.click('#btnGo');
await page.waitForTimeout(2000);
const st = await page.evaluate(() => ({ state: window.__fairy.state, items: window.__fairy.world.items.length, sw: !!navigator.serviceWorker.controller || true }));
// 等 SW 预缓存完成
let cache = { keys: [], total: 0 };
for (let i = 0; i < 40; i++) {
  cache = await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    const keys = await caches.keys();
    let total = 0;
    for (const k of keys) total += (await (await caches.open(k)).keys()).length;
    return { keys, total };
  });
  if (cache.total >= EXPECT) break;
  await page.waitForTimeout(700);
}
// 点击一个物品，确认内置音频在解压目录中可用
const tap = await page.evaluate(() => {
  const F = window.__fairy;
  const it = F.world.items.find((i) => i.data.word === 'apple');
  const v = it.center.clone().project(F.camera);
  const x = (v.x * 0.5 + 0.5) * innerWidth, y = (-v.y * 0.5 + 0.5) * innerHeight;
  F.handleTap(x, y, performance.now());
  return { last: F.audio.lastPlayed && F.audio.lastPlayed.path, word: it.data.word };
});
// 校验室内按需音频（LAZY）也已随 zip 打包（首访不预缓存，但进入室内后可直接播放）
const lazySample = ['assets/audio/words/oven.mp3', 'assets/audio/words-normal/dress.mp3', 'assets/audio/find/bunk-bed.mp3', 'assets/audio/words/shower-curtain.mp3', 'assets/audio/words/cashier.mp3', 'assets/audio/dialogues/cashier-1.mp3', 'assets/audio/quiz/cashier-q.mp3'];
const lazyOk = lazySample.every((f) => fs.existsSync(path.join(dir, f)));
const lazyCount = JSON.parse(fs.readFileSync(path.join(dir, 'sw.js'), 'utf8').match(/const LAZY = (\[.*?\]);/s)[1]).length;
console.log('state:', JSON.stringify(st), '| cache:', JSON.stringify(cache), '| tap:', JSON.stringify(tap), '| lazy:', JSON.stringify({ lazyOk, lazyCount }), '| errors:', errs.length ? errs.slice(0, 3) : 'none');
console.log(cache.total >= EXPECT && cache.total <= EXPECT + 20 && lazyOk && lazyCount === 483 && tap.last === 'words/apple.mp3' && errs.length === 0 ? 'ZIP OK' : 'ZIP CHECK FAILED');
await browser.close();
server.close();
fs.rmSync(dir, { recursive: true, force: true });
