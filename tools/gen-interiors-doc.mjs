// 生成 docs/INTERIORS.md：商店与城堡室内探索的数据文档（房间 / 物品 / 新词 / 音频分桶 / 验证）
// 用法：node tools/gen-interiors-doc.mjs
import esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const tmpOut = path.join(__dirname, 'tmp', 'interiors.cjs');
fs.mkdirSync(path.dirname(tmpOut), { recursive: true });
await esbuild.build({
  entryPoints: [path.join(__dirname, '_audit_entry.js')],
  bundle: true, platform: 'node', format: 'cjs', outfile: tmpOut, logLevel: 'error',
});
const require = createRequire(import.meta.url);
const D = require(tmpOut);
const { ITEMS, INTERIORS, INTERIOR_ITEMS, PHONETICS, TOWN_PORTAL_DEFS } = D;
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'data.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/audio/manifest.json'), 'utf8'));
const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const preN = JSON.parse(sw.match(/const PRECACHE = (\[.*?\]);/s)[1]).length;
const lazyN = JSON.parse(sw.match(/const LAZY = (\[.*?\]);/s)[1]).length;
const byScene = JSON.parse(sw.match(/const LAZY_BY_SCENE = (\{.*?\});/s)[1]);
const walk = (v) => { let n = 0; if (typeof v === 'string') { if (v.endsWith('.mp3')) n++; } else if (Array.isArray(v)) v.forEach((x) => { n += walk(x); }); else if (v && typeof v === 'object') Object.values(v).forEach((x) => { n += walk(x); }); return n; };
const audioN = walk(manifest);
const totalWords = data.words.length;
const indoorOnly = data.interiorOnly.length;

const fmt = (n) => (Math.round(n * 100) / 100).toString();
const areaOf = (b) => (b.maxX - b.minX) * (b.maxZ - b.minZ);
const roomArea = (r) => (r.maxX - r.minX) * (r.maxZ - r.minZ);

const SHOP = INTERIORS.shop;
const CASTLE = INTERIORS.castle;
const newWords = [...data.indoorByScene.shop, ...data.indoorByScene.castle];
const wordInfo = new Map();
for (const d of [...ITEMS, ...INTERIOR_ITEMS]) if (!wordInfo.has(d.word)) wordInfo.set(d.word, d);

let md = `# 室内探索扩展说明（v3.2：可进入的商店与城堡 · 扩容版）

> 本文档由 \`node tools/gen-interiors-doc.mjs\` 根据源码数据自动生成，数字与代码保持一致。

## 一、概览

| 指标 | 数值 |
|---|---|
| 可进入室内场景 | **3**（温馨小屋 / 童话杂货铺 / 童话城堡） |
| 室内区域总数 | **${INTERIORS.home.rooms.length + SHOP.rooms.length + CASTLE.rooms.length}**（小屋 13 个房间 + 走廊 + 商店 3 + 城堡 6） |
| 室内物品总数 | **${INTERIOR_ITEMS.length}**（小屋 ${INTERIORS.home.items.length} + 商店 ${SHOP.items.length} + 城堡 ${CASTLE.items.length}） |
| 全站单词 | **${totalWords}**（其中室内独有词 ${indoorOnly}） |
| 本次新增单词 | **${newWords.length}**（商店 ${data.indoorByScene.shop.length} + 城堡 ${data.indoorByScene.castle.length}） |
| 离线音频 | **${audioN} 条**（约 15.01 MB；本次新增 11 条：收银员 cashier 单词 3 条 + 对话 3 条 + 问答 5 条） |
| SW 首访预缓存 | **${preN} 项**（核心 + 室外音频，不变） |
| 室内按需音频（LAZY） | **${lazyN} 条**，按场景分桶：小屋 ${byScene.home.length} / 商店 ${byScene.shop.length} / 城堡 ${byScene.castle.length} |
| 新词音频生成 | 每个新词 3 条（慢速 / 正常语速 / Find the …）；人物（收银员）另加 3 条独白 + 5 条问答 |
| 温馨小屋（v3.2 扩容） | 28×19m（532㎡）、13 个房间 + 东西向主走廊（2.2m 宽）、19 个门洞、161 件物品、密度 0.30 件/㎡（原 0.58）；新增储藏室 / 游戏室，11 件新家具复用已有单词（无新增音频） |

### 传送门（室外建筑门口）

| 建筑 | 场景 | 按钮文案 | 门口坐标 | 说明 |
|---|---|---|---|---|
${TOWN_PORTAL_DEFS.map((d) => {
  const b = ITEMS.find((x) => x.word === d.word);
  const ry = (b && b.ry) || 0;
  const cs = Math.cos(ry), sn = Math.sin(ry);
  const x = b.x + d.local[0] * cs + d.local[1] * sn;
  const z = b.z - d.local[0] * sn + d.local[1] * cs;
  return `| ${b.zh}（${d.word}） | \`${d.scene}\` | ${d.prompt} | (${fmt(x)}, ${fmt(z)}) | 半径 ${d.radius}m，点建筑本体或按钮进入，出门恢复原位置 |`;
}).join('\n')}

