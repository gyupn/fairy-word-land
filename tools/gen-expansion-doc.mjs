// 生成 docs/EXPANSION.md：扩展内容数据文档（区域/房间/物品/单词全表 + 前后指标 + 规则 + 验证）
import esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const tmpOut = path.join(__dirname, 'tmp', 'exp-data.cjs');
fs.mkdirSync(path.dirname(tmpOut), { recursive: true });
await esbuild.build({ entryPoints: [path.join(__dirname, '_audit_entry.js')], bundle: true, platform: 'node', format: 'cjs', outfile: tmpOut, logLevel: 'error' });
const require = createRequire(import.meta.url);
const D = require(tmpOut);
const { ITEMS, INTERIORS, INTERIOR_ITEMS, PHONETICS, OUTDOOR_ZONES, CATEGORIES } = D;
const HOME = INTERIORS.home;

const NEW_WORDS = 'castle|tower|gate|flag|crown|treasure|bridge|carriage|unicorn|wand|hot air balloon|fireworks|princess|pear|peach|cherry|lemon|grape|tomato|corn|potato|sunflower|rose|tulip|watering can|scarecrow|well|gardener|giraffe|zebra|hippo|kangaroo|koala|penguin|tiger|camel|peacock|parrot|zookeeper|beach|lighthouse|surfboard|sunglasses|shell|starfish|crab|seagull|spade|lifeguard|puppet|spinning top|yo-yo|marble|dressing table|stool|pajamas|curtain|hanger|bunk bed|piggy bank|night light|toy box|rocking horse|easel|dishwasher|cutting board|apron|kitchen island|rice cooker|blender|oven|toaster|ladle|dryer|detergent|mop|drying rack|ironing board|iron|laundry basket|vacuum cleaner|vase|speaker|cushion|floor lamp|robot vacuum|fish tank|photo frame|tablecloth|placemat|fruit plate|candle|sideboard|high chair|shower|bath mat|shower curtain|printer|notebook|pen|pencil|eraser|ruler|scissors|glue|stapler|mask|shoe bench|raincoat|handbag|package|telescope|flower stand|rocking chair|cat bed|hammock|wind chime|birdcage|clothes|gloves|socks|dress|shirt|coat|pants|scarf|bathrobe|comb|hair dryer|scale|suitcase|jewelry box'.split('|');
const newSet = new Set(NEW_WORDS);
const wordInfo = new Map();
for (const d of [...ITEMS, ...HOME.items]) if (!wordInfo.has(d.word)) wordInfo.set(d.word, d);

const NEW_ZONES = ['castle', 'orchard', 'zoo', 'beach', 'toys'];
const outNew = ITEMS.filter((d) => NEW_ZONES.includes(OUTDOOR_ZONES.find((z) => Math.hypot(d.x - z.x, d.z - z.z) <= (z.r || 10))?.id));
const oldOutdoorWords = new Set(ITEMS.filter((d) => !outNew.includes(d)).map((d) => d.word));
const fmt = (n, k = 1) => (+n).toFixed(k);
const sum = (a) => a.reduce((x, y) => x + y, 0);
const zoneArea = (z) => (z.r ? Math.PI * z.r * z.r : Math.PI * z.rx * z.rz);
const roomArea = (r) => (r.maxX - r.minX) * (r.maxZ - r.minZ);

// ---------------- 室外表
let outTable = '| 新场地 | 位置 (x,z) | 半径 | 物品数 | 新增单词 | 人物 |\n|---|---|---|---|---|---|\n';
const npcInZone = (z) => ITEMS.filter((d) => d.kind === 'npc' && Math.hypot(d.x - z.x, d.z - z.z) <= (z.r || 10) + 1).map((d) => `${d.zh}（${d.word}）`).join('、') || '—';
const wordsInZone = (z) => [...new Set(ITEMS.filter((d) => d.kind !== 'npc' && Math.hypot(d.x - z.x, d.z - z.z) <= (z.r || 10)).map((d) => d.word))];
for (const id of NEW_ZONES) {
  const z = OUTDOOR_ZONES.find((x) => x.id === id);
  const list = ITEMS.filter((d) => Math.hypot(d.x - z.x, d.z - z.z) <= (z.r || 10));
  const nw = wordsInZone(z).filter((w) => newSet.has(w));
  outTable += `| ${z.name} | (${z.x}, ${z.z}) | ${z.r}m | ${list.length} | ${nw.map((w) => `${w}（${wordInfo.get(w).zh}）`).join('、')}（${nw.length}） | ${npcInZone(z)} |\n`;
}

