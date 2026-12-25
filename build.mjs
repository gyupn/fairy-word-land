// 打包脚本：把 src/main.js 与 three.js 打包成单个 assets/app.js（可直接双击 index.html 运行）
// 同时自动生成 PWA 的 Service Worker（sw.js），预缓存页面、样式、脚本与全部离线音频
import esbuild from 'esbuild';
import fs from 'node:fs';
import crypto from 'node:crypto';

const watch = process.argv.includes('--watch');

function genSW() {
  const audioManifest = JSON.parse(fs.readFileSync('assets/audio/manifest.json', 'utf8'));
  const audioFiles = new Set();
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
  const core = ['index.html', 'src/style.css', 'assets/app.js', 'manifest.webmanifest', 'assets/audio/manifest.json', ...icons];
  const precache = [...core, ...audioFiles].filter((f) => fs.existsSync(f)).map((f) => './' + f);
  const hash = crypto.createHash('sha1');
  for (const f of ['index.html', 'src/style.css', 'assets/app.js', 'assets/audio/manifest.json']) hash.update(fs.readFileSync(f));
  const ver = hash.digest('hex').slice(0, 10);
  const tpl = `/* 童话英语乐园 Service Worker（由 build.mjs 自动生成，请勿手动修改） */
const VERSION = '__VER__';
const PRECACHE = __PRECACHE__;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    // 分批预缓存，单个资源失败不影响其余
    for (let i = 0; i < PRECACHE.length; i += 16) {
      await Promise.allSettled(PRECACHE.slice(i, i + 16).map((u) => cache.add(u)));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok) {
        const copy = res.clone();
        cache.put(req, copy).catch(() => {});
      }
      return res;
    } catch (err) {
      if (req.mode === 'navigate') {
        const fb = await cache.match('./index.html');
        if (fb) return fb;
      }
      return new Response('', { status: 504, statusText: 'offline' });
    }
  })());
});
`;
  fs.writeFileSync('sw.js', tpl.replace('__VER__', 'fwl-' + ver).replace('__PRECACHE__', JSON.stringify(precache)));
  console.log(`[sw] sw.js 已生成：${precache.length} 个预缓存资源，版本 fwl-${ver}`);
}

const swPlugin = {
  name: 'gen-sw',
  setup(build) {
    build.onEnd((r) => { if (!r.errors.length) genSW(); });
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
