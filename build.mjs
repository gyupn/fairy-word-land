// 打包脚本：把 src/main.js 与 three.js 打包成单个 assets/app.js
// 同时生成带内容指纹的资源文件（assets/app.<hash>.js、src/style.<hash>.css）、改写 index.html 引用、
// 生成 version.json 与 PWA 的 Service Worker（sw.js，导航网络优先 + 静态资源缓存优先 + 更新通知）
import esbuild from 'esbuild';
import fs from 'node:fs';
import crypto from 'node:crypto';

const watch = process.argv.includes('--watch');
const short = (buf) => crypto.createHash('sha1').update(buf).digest('hex').slice(0, 10);
// 统一按 LF 读取文本：保证 Windows / Linux（Cloudflare 构建）算出的指纹与版本号完全一致
const readLF = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

function cleanOld(dir, re, keep) {
  for (const f of fs.readdirSync(dir)) {
    if (re.test(f) && f !== keep) {
      try { fs.unlinkSync(dir + '/' + f); } catch (e) { /* ignore */ }
    }
  }
}

/**
 * 1) 给 app.js / style.css 生成内容指纹文件名（内容变则 URL 变，可安全长期缓存）
 * 2) 改写 index.html 里的引用，并写入 <meta name="app-version">（供页面自检与版本比对）
 * 3) 生成 version.json（页面以 no-store 拉取，用于发现线上版本已更新）
 */
function buildArtifacts() {
  const appJs = fs.readFileSync('assets/app.js');
  const appName = `app.${short(appJs)}.js`;
  fs.writeFileSync(`assets/${appName}`, appJs);
  cleanOld('assets', /^app\.[0-9a-f]{10}\.js$/, appName);

  const css = Buffer.from(readLF('src/style.css'), 'utf8');
  const cssName = `style.${short(css)}.css`;
  fs.writeFileSync(`src/${cssName}`, css);
  cleanOld('src', /^style\.[0-9a-f]{10}\.css$/, cssName);

  const manifest = fs.readFileSync('assets/audio/manifest.json');
  let html = readLF('index.html');
  html = html.replace(/\.\/src\/style(?:\.[0-9a-f]{10})?\.css/g, `./src/${cssName}`);
  html = html.replace(/\.\/assets\/app(?:\.[0-9a-f]{10})?\.js/g, `./assets/${appName}`);
  html = html.replace(/<meta name="app-version"[^>]*>/, '<meta name="app-version" content="__VER__">');
  // 版本号 = 页面骨架 + 脚本 + 样式 + 音频清单的内容哈希：任一变化 → 新版本 → 新 sw.js → 触发客户端更新
  const buildId = short(Buffer.concat([Buffer.from(html), appJs, css, manifest]));
  const version = 'fwl-' + buildId;
  html = html.replace('__VER__', version);
  if (fs.readFileSync('index.html', 'utf8') !== html) fs.writeFileSync('index.html', html); // 以 LF 写回，跨平台一致
  fs.writeFileSync('version.json', JSON.stringify({ version, app: `assets/${appName}`, style: `src/${cssName}` }) + '\n');
  return { version, appName, cssName };
}