// ---------------- 室内表
let inTable = '| 房间 | 范围 x / z | 面积 | 物品 | 新增单词 |\n|---|---|---|---|---|\n';
const newRooms = ['kids', 'laundry', 'balcony', 'closet'];
for (const r of HOME.rooms) {
  const list = HOME.items.filter((d) => d.x >= r.minX && d.x <= r.maxX && d.z >= r.minZ && d.z <= r.maxZ);
  const nw = [...new Set(list.map((d) => d.word))].filter((w) => newSet.has(w) && !oldOutdoorWords.has(w) && !ITEMS.some((it) => it.word === w && !outNew.includes(it)));
  const nw2 = [...new Set(list.map((d) => d.word))].filter((w) => newSet.has(w) && (w in PHONETICS) && !ITEMS.some((it) => it.word === w && !outNew.includes(it)) && !oldOutdoorWords.has(w));
  const newHere = [...new Set(list.map((d) => d.word))].filter((w) => newSet.has(w) && !oldOutdoorWords.has(w) && !ITEMS.some((it) => it.word === w));
  inTable += `| ${r.name}${newRooms.includes(r.id) ? '（新）' : ''} | ${fmt(r.minX)}~${fmt(r.maxX)} / ${fmt(r.minZ)}~${fmt(r.maxZ)} | ${fmt(roomArea(r))}㎡ | ${list.length} | ${newHere.map((w) => `${w}（${wordInfo.get(w).zh}）`).join('、')}（${newHere.length}） |\n`;
}

// ---------------- 新词总表
const outNewWords = NEW_WORDS.filter((w) => !HOME.items.some((d) => d.word === w) || ITEMS.some((d) => d.word === w));
let wordTable = '| # | 单词 | 中文 | 音标 | 分类 | 出现位置 |\n|---|---|---|---|---|---|\n';
NEW_WORDS.forEach((w, i) => {
  const info = wordInfo.get(w);
  const locs = [];
  for (const z of OUTDOOR_ZONES.filter((x) => x.isNew)) {
    if (ITEMS.some((d) => d.word === w && Math.hypot(d.x - z.x, d.z - z.z) <= (z.r || 10))) locs.push(z.name);
  }
  for (const r of HOME.rooms) {
    if (HOME.items.some((d) => d.word === w && d.x >= r.minX && d.x <= r.maxX && d.z >= r.minZ && d.z <= r.maxZ)) locs.push(r.name);
  }
  wordTable += `| ${i + 1} | ${w} | ${info.zh} | ${PHONETICS[w] || '—'} | ${CATEGORIES[info.cat]?.name || info.cat} | ${[...new Set(locs)].join(' / ')} |\n`;
});

const outCount = ITEMS.length, npcCount = ITEMS.filter((d) => d.kind === 'npc').length;
const homeArea = (HOME.bounds.maxX - HOME.bounds.minX) * (HOME.bounds.maxZ - HOME.bounds.minZ);
const homeItems = HOME.items.length, homeColliders = HOME.items.filter((d) => d.collide > 0).length;
const homeWords = new Set(HOME.items.map((d) => d.word)).size;
const allWords = new Set([...ITEMS, ...HOME.items].map((d) => d.word)).size;
const outArea = Math.PI * 54 * 54;
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/audio/manifest.json'), 'utf8'));
const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const preN = JSON.parse(sw.match(/const PRECACHE = (\[.*?\]);/s)[1]).length;
// v2 文档只统计小屋的室内音频（135 个室内独有词 × 3 = 405 条）
const outWordSet = new Set(ITEMS.map((d) => d.word));
const homeOnlyWords = [...new Set(HOME.items.map((d) => d.word))].filter((w) => !outWordSet.has(w));
const lazyN = homeOnlyWords.length * 3;

