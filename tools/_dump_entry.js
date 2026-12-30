// 构建期数据导出：把 layout.js 中的单词与对话导出为 JSON，供音频生成脚本使用
import { ITEMS, DIALOGUES } from '../src/layout.js';
import { INTERIORS, INTERIOR_ITEMS } from '../src/interior/index.js';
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
// 按室内场景分组的独有词（供 SW 按场景预热音频）
const indoorByScene = {};
const seenIndoor = new Set();
for (const [id, l] of Object.entries(INTERIORS)) {
  // 每个室内场景只归属首次出现的独有词（home 先占；商店/城堡里复用的室内词不重复进组）
  const list = [...new Set(l.items.map((d) => d.word))].filter((w) => !outSet.has(w) && !seenIndoor.has(w));
  list.forEach((w) => seenIndoor.add(w));
  indoorByScene[id] = list;
}
process.stdout.write(JSON.stringify({ words, dialogues: DIALOGUES, quizzes: QUIZZES, interiorOnly, indoorByScene }));
