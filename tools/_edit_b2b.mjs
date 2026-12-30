import fs from 'node:fs';
const edit = (rel, pairs) => {
  const p = new URL(rel, import.meta.url);
  let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
  for (const [a, b] of pairs) {
    if (!s.includes(a)) { console.error('NOT FOUND in', rel, ':', a.slice(0, 70)); process.exit(1); }
    s = s.replace(a, b);
  }
  fs.writeFileSync(p, s);
  console.log('patched', rel);
};

edit('../tools/verify-zip.mjs', [
  [`console.log('state:', JSON.stringify(st), '| cache:', JSON.stringify(cache), '| tap:', JSON.stringify(tap), '| errors:', errs.length ? errs.slice(0, 3) : 'none');
console.log(cache.total >= EXPECT && tap.last === 'words/apple.mp3' && errs.length === 0 ? 'ZIP OK' : 'ZIP CHECK FAILED');`,
  `// 校验室内按需音频（LAZY）也已随 zip 打包（首访不预缓存，但进入室内后可直接播放）
const lazySample = ['assets/audio/words/oven.mp3', 'assets/audio/words-normal/dress.mp3', 'assets/audio/find/bunk-bed.mp3', 'assets/audio/words/shower-curtain.mp3'];
const lazyOk = lazySample.every((f) => fs.existsSync(path.join(dir, f)));
const lazyCount = JSON.parse(fs.readFileSync(path.join(dir, 'sw.js'), 'utf8').match(/const LAZY = (\\[.*?\\]);/s)[1]).length;
console.log('state:', JSON.stringify(st), '| cache:', JSON.stringify(cache), '| tap:', JSON.stringify(tap), '| lazy:', JSON.stringify({ lazyOk, lazyCount }), '| errors:', errs.length ? errs.slice(0, 3) : 'none');
console.log(cache.total >= EXPECT && cache.total <= EXPECT + 20 && lazyOk && lazyCount === 405 && tap.last === 'words/apple.mp3' && errs.length === 0 ? 'ZIP OK' : 'ZIP CHECK FAILED');`],
]);

edit('../tools/gen-expansion-doc.mjs', [
  ['| SW 首访预缓存 | 735 项 | **${preN} 项**（核心 + 室外音频；室内 ${lazyN} 条按需/空闲补齐） | 首访体积不增加 |',
   '| SW 首访预缓存 | 735 项 | **${preN} 项**（核心 + 室外音频；室内 ${lazyN} 条首次进屋时按需/后台补齐） | 未进屋不下载室内音频 |'],
  ['- 室内音频：首次请求时缓存优先、未命中走网络并写入缓存；进入室内时页面向 SW 发 `WARM_INDOOR` 立即后台补齐；首访 6 秒后 SW 也会空闲慢慢补齐。离线且未缓存时仍走“内置音频包 → 原生 TTS → Web Speech”三级回退。',
   '- 室内音频：首次请求时缓存优先、未命中走网络并写入缓存；**只在页面进入室内时**向 SW 发 `WARM_INDOOR` 后台补齐（首访未进屋不下载室内音频，首访体积保持约 9.5MB）。离线且未缓存时仍走“内置音频包 → 原生 TTS → Web Speech”三级回退。'],
]);
