// 构建期数据导出：把 layout.js 中的单词与对话导出为 JSON，供音频生成脚本使用
import { ITEMS, DIALOGUES } from '../src/layout.js';
import { INTERIOR_ITEMS } from '../src/interior/home.js';
import { QUIZZES } from '../src/quizzes.js';

const words = [];
const seen = new Set();
for (const d of [...ITEMS, ...INTERIOR_ITEMS]) {
  if (!seen.has(d.word)) {
    seen.add(d.word);
    words.push({ word: d.word, zh: d.zh, cat: d.cat, tts: d.tts || d.word });
  }
}
const outSet = new Set(ITEMS.map((d) => d.word));
const interiorOnly = [...new Set(INTERIOR_ITEMS.map((d) => d.word))].filter((w) => !outSet.has(w));
process.stdout.write(JSON.stringify({ words, dialogues: DIALOGUES, quizzes: QUIZZES, interiorOnly }));
