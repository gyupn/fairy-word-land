// P6 专项（方案 A：可分享应用）：分享卡片 / 二维码 / og 元数据 / manifest 增强 / 微信与 iOS 引导 / 快捷方式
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

const results = [];
const check = (id, name, ok, extra = '') => {
  results.push({ id, name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  [${id}] ${name}${extra ? '  -> ' + extra : ''}`);
};
const pngSize = (f) => {
  const b = fs.readFileSync(f);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), kb: Math.round(b.length / 1024) };
};
const UA_ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';
const UA_WX = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.50(0x1800323a) NetType/WIFI Language/zh_CN';
const UA_IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

// ============================================================ 静态检查：manifest / og / 分享图 / SW
{
  const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const pre = JSON.parse(sw.match(/const PRECACHE = (\[.*?\]);/s)[1]);
  const shortcutsOk = Array.isArray(man.shortcuts) && man.shortcuts.length === 2
    && man.shortcuts.some((s) => s.url.includes('action=quest')) && man.shortcuts.some((s) => s.url.includes('action=review'));
  const shotsOk = Array.isArray(man.screenshots) && man.screenshots.length === 2
    && man.screenshots.every((s) => fs.existsSync(path.join(ROOT, s.src)));
  const ogOk = ['og:title', 'og:description', 'og:image', 'og:url', 'og:type'].every((k) => html.includes(`property="${k}"`))
    && html.includes('twitter:card');
  const cover = pngSize(path.join(ROOT, 'assets/share/og-cover.png'));
  const preShare = ['assets/share/og-cover.png', 'assets/share/screenshot-home.png', 'assets/share/screenshot-world.png']
    .every((f) => pre.includes('./' + f));
  check('P6-1', 'manifest 增强：id / display_override / 2 个 shortcuts（找一找、复习）/ 2 张 screenshots 且文件存在',
    man.id === './' && Array.isArray(man.display_override) && man.display_override.includes('standalone') && shortcutsOk && shotsOk,
    JSON.stringify({ id: man.id, shortcuts: (man.shortcuts || []).length, screenshots: (man.screenshots || []).length }));
  check('P6-2', 'og / twitter 分享元数据齐全，og-cover.png 为 1200×630', ogOk && cover.w === 1200 && cover.h === 630, JSON.stringify({ ogOk, cover }));
  check('P6-3', 'SW 首访预缓存包含 3 张分享图（离线也能生成卡片 / 安装界面展示截图）', preShare && pre.length === 761, JSON.stringify({ pre: pre.length }));
}

// ============================================================ 主流程：桌面端分享弹窗
const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 1, serviceWorkers: 'block' });
const page = await ctx.newPage();
page.setDefaultNavigationTimeout(120000);
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const wait = (ms) => page.waitForTimeout(ms);

await page.goto(BASE, { waitUntil: 'load' });
await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 60000 });
await wait(900);

// 首页分享按钮
const shareBtn = await page.evaluate(() => {
  const b = document.getElementById('btnShare');
  const r = b.getBoundingClientRect();
  return { text: b.textContent.trim(), visible: r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== 'hidden', w: Math.round(r.width), h: Math.round(r.height) };
});
check('P6-4', '首页有「分享给朋友」按钮（可见、触控高度 ≥ 44px）', shareBtn.visible && shareBtn.text.includes('分享') && shareBtn.h >= 44, JSON.stringify(shareBtn));

// 打开分享弹窗
await page.click('#btnShare');
await page.waitForFunction(() => !document.getElementById('shareSheet').classList.contains('hidden') && !!window.__fairy.shareCanvas, null, { timeout: 15000 });
await wait(400);

const shareInfo = await page.evaluate(() => {
  const F = window.__fairy;
  const c = F.shareCanvas;
  const ctx2 = c.getContext('2d');
  // 统计整体颜色多样性（非空白）与二维码区域黑白对比
  const all = ctx2.getImageData(0, 0, c.width, c.height).data;
  const colors = new Set();
  for (let i = 0; i < all.length; i += 4 * 997) colors.add(`${all[i] >> 4},${all[i + 1] >> 4},${all[i + 2] >> 4}`);
  const q = ctx2.getImageData(110, 1090, 230, 230).data;
  let dark = 0;
  let total = 0;
  for (let i = 0; i < q.length; i += 4) {
    total++;
    if (q[i] < 90 && q[i + 1] < 90 && q[i + 2] < 110) dark++;
  }
  const box = document.getElementById('sharePreview');
  return {
    w: c.width, h: c.height, colors: colors.size, qrDark: +(dark / total).toFixed(3),
    previewHasCanvas: !!box.querySelector('canvas'),
    link: document.getElementById('shareLink').textContent,
    url: F.shareUrl,
    installText: document.getElementById('shareInstallText').textContent,
    installBtnHidden: document.getElementById('btnShareInstall').classList.contains('hidden'),
  };
});
check('P6-5', '分享弹窗：展示 1080×1440 卡片图，内容非空白（颜色丰富）', shareInfo.w === 1080 && shareInfo.h === 1440 && shareInfo.colors >= 12 && shareInfo.previewHasCanvas, JSON.stringify({ w: shareInfo.w, h: shareInfo.h, colors: shareInfo.colors }));
check('P6-6', '卡片二维码区域已绘制（黑白模块占比 25%–65%）', shareInfo.qrDark >= 0.25 && shareInfo.qrDark <= 0.65, JSON.stringify({ qrDark: shareInfo.qrDark }));
check('P6-7', '弹窗显示分享链接与桌面端安装提示（无安装弹窗时提示浏览器菜单安装）',
  shareInfo.link === shareInfo.url && shareInfo.link.startsWith('http') && shareInfo.installText.includes('浏览器菜单') && shareInfo.installBtnHidden,
  JSON.stringify({ link: shareInfo.link, installText: shareInfo.installText }));

// 复制链接（stub clipboard）
await page.evaluate(() => {
  window.__copied = null;
  try {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__copied = t; } }, configurable: true });
  } catch (e) { /* ignore */ }
});
await page.click('#btnShareCopy');
await wait(400);
const copyRes = await page.evaluate(() => ({ copied: window.__copied, toast: document.getElementById('toast').textContent }));
check('P6-8', '点「复制链接」：写入剪贴板并提示已复制', copyRes.copied === shareInfo.url && copyRes.toast.includes('链接已复制'), JSON.stringify(copyRes));

// 保存分享图片（下载）
const dlPromise = page.waitForEvent('download', { timeout: 10000 }).catch(() => null);
await page.click('#btnShareSave');
const dl = await dlPromise;
const dlInfo = dl ? { name: dl.suggestedFilename(), ok: /分享卡片.*\.png$/.test(dl.suggestedFilename()) } : null;
check('P6-9', '点「保存分享图片」：下载 PNG 文件「童话英语乐园-分享卡片.png」', !!dl && dlInfo.ok, JSON.stringify(dlInfo));

// 桌面端：点「分享给朋友」直接复制链接（不弹系统分享面板）
await page.evaluate(() => { window.__copied = null; });
await page.click('#btnShareSend');
await wait(600);
const deskShare = await page.evaluate(() => ({ copied: window.__copied, toast: document.getElementById('toast').textContent }));
check('P6-10', '桌面端点「分享给朋友」：直接复制链接并提示（不调用系统分享）', deskShare.copied === shareInfo.url && deskShare.toast.includes('链接已复制'), JSON.stringify(deskShare));

// 关闭弹窗
await page.click('#shareSheet [data-close="shareSheet"]');
await wait(400);
const closed = await page.evaluate(() => document.getElementById('shareSheet').classList.contains('hidden'));
check('P6-11', '关闭分享弹窗后回到首页', closed);

// ============================================================ 微信内置浏览器引导
{
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: UA_WX, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const p = await c.newPage();
  p.setDefaultNavigationTimeout(90000);
  await p.goto(BASE, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 60000 });
  await p.waitForTimeout(1500);
  const s1 = await p.evaluate(() => ({
    wxTip: !document.getElementById('wxTip').classList.contains('hidden'),
    wxText: document.getElementById('wxTip').textContent,
    ios: !document.getElementById('iosInstall').classList.contains('hidden'),
    installTip: !document.getElementById('installTip').classList.contains('hidden'),
  }));
  check('P6-12', '微信内打开：顶部显示「右上角 ⋯ → 在浏览器打开」提示，不弹 iOS 安装引导',
    s1.wxTip && s1.wxText.includes('在浏览器打开') && !s1.ios && !s1.installTip, JSON.stringify(s1));
  await p.click('#wxTipClose');
  await p.waitForTimeout(300);
  const s2 = await p.evaluate(() => ({ hidden: document.getElementById('wxTip').classList.contains('hidden'), seen: sessionStorage.getItem('fwl-wx-tip') }));
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 60000 });
  await p.waitForTimeout(1300);
  const s3 = await p.evaluate(() => !document.getElementById('wxTip').classList.contains('hidden'));
  check('P6-13', '微信提示可关闭，同一会话内不再重复弹出', s2.hidden && s2.seen === '1' && s3 === false, JSON.stringify({ s2, afterReload: s3 }));

  // 移动端系统分享：stub navigator.share / canShare，验证优先分享图片文件（PNG）
  await p.evaluate(() => {
    window.__shared = null;
    try { Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true }); } catch (e) { /* ignore */ }
    try {
      Object.defineProperty(navigator, 'share', {
        value: async (d) => { window.__shared = { files: d.files ? d.files.length : 0, type: d.files && d.files[0] ? d.files[0].type : '', name: d.files && d.files[0] ? d.files[0].name : '' }; },
        configurable: true,
      });
    } catch (e) { /* ignore */ }
  });
  await p.click('#btnShare');
  await p.waitForFunction(() => !!window.__fairy.shareCanvas && !document.getElementById('shareSheet').classList.contains('hidden'), null, { timeout: 20000 });
  await p.waitForTimeout(400);
  await p.click('#btnShareSend');
  await p.waitForTimeout(1300);
  const mob = await p.evaluate(() => ({ shared: window.__shared, toast: document.getElementById('toast').textContent }));
  check('P6-10b', '移动端点「分享给朋友」：优先调用系统分享图片文件（PNG）并提示已分享',
    !!mob.shared && mob.shared.files === 1 && mob.shared.type === 'image/png' && mob.toast.includes('已分享'), JSON.stringify(mob));
  await c.close();
}

// ============================================================ iOS Safari 安装引导
{
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: UA_IOS, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const p = await c.newPage();
  p.setDefaultNavigationTimeout(90000);
  await p.goto(BASE, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 60000 });
  await p.waitForTimeout(1900);
  const s1 = await p.evaluate(() => ({
    ios: !document.getElementById('iosInstall').classList.contains('hidden'),
    text: document.getElementById('iosInstall').textContent,
    installTip: !document.getElementById('installTip').classList.contains('hidden'),
    wx: !document.getElementById('wxTip').classList.contains('hidden'),
  }));
  check('P6-14', 'iOS Safari 首次打开：显示「添加到主屏幕」三步引导（不再使用旧提示条）',
    s1.ios && s1.text.includes('添加到主屏幕') && s1.text.includes('分享') && !s1.installTip && !s1.wx, JSON.stringify({ ios: s1.ios, installTip: s1.installTip }));
  await p.click('#iosInstallClose');
  await p.waitForTimeout(300);
  const s2 = await p.evaluate(() => ({ hidden: document.getElementById('iosInstall').classList.contains('hidden'), seen: localStorage.getItem('fairy-word-land-ios-hint') }));
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 60000 });
  await p.waitForTimeout(1800);
  const s3 = await p.evaluate(() => !document.getElementById('iosInstall').classList.contains('hidden'));
  check('P6-15', 'iOS 引导点「知道了」后记住，不再重复弹出', s2.hidden && s2.seen === '1' && s3 === false, JSON.stringify({ s2, afterReload: s3 }));
  await c.close();
}

// ============================================================ PWA 快捷方式：?action=review / ?action=quest
{
  const c = await browser.newContext({ viewport: { width: 1280, height: 760 }, userAgent: UA_ANDROID, serviceWorkers: 'block' });
  const p = await c.newPage();
  p.setDefaultNavigationTimeout(90000);
  p.setDefaultNavigationTimeout(120000);
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(BASE, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 60000 });
  await p.evaluate(() => {
    localStorage.setItem('fairy-word-land-v1', JSON.stringify({ avatar: { hat: 'cap' }, learned: [], tutorialDone: true }));
  });
  await p.goto(BASE + '?action=review', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__fairy && window.__fairy.state === 'world', null, { timeout: 60000 });
  await p.waitForTimeout(1600);
  const r = await p.evaluate(() => ({ state: window.__fairy.state, review: !!(window.__fairy.review && window.__fairy.review.active), launch: window.__fairy.launchAction }));
  check('P6-16', 'PWA 快捷方式 ?action=review：有存档时直接进入世界并开始听音选图复习', r.state === 'world' && r.review === true && r.launch === 'review', JSON.stringify(r));

  await p.goto(BASE + '?action=quest', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__fairy && window.__fairy.state === 'world', null, { timeout: 60000 });
  await p.waitForTimeout(1600);
  const q = await p.evaluate(() => ({ state: window.__fairy.state, quest: !!(window.__fairy.quest && window.__fairy.quest.active), launch: window.__fairy.launchAction }));
  check('P6-17', 'PWA 快捷方式 ?action=quest：有存档时直接进入世界并开始听音找物', q.state === 'world' && q.quest === true && q.launch === 'quest', JSON.stringify(q));
  check('P6-18', '快捷方式直达页面无脚本错误', errs.length === 0, errs.slice(0, 2).join(' | '));
  await c.close();
}

await ctx.close();
check('P6-19', '主流程无页面错误', errors.length === 0, errors.slice(0, 3).join(' | '));

await browser.close();
server.close();

const pass = results.filter((r) => r.ok).length;
console.log(`\n汇总：${pass}/${results.length} 通过`);
if (pass !== results.length) {
  console.log('失败项：', results.filter((r) => !r.ok).map((r) => r.id).join(', '));
  process.exitCode = 1;
}