function genSW(version, appName, cssName) {
  const audioManifest = JSON.parse(fs.readFileSync('assets/audio/manifest.json', 'utf8'));
  const indoor = new Set(audioManifest.indoorWords || []);
  const audioFiles = new Set();
  // 室内独有词的单词 / 正常语速 / 题目音频：不随首访预缓存；按场景分组，进入对应室内时只补该场景
  const byScene = audioManifest.indoorByScene && Object.keys(audioManifest.indoorByScene).length
    ? audioManifest.indoorByScene
    : { home: audioManifest.indoorWords || [] };
  const lazyBySceneFiles = {};
  for (const [sid, list] of Object.entries(byScene)) {
    const set = new Set();
    for (const w of list || []) {
      for (const k of ['words', 'wordsNormal', 'find']) {
        const f = audioManifest[k] && audioManifest[k][w];
        if (f && f.endsWith('.mp3')) set.add('assets/audio/' + f);
      }
    }
    lazyBySceneFiles[sid] = [...set];
  }
  const grouped = new Set(Object.values(lazyBySceneFiles).flat());
  const restLazy = [];
  for (const w of indoor) {
    for (const k of ['words', 'wordsNormal', 'find']) {
      const f = audioManifest[k] && audioManifest[k][w];
      if (f && f.endsWith('.mp3') && !grouped.has('assets/audio/' + f)) restLazy.push('assets/audio/' + f);
    }
  }
  if (restLazy.length) lazyBySceneFiles.other = [...new Set(restLazy)];
  const lazyFiles = new Set(Object.values(lazyBySceneFiles).flat());
  // 递归收集清单里所有 .mp3 路径（单词/正常语速/题目/对话/字母/问答）
  const walk = (v) => {
    if (typeof v === 'string') { if (v.endsWith('.mp3')) audioFiles.add('assets/audio/' + v); }
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(audioManifest);
  const icons = [
    'assets/icons/icon-192.png', 'assets/icons/icon-512.png',
    'assets/icons/icon-maskable-512.png', 'assets/icons/apple-touch-icon.png',
  ];
  const shareImgs = ['assets/share/og-cover.png', 'assets/share/screenshot-home.png', 'assets/share/screenshot-world.png'];
  const core = ['index.html', `src/${cssName}`, `assets/${appName}`, 'manifest.webmanifest', 'assets/audio/manifest.json', ...icons, ...shareImgs];
  const precache = [...core, ...[...audioFiles].filter((f) => !lazyFiles.has(f))].filter((f) => fs.existsSync(f)).map((f) => './' + f);
  const lazy = [...lazyFiles].filter((f) => fs.existsSync(f)).map((f) => './' + f);
  const lazyByScene = {};
  for (const [sid, list] of Object.entries(lazyBySceneFiles)) {
    lazyByScene[sid] = list.filter((f) => fs.existsSync(f)).map((f) => './' + f);
  }
  const tpl = `/* 童话英语乐园 Service Worker（由 build.mjs 自动生成，请勿手动修改） */
const VERSION = '__VER__';
const PRECACHE = __PRECACHE__;
const LAZY = __LAZY__;
const LAZY_BY_SCENE = __LAZY_BY_SCENE__;
const warming = {};

// 后台补齐：页面进入某室内场景时收到 WARM_INDOOR（带 scene）才触发，只补该场景的室内音频（首访未进屋不下载）
async function warmLazy(scene) {
  if (!scene) {
    for (const k of Object.keys(LAZY_BY_SCENE)) await warmLazy(k);
    return;
  }
  const list = LAZY_BY_SCENE[scene] || [];
  if (warming[scene] || !list.length) return;
  warming[scene] = true;
  try {
    const cache = await caches.open(VERSION);
    for (let i = 0; i < list.length; i += 8) {
      const chunk = list.slice(i, i + 8);
      await Promise.allSettled(chunk.map(async (u) => {
        const req = new Request(u, { cache: 'reload' });
        if (await cache.match(req)) return;
        const res = await fetch(req);
        if (res && res.ok) await cache.put(req, res);
      }));
    }
  } catch (e) { /* ignore */ } finally { warming[scene] = false; }
}

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'WARM_INDOOR') warmLazy(event.data.scene);
});

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    // 分批预缓存首访资源（cache: 'reload' 绕过 HTTP 缓存，保证拿到本次部署的最新文件）；单个资源失败不影响其余
    for (let i = 0; i < PRECACHE.length; i += 16) {
      await Promise.allSettled(PRECACHE.slice(i, i + 16).map((u) => cache.add(new Request(u, { cache: 'reload' }))));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)));
    await self.clients.claim();
    // 通知已打开的页面：新版本已接管（页面收到后自行刷新到最新版本）
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) {
      try { c.postMessage({ type: 'SW_UPDATED', version: VERSION }); } catch (e) { /* ignore */ }
    }
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 版本清单：永远走网络，不缓存
  if (url.pathname === '/version.json') {
    event.respondWith(
      fetch(req, { cache: 'no-store' }).catch(() => new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } }))
    );
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(VERSION);

    // 页面导航（/、/index.html 等）：网络优先——每次打开都取最新 HTML，断网时才回退缓存
    if (req.mode === 'navigate' || url.pathname === '/' || url.pathname === '/index.html') {
      try {
        const res = await fetch(req, { cache: 'no-store' });
        if (res && res.ok) {
          const copy = res.clone();
          cache.put('./index.html', copy).catch(() => {});
        }
        return res;
      } catch (err) {
        const fb = await cache.match('./index.html');
        if (fb) return fb;
        return new Response('', { status: 504, statusText: 'offline' });
      }
    }

    // 带内容指纹的静态资源（app.<hash>.js / style.<hash>.css）与音频：缓存优先（URL 变即内容变，可安全长期缓存）；
    // 未缓存的室内音频首次请求时走网络并顺手写入缓存（离线时回退系统语音）
    const hit = await cache.match(req);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok) {
        const copy = res.clone();
        cache.put(req, copy).catch(() => {});
      }
      return res;
    } catch (err) {
      return new Response('', { status: 504, statusText: 'offline' });
    }
  })());
});
`;
  fs.writeFileSync('sw.js', tpl.replace('__VER__', version).replace('__PRECACHE__', JSON.stringify(precache)).replace('__LAZY__', JSON.stringify(lazy)).replace('__LAZY_BY_SCENE__', JSON.stringify(lazyByScene)));
  console.log(`[sw] sw.js 已生成：首访预缓存 ${precache.length} 个，室内按需 ${lazy.length} 个，版本 ${version}`);
}

const swPlugin = {
  name: 'gen-sw',
  setup(build) {
    build.onEnd((r) => {
      if (r.errors.length) return;
      const a = buildArtifacts();
      genSW(a.version, a.appName, a.cssName);
    });
  },
};

const opts = {
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'iife',
  target: ['es2019'],
  minify: !watch,
  legalComments: 'none',
  outfile: 'assets/app.js',
  logLevel: 'info',
  plugins: [swPlugin],
};

if (watch) {
  const ctx = await esbuild.context(opts);
  await ctx.watch();
  console.log('[build] watching...');
} else {
  await esbuild.build(opts);
  console.log('[build] done -> assets/app.js');
}
