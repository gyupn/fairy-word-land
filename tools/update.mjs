// 版本更新回归（普通模式，非无痕）：验证部署新版本后，无需清缓存/开无痕也能自动拿到最新版本
// 场景 1：已访问过旧版本（SW 已接管）→ 再次打开网址 → 自动更新到新版本
// 场景 2：页面已打开（模拟手机切回旧标签页 / 恢复后台 PWA，不发起新导航）→ 回到前台触发更新检查 → 自动刷新到新版本
// 场景 3：新 SW 接管后旧缓存被清理，只保留最新版本缓存
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webmanifest': 'application/manifest+json',
};

// 可切换的“线上部署”：默认读磁盘真实构建产物；deploy() 用 overrides 模拟发布新版本
const overrides = new Map();
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/') p = '/index.html';
  if (overrides.has(p)) {
    const body = overrides.get(p);
    res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(body);
    return;
  }
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const realSw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const realHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const realVer = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).version;

// 模拟发布新版本：只改版本号 / 页面 meta / version.json，并把 SW 预缓存精简为 index.html（加快测试安装）
function deploy(version) {
  const html = realHtml.replace(/<meta name="app-version" content="[^"]*">/, `<meta name="app-version" content="${version}">`);
  const sw = realSw
    .replace(/const VERSION = '[^']*';/, `const VERSION = '${version}';`)
    .replace(/const PRECACHE = \[[\s\S]*?\];/, 'const PRECACHE = ["./index.html"];');
  overrides.set('/index.html', html);
  overrides.set('/', html);
  overrides.set('/sw.js', sw);
  overrides.set('/version.json', JSON.stringify({ version }));
}

const results = [];
const check = (id, name, ok, extra = '') => {
  results.push({ id, name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  [${id}] ${name}${extra ? '  -> ' + extra : ''}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'fwl-update-'));
const ctx = await chromium.launchPersistentContext(profile, {
  channel: 'msedge', headless: true, viewport: { width: 1000, height: 700 },
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
});
const page = ctx.pages()[0] || await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

const appVer = async () => {
  try { return await page.evaluate(() => (window.__fairy && window.__fairy.appVersion) || null); } catch (e) { return null; }
};
const waitAppVer = async (want, timeoutMs = 45000) => {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const v = await appVer();
    if (v === want) return true;
    await wait(300);
  }
  return false;
};
const cacheKeys = () => page.evaluate(() => caches.keys()).catch(() => []);
const swController = () => page.evaluate(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller)).catch(() => false);

// ============================================================ 步骤 1：首次访问旧版本，等 SW 安装并接管
await page.goto(BASE, { waitUntil: 'load' });
await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 25000 });
const v1 = await appVer();
let ready = false;
for (let i = 0; i < 180; i++) {
  await wait(500);
  const st = await page.evaluate(async () => {
    if (!navigator.serviceWorker.controller) return { ctrl: false, keys: [] };
    const keys = await caches.keys();
    let total = 0;
    for (const k of keys) total += (await (await caches.open(k)).keys()).length;
    return { ctrl: true, keys, total };
  });
  if (st.ctrl && st.total >= 560) { ready = true; break; }
}
check('U-1', '首次访问：页面加载当前版本，Service Worker 安装并接管（普通模式，非无痕）', !!v1 && v1 === realVer && ready, JSON.stringify({ v1, realVer, ready }));
await page.screenshot({ path: path.join(ROOT, 'tools', 'shots', '84-update-v1.png') });

// ============================================================ 步骤 2：部署新版本 → 再次打开网址（普通刷新/重新访问）
const V2 = 'test-v2';
deploy(V2);
await page.goto(BASE, { waitUntil: 'load' }).catch(() => {});
const gotV2 = await waitAppVer(V2);
// 新 SW 的安装/激活在后台进行，轮询等旧缓存清理完成
let keysV2 = [];
for (let i = 0; i < 50; i++) {
  keysV2 = await cacheKeys();
  if (keysV2.length === 1 && keysV2[0] === V2) break;
  await wait(300);
}
check('U-2', '部署新版本后再次打开网址：旧 SW 服务旧页 → 新 SW 接管自动刷新 → 显示新版本（无需无痕/清缓存）', gotV2, JSON.stringify({ want: V2, got: await appVer(), caches: keysV2 }));
check('U-3', '新版本接管后旧缓存被清理，只保留最新版本缓存', keysV2.length === 1 && keysV2[0] === V2, JSON.stringify(keysV2));

// ============================================================ 步骤 3：模拟手机切回旧标签页 / 恢复后台 PWA（不发起新导航）
const V3 = 'test-v3';
deploy(V3);
// 不调用 goto/reload：直接触发页面的更新检查（相当于回到前台时 visibilitychange 触发的逻辑）
await page.evaluate(() => window.__fairy && window.__fairy.checkForUpdate(true));
const gotV3 = await waitAppVer(V3);
let keysV3 = [];
for (let i = 0; i < 50; i++) {
  keysV3 = await cacheKeys();
  if (keysV3.length === 1 && keysV3[0] === V3) break;
  await wait(300);
}
check('U-4', '页面保持打开（不重新导航）时部署新版本：回到前台触发更新检查 → 自动刷新到新版本', gotV3, JSON.stringify({ want: V3, got: await appVer(), caches: keysV3 }));
check('U-5', '再次更新后缓存仍只保留最新版本', keysV3.length === 1 && keysV3[0] === V3, JSON.stringify(keysV3));

// ============================================================ 步骤 4：版本清单与页面版本一致
const meta = await page.evaluate(() => ({ meta: (document.querySelector('meta[name="app-version"]') || {}).content, ver: window.__fairy.appVersion }));
const vj = await page.evaluate(() => fetch('./version.json', { cache: 'no-store' }).then((r) => r.json()));
check('U-6', '页面 meta 版本、运行时版本与 version.json 一致', meta.meta === V3 && meta.ver === V3 && vj.version === V3, JSON.stringify({ meta: meta.meta, vj: vj.version }));
check('U-7', '整个更新过程无页面错误', errors.length === 0, errors.slice(0, 3).join(' | '));

console.log('\n==== 汇总 ====');
const pass = results.filter((r) => r.ok).length;
console.log(`${pass}/${results.length} 通过`);
const fails = results.filter((r) => !r.ok);
if (fails.length) console.log('失败项： ' + fails.map((f) => `[${f.id}] ${f.name}`).join(' | '));
await ctx.close();
server.close();
try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* ignore */ }
process.exit(fails.length ? 1 : 0);
