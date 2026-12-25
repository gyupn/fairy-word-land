// 从 src/layout.js 导出单词表与对话到 tools/data.json（供 gen_audio.py 生成音频使用）
// 用法：node tools/dump-data.mjs
import esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const tmpOut = path.join(__dirname, 'tmp', 'dump.cjs');
fs.mkdirSync(path.dirname(tmpOut), { recursive: true });
await esbuild.build({
  entryPoints: [path.join(__dirname, '_dump_entry.js')],
  bundle: true, platform: 'node', format: 'cjs', outfile: tmpOut, logLevel: 'error',
});
const { execFileSync } = await import('node:child_process');
const out = execFileSync(process.execPath, [tmpOut], { encoding: 'utf8' });
fs.writeFileSync(path.join(__dirname, 'data.json'), out);
fs.rmSync(path.join(__dirname, 'tmp'), { recursive: true, force: true });
const data = JSON.parse(out);
console.log(`[data] tools/data.json 已更新：${data.words.length} 个单词，${Object.values(data.dialogues).reduce((n, a) => n + a.length, 0)} 条对话`);