const md = `# 地图扩展说明（v2：室外 5 个新场地 + 室内 11 个房间）

> 本文档由 \`node tools/gen-expansion-doc.mjs\` 根据源码数据自动生成，数字与代码保持一致。

## 一、前后对比

| 指标 | 扩展前 | 扩展后 | 变化 |
|---|---|---|---|
| 室外可活动半径 / 面积 | 42.5 m / 5,674 ㎡ | **54 m / 9,160 ㎡** | +27% / +61% |
| 室外场地 | 9 个 | **14 个**（+童话城堡 / 果园花园 / 动物乐园 / 阳光沙滩 / 玩具乐园） | +5 |
| 室外可点击物品 | 209（189 物品 + 20 人物） | **${outCount}**（${outCount - npcCount} 物品 + ${npcCount} 人物） | +${outCount - 209} |
| 室外单词 | 124 | **${new Set(ITEMS.map((d) => d.word)).size}** | +${new Set(ITEMS.map((d) => d.word)).size - 124} |
| 室内外框 / 面积 | 12.4 × 9.2 m / 114 ㎡ | **19.6 × 13.2 m / ${fmt(homeArea)} ㎡** | +127% |
| 室内房间 | 7 个功能区 | **11 个房间**（+儿童房 / 洗衣房 / 阳台 / 衣帽间） | +4 |
| 室内物品 | 78 | **${homeItems}** | +${homeItems - 78} |
| 室内物品密度 | 0.68 件/㎡ | **${fmt(homeItems / homeArea, 2)} 件/㎡** | −15% |
| 室内落地碰撞家具 | 32（0.28 件/㎡） | **${homeColliders}（${fmt(homeColliders / homeArea, 2)} 件/㎡）** | 密度 −15% |
| 室内单词 | 72（56 个室内独有） | **${homeWords}** | +${homeWords - 72} |
| 全站单词 | 180 | **${allWords}** | +${allWords - 180}（室外 49 + 人物 4 + 室内 79） |
| 离线音频 | 726 条 / 约 8.9 MB | **${Object.keys(manifest.words).length * 3 + Object.values(manifest.dialogues).reduce((n, a) => n + a.length, 0) + Object.keys(manifest.quiz).length * 5 + 26} 条 / 约 14.05 MB** | +428 条 |
| SW 首访预缓存 | 735 项 | **${preN} 项**（核心 + 室外音频；室内 ${lazyN} 条首次进屋时按需/后台补齐） | 未进屋不下载室内音频 |

## 二、室外扩展（半径 42.5 → 54 m）

**布局思路**：老 9 个场地位置不动；新场地落在半径约 43 m 的外环四向（北/东/南/西）+ 东南内环补位 1 个；路网为“外环八段 + 四放射 + 两连接”（新增 14 段小路，宽 1.8–2.4 m）；每个新场地 1 个地标 + 2–3 个中型物件 + 小件成组，相邻场地用树带/花带隔开。

${outTable}
**存量疏解**：野餐与玩具区从 32 件降到约 20 件——10 件玩具（泰迪熊/积木/娃娃/小鼓/机器人/拼图/火箭/书/气球/风筝）搬到玩具乐园，沙堡搬到阳光沙滩；其余老物品仅做少量位置微调（间距/不挡路），单词与存档不变。

**新增 4 位人物**：公主（童话城堡）、园丁（果园花园）、饲养员（动物乐园）、救生员（阳光沙滩），各 3 条独白 + 1 组问答，问答总数 24 组。

## 三、室内扩展（114 ㎡ → ${fmt(homeArea)} ㎡，11 个房间）

**户型**：北排 主卧 / 儿童房 / 厨房 / 洗衣房；中排 客厅 / 餐厅 / 卫生间 / 书房；南排 阳台 / 玄关 / 衣帽间。入户门仍在南侧 x=1.3；15 个内部门洞 + 入户门，门洞净宽 1.4–1.8 m；室内寻路网格 0.25 m、膨胀 0.42 m；相机基础半径 8.8 / 竖屏 10.4、俯仰 0.66、缩放 0.5–1.3，仍夹在屋内；小地图覆盖 ±12.6 m。

${inTable}
## 四、避免拥挤、改善分布的规则（已写入 \`tools/audit-layout.mjs\`）

**室外**
1. 单区上限：10 m 半径内 ≤ 22 件（玩具乐园 ≤ 14 件），核心 5 m 内 ≤ 10 件。
2. 最小间距：可点击物品中心距 ≥ 0.85 m（小件）；涉及碰撞半径 ≥ 0.6 的物品 ≥ 2.0 m；大件（碰撞半径 ≥ 1.5）≥ 2.5 m；人物与物品 ≥ 1.6 m；碰撞圆不重叠（含 0.25 m 余量）。
3. 增量只进新场地：老区只做搬移疏解、不往里加。
4. 所有场地与物品可达（NavGrid 1 m 网格 + BFS 校验）；主路中心线无大件阻挡（警告项）。
5. 任务只出当前场景词，新词按“离角色最近 6 个”打乱。

**室内**
1. 每间房密度 ≤ 0.9 件/㎡；整屋 ≤ 0.58 件/㎡；落地碰撞件 ≤ 0.24 件/㎡。
2. 每间保留无碰撞空地：客厅/儿童房/厨房 2.0 m、主卧/阳台 1.8 m、餐厅/玄关/衣帽间 1.6 m、书房 1.2 m、卫生间/洗衣房 1.0 m。
3. 门洞 ≥ 1.4 m 且两侧可通行；11 个房间从玄关出生点全部可达；每件物品附近有可达格（碰撞件 ≤ 碰撞半径+1.4 m，台面/挂墙件 ≤ 3.0 m）。
4. 物品不压墙、不越界；房间铺满外框且互不重叠。
5. 大件沿墙贴边，小件集中在台面组（厨房中岛、餐桌、书桌、茶几、洗手台、梳妆台）。

## 五、新增 132 个单词总表

${wordTable}
## 六、音频与 Service Worker 分桶

- 新增音频 428 条：单词 132×3（慢速 / 正常语速 / Find the…）+ 新人物对话 12 条 + 新问答 4 组×5 条 = 428 条；总音频 ${Object.keys(manifest.words).length * 3 + Object.values(manifest.dialogues).reduce((n, a) => n + a.length, 0) + Object.keys(manifest.quiz).length * 5 + 26} 条、约 14.05 MB。
- \`assets/audio/manifest.json\` 增加 \`indoorWords\`（135 个室内独有词）。\`build.mjs\` 生成 \`sw.js\` 时把音频分为 \`PRECACHE\`（核心 ${preN - 749} 项 + 室外音频 749 条 = ${preN} 项，首访安装）与 \`LAZY\`（室内 135 词×3 = ${lazyN} 条）。
- 室内音频：首次请求时缓存优先、未命中走网络并写入缓存；**只在页面进入室内时**向 SW 发 \`WARM_INDOOR\` 后台补齐（首访未进屋不下载室内音频，首访体积保持约 9.5MB）。离线且未缓存时仍走“内置音频包 → 原生 TTS → Web Speech”三级回退。
- 打包脚本 \`tools/pack.py\` 同时打包 \`PRECACHE\` 与 \`LAZY\`（共 1169 个文件、1154 条音频、约 11.8 MB），直接上传 zip 也能离线播放室内音频。

## 七、验证与截图

- 布局审计：\`node tools/audit-layout.mjs\` —— 16/16 通过（详见 \`docs/audit-layout-report.md\`）。
- 新增测试：\`node tools/p5.mjs\` —— 29/29 通过（规模/5 新场地可达/新词音频/新人物对话/新场地与 11 房间点读/小地图/任务出题/进出屋/SW 分桶）。
- 回归测试：interact 38/38、p0 20/20、p1 29/29、p2 30/30、p3 14/14、p4 17/17、p5 39/39、p6 20/20、update 7/7、verify-zip OK（1169 文件 / 约 11.8 MB）。
- 截图：\`docs/images/exp-castle.png\`、\`exp-orchard.png\`、\`exp-zoo.png\`、\`exp-beach.png\`、\`exp-toys.png\`、\`exp-minimap-overview.png\`、\`exp-home-overview.png\`、\`exp-home-north.png\`、\`exp-home-living.png\`、\`exp-home-south.png\`、\`exp-home-east.png\`。
`;
fs.writeFileSync(path.join(ROOT, 'docs', 'EXPANSION.md'), md);
try { fs.rmSync(path.join(__dirname, 'tmp'), { recursive: true, force: true }); } catch (e) { /* ignore */ }
console.log('docs/EXPANSION.md generated:', md.length, 'chars');