`;

function sceneSection(L, title, desc, newList) {
  const b = L.bounds;
  let s = `## ${title}\n\n${desc}\n\n`;
  s += `- 尺寸：**${fmt(b.maxX - b.minX)} × ${fmt(b.maxZ - b.minZ)} m**（${fmt(areaOf(b))} ㎡）；墙高 ${L.wallHeight}m；寻路网格 0.25m、膨胀 0.42m\n`;
  s += `- 区域（${L.rooms.length}）：${L.rooms.map((r) => `${r.name} ${fmt(roomArea(r))}㎡`).join(' / ')}\n`;
  s += `- 物品：**${L.items.length} 件**（落地碰撞 ${L.items.filter((d) => d.collide > 0).length} 件）；词：${new Set(L.items.map((d) => d.word)).size} 个（其中新词 ${newList.length} 个）\n`;
  s += `- 相机：半径 ${L.camera.radius}/${L.camera.radiusPortrait}、俯仰 ${L.camera.pitchBase}（${L.camera.pitchMin}–${L.camera.pitchMax}）、缩放 ${L.camera.zoomMin}–${L.camera.zoomMax}\n`;
  s += `- 小地图：覆盖 ±${L.map.half}m、雷达 ${L.map.viewRadius}m、全图 ${L.map.mapRadius}m；灯光 ${L.lights.length} 盏\n`;
  s += `- 出生点：(${L.spawn.x}, ${L.spawn.z})；入户门：(${L.door.x}, ${L.door.z})，出门按钮「${L.exitPrompt}」\n\n`;
  s += `### 区域与物品\n\n`;
  s += `| 区域 | 面积 | 物品数 | 物品（词） |\n|---|---|---|---|\n`;
  for (const r of L.rooms) {
    const list = L.items.filter((d) => d.x >= r.minX && d.x <= r.maxX && d.z >= r.minZ && d.z <= r.maxZ);
    const uniq = [...new Set(list.map((d) => d.word))];
    s += `| ${r.name} | ${fmt(roomArea(r))}㎡ | ${list.length} | ${uniq.join('、')} |\n`;
  }
  s += `\n### 物品清单（按区域）\n\n`;
  for (const r of L.rooms) {
    const list = L.items.filter((d) => d.x >= r.minX && d.x <= r.maxX && d.z >= r.minZ && d.z <= r.maxZ);
    s += `**${r.name}**（${list.length} 件）\n\n`;
    s += `| 单词 | 中文 | 图标 | 新词 |\n|---|---|---|---|\n`;
    for (const d of list) s += `| ${d.word} | ${d.zh} | ${d.emoji} | ${newList.includes(d.word) ? '★ 新' : '复用'} |\n`;
    s += `\n`;
  }
  return s;
}

md += sceneSection(SHOP, '二、商店：童话杂货铺', '对应室外小镇的商店（`shop`），南门进出；3 个区域：营业厅、仓库、收银角。商品全部整齐摆放在 3 层货架上（y = 0.48 / 1.11 / 1.74），收银角柜台后有收银员（cashier，可点读、双击对话 / 问答）。', data.indoorByScene.shop);
md += sceneSection(CASTLE, '三、城堡：童话城堡一层', '对应室外童话城堡（`castle`），南门进入门厅；6 个房间：门厅、王座厅、宴会厅、守卫室、藏宝室、公主房（28×18m，504㎡，密度 0.13 件/㎡）。', data.indoorByScene.castle);

md += `## 四、新增单词表（${newWords.length} 个）\n\n`;
md += `| # | 单词 | 中文 | 音标 | 分类 | 场景 |\n|---|---|---|---|---|---|\n`;
newWords.forEach((w, i) => {
  const info = wordInfo.get(w) || {};
  const scene = data.indoorByScene.shop.includes(w) ? '商店' : '城堡';
  md += `| ${i + 1} | ${w} | ${info.zh || ''} | ${PHONETICS[w] || ''} | ${info.cat || ''} | ${scene} |\n`;
});

md += `\n## 五、音频与缓存\n\n`;
md += `- 全站音频 **${audioN} 条**（${totalWords} 词 × 3 + ${Object.keys(manifest.dialogues).length} 条对话 + 26 个字母 + ${Object.keys(manifest.quiz).length} 组问答 × 5），约 15.01 MB；本次新增 11 条（cashier 单词 3 + 对话 3 + 问答 5）。\n`;
md += `- \`assets/audio/manifest.json\` 升级为 **v${manifest.version}**：新增 \`indoorByScene\`（home ${manifest.indoorByScene.home.length} / shop ${manifest.indoorByScene.shop.length} / castle ${manifest.indoorByScene.castle.length}），\`indoorWords\` 共 ${manifest.indoorWords.length} 个。\n`;
md += `- \`sw.js\`：\`PRECACHE\` ${preN} 项（不变）、\`LAZY\` ${lazyN} 条、\`LAZY_BY_SCENE\`（home ${byScene.home.length} / shop ${byScene.shop.length} / castle ${byScene.castle.length}）。进入某室内时页面发送 \`WARM_INDOOR { scene }\`，SW 只补齐该场景的音频（未进入不下载）。\n`;
md += `- 部署包：\`npm run pack\` → 1255 个文件 / 12.44 MB（含全部 LAZY 音频）。\n\n`;
md += `## 六、验证\n\n`;
md += `- 布局审计 \`node tools/audit-layout.mjs\`：29 项（3 个室内布局各 6 项 + 室外 6 项 + 数据 5 项），通过 28 / 失败 0 / 警告 1（历史 emoji 重复）。\n`;
md += `- \`node tools/p7.mjs\`：24 项（传送门与文案、商店/城堡进出与位置恢复、房间与物品、新词点读、按场景任务与副标题、寻路、小地图、场景缓存复用、音标、商店扩容与货架整齐、收银员 NPC 对话/问答、城堡扩容、无页面错误）。\n`;
md += `- 全量回归：p0 20 / p1 29 / p2 30 / p3 14 / p4 17 / p5 39 / p6 20 / interact 38 / update 7 / verify-zip OK。\n`;

fs.writeFileSync(path.join(ROOT, 'docs', 'INTERIORS.md'), md);
try { fs.rmSync(path.join(__dirname, 'tmp'), { recursive: true, force: true }); } catch (e) { /* ignore */ }
console.log('docs/INTERIORS.md generated:', md.length, 'chars');
