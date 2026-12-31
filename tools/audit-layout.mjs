// 布局审计：把「避免拥挤、改善空间分布」变成可量化规则，自动校验室外 / 室内 / 数据完整性
// 用法：node tools/audit-layout.mjs [--verbose]
// 退出码：0 全部通过；1 有失败项（警告不影响退出码）
import esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const VERBOSE = process.argv.includes('--verbose');
const tmpOut = path.join(__dirname, 'tmp', 'audit-data.cjs');
fs.mkdirSync(path.dirname(tmpOut), { recursive: true });
await esbuild.build({
  entryPoints: [path.join(__dirname, '_audit_entry.js')],
  bundle: true, platform: 'node', format: 'cjs', outfile: tmpOut, logLevel: 'error',
});
const require = createRequire(import.meta.url);
const D = require(tmpOut);
const { ITEMS, INTERIORS, INTERIOR_ITEMS, TOWN_PORTAL_DEFS, DIALOGUES, QUIZZES, PHONETICS, OUTDOOR_ZONES, WORLD_RADIUS, PATHS, NavGrid } = D;
const HOME = INTERIORS.home;

const results = [];
const metrics = [];
const add = (group, id, ok, detail = '') => { results.push({ group, id, ok, detail }); };
const fmt = (n) => (Math.round(n * 100) / 100).toString();
// 碰撞圆：支持 colliders 多圆（按 ry 旋转），否则退回单圆 collide
const itemCols = (d) => D.itemColliders(d);
const effR = (d) => d.collide || (d.colliders ? Math.max(...d.colliders.map((c) => c[2])) : 0);

// ============================================================ 通用：网格可达性
function buildReach(nav, sx, sz) {
  const { half, size, cell, blocked } = nav;
  const vis = new Uint8Array(size * size);
  const nearest = (wx, wz) => {
    let gx = Math.round(wx / cell);
    let gz = Math.round(wz / cell);
    const inG = (x, z) => x >= -half && x <= half && z >= -half && z <= half;
    const idx = (x, z) => (z + half) * size + (x + half);
    if (inG(gx, gz) && !blocked[idx(gx, gz)]) return [gx, gz];
    for (let r = 1; r <= 6; r++) {
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const nx = gx + dx, nz = gz + dz;
        if (inG(nx, nz) && !blocked[idx(nx, nz)]) return [nx, nz];
      }
    }
    return null;
  };
  const s = nearest(sx, sz);
  if (s) {
    const q = [s];
    vis[(s[1] + half) * size + (s[0] + half)] = 1;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    for (let qi = 0; qi < q.length; qi++) {
      const [gx, gz] = q[qi];
      for (const [dx, dz] of dirs) {
        const nx = gx + dx, nz = gz + dz;
        if (nx < -half || nx > half || nz < -half || nz > half) continue;
        const ni = (nz + half) * size + (nx + half);
        if (vis[ni] || blocked[ni]) continue;
        if (dx && dz) {
          if (blocked[(gz + half) * size + (nx + half)] || blocked[(nz + half) * size + (gx + half)]) continue;
        }
        vis[ni] = 1;
        q.push([nx, nz]);
      }
    }
  }
  /** 在 (wx,wz) 周围 radius 米内找最近的「可达」格 */
  const reachableNear = (wx, wz, radius) => {
    const r = Math.ceil(radius / cell);
    const gx = Math.round(wx / cell), gz = Math.round(wz / cell);
    for (let ring = 0; ring <= r; ring++) {
      for (let dx = -ring; dx <= ring; dx++) for (let dz = -ring; dz <= ring; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== ring) continue;
        const nx = gx + dx, nz = gz + dz;
        if (nx < -half || nx > half || nz < -half || nz > half) continue;
        if (!vis[(nz + half) * size + (nx + half)]) continue;
        if (Math.hypot(nx * cell - wx, nz * cell - wz) <= radius + 1e-6) return { x: nx * cell, z: nz * cell };
      }
    }
    return null;
  };
  return { vis, reachableNear };
}

// ============================================================ 一、室外
const outdoor = ITEMS;
const outdoorProps = outdoor.filter((d) => d.kind !== 'npc');
const outdoorNpcs = outdoor.filter((d) => d.kind === 'npc');
const outdoorWords = new Set(outdoor.map((d) => d.word));
metrics.push(['室外可点击物品', outdoor.length, `${outdoorProps.length} 物品 + ${outdoorNpcs.length} 人物`]);
metrics.push(['室外单词', outdoorWords.size, `${outdoorProps.length} 物品 / ${outdoorNpcs.length} 人物`]);
metrics.push(['室外可活动半径', WORLD_RADIUS, '米']);
metrics.push(['室外面积', Math.round(Math.PI * WORLD_RADIUS * WORLD_RADIUS), '㎡']);

// O1 越界
{
  const lim = WORLD_RADIUS - 0.25;
  const bad = outdoor.filter((d) => Math.hypot(d.x, d.z) > lim);
  add('室外', 'O1 边界内', bad.length === 0, bad.length ? bad.map((d) => `${d.word}(${fmt(d.x)},${fmt(d.z)}) r=${fmt(Math.hypot(d.x, d.z))}`).join('; ') : `全部在 ${fmt(lim)}m 内`);
}
// O2 最小间距 / 碰撞不重叠
{
  const v = [];
  const click = outdoor.filter((d) => d.word !== 'water');
  for (let i = 0; i < click.length; i++) {
    for (let j = i + 1; j < click.length; j++) {
      const a = click[i], b = click[j];
      const dist = Math.hypot(a.x - b.x, a.z - b.z);
      const ra = effR(a), rb = effR(b);
      // 碰撞圆不重叠（支持多圆）
      if (ra > 0 && rb > 0) {
        for (const ca of itemCols(a)) for (const cb of itemCols(b)) {
          const dd = Math.hypot(ca.x - cb.x, ca.z - cb.z);
          if (dd < ca.r + cb.r + 0.25 - 1e-6) v.push(`${a.word}↔${b.word} 碰撞圆重叠 d=${fmt(dd)} < ${fmt(ca.r + cb.r + 0.25)}`);
        }
      }
      let need = 0.85;
      if (a.kind === 'npc' || b.kind === 'npc') need = Math.max(need, 1.6);
      else if (ra >= 1.5 || rb >= 1.5) need = Math.max(need, 2.5);
      else if (ra >= 0.6 || rb >= 0.6) need = Math.max(need, 2.0);
      if (dist < need - 1e-6) v.push(`${a.word}(${fmt(a.x)},${fmt(a.z)}) ↔ ${b.word}(${fmt(b.x)},${fmt(b.z)}) d=${fmt(dist)} < ${fmt(need)}`);
    }
  }
  add('室外', 'O2 最小间距与碰撞不重叠', v.length === 0, v.length ? `${v.length} 处：` + v.slice(0, VERBOSE ? 60 : 12).join('; ') : '通过');
}
// O3 单区密度（densityR 内 ≤22；玩具乐园 ≤14；核心 5m ≤10）
{
  const v = [];
  const rows = [];
  for (const z of OUTDOOR_ZONES) {
    const r = z.densityR || 10;
    const list = outdoor.filter((d) => d.word !== 'water' && Math.hypot(d.x - z.x, d.z - z.z) <= r);
    const core = list.filter((d) => Math.hypot(d.x - z.x, d.z - z.z) <= 5);
    const limit = z.id === 'toys' ? 14 : 22;
    rows.push(`${z.name}:${list.length}(核心${core.length})`);
    if (list.length > limit) v.push(`${z.name} ${r}m 内 ${list.length} > ${limit}`);
    if (core.length > 10) v.push(`${z.name} 核心 5m 内 ${core.length} > 10`);
  }
  add('室外', 'O3 单区密度上限', v.length === 0, v.length ? v.join('; ') : rows.join(' | '));
  metrics.push(['单区物品数（densityR 内）', rows.join(' '), '']);
}
// O4 可达性
{
  const colliders = outdoor.flatMap((d) => itemCols(d));
  const nav = new NavGrid(WORLD_RADIUS, colliders, 1.0);
  const reach = buildReach(nav, 0, 8.6);
  const inPond = (x, z) => ((x + 15) / 7.4) ** 2 + ((z - 4.6) / 5.3) ** 2 < 1;
  const badZone = OUTDOOR_ZONES.filter((z) => !reach.reachableNear(z.x, z.z, 3.5));
  const badItems = [];
  for (const d of outdoor) {
    if (d.word === 'water' || inPond(d.x, d.z)) continue;
    const need = effR(d) > 0 ? effR(d) + 1.4 : 2.6;
    if (!reach.reachableNear(d.x, d.z, need)) badItems.push(`${d.word}(${fmt(d.x)},${fmt(d.z)})`);
  }
  add('室外', 'O4 所有场地与物品可达', badZone.length === 0 && badItems.length === 0,
    `${badZone.length ? '场地不可达：' + badZone.map((z) => z.name).join(',') + '；' : ''}${badItems.length ? '物品不可达：' + badItems.slice(0, 15).join(',') : ''}${!badZone.length && !badItems.length ? '通过' : ''}`);
}
// O5 主路不被碰撞物挡住（警告）
{
  const colliders = outdoor.filter((d) => d.word !== 'water').flatMap((d) => itemCols(d).map((c) => ({ ...c, word: d.word })));
  const warn = [];
  for (const [x1, z1, x2, z2, w = 2.0] of PATHS) {
    const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
    for (const c of colliders) {
      const t = Math.max(0, Math.min(1, ((c.x - x1) * dx + (c.z - z1) * dz) / (len * len)));
      const d = Math.hypot(c.x - (x1 + dx * t), c.z - (z1 + dz * t));
      if (d < w / 2 + 0.1 && c.r > 0.4) warn.push(`${c.word}(${fmt(c.x)},${fmt(c.z)}) 距路 ${fmt(d)}m`);
    }
  }
  add('室外', 'O5 主路中心线无大件阻挡（警告）', warn.length === 0, warn.length ? warn.slice(0, 12).join('; ') : '通过');
}
// O6 建筑门口传送门可达（小屋 / 商店 / 城堡）
{
  const colliders = outdoor.flatMap((d) => itemCols(d));
  const nav = new NavGrid(WORLD_RADIUS, colliders, 1.0);
  const reach = buildReach(nav, 0, 8.6);
  const bad = [];
  const rows = [];
  for (const def of TOWN_PORTAL_DEFS) {
    const bld = outdoor.find((d) => d.word === def.word);
    if (!bld) { bad.push(`缺少建筑 ${def.word}`); continue; }
    const ry = bld.ry || 0;
    const cs = Math.cos(ry), sn = Math.sin(ry);
    const doorX = bld.x + def.local[0] * cs + def.local[1] * sn;
    const doorZ = bld.z - def.local[0] * sn + def.local[1] * cs;
    const ok = !!reach.reachableNear(doorX, doorZ, def.radius || 2.8);
    rows.push(`${def.word}(${fmt(doorX)},${fmt(doorZ)})${ok ? '✓' : '✗'}`);
    if (!ok) bad.push(`${def.word} 门口不可达(${fmt(doorX)},${fmt(doorZ)})`);
  }
  add('室外', 'O6 建筑门口传送门可达', bad.length === 0, bad.length ? bad.join('; ') : rows.join(' '));
}

// ============================================================ 二、室内（遍历所有可进入的室内布局）
const interiorWords = new Set(INTERIOR_ITEMS.map((d) => d.word));
for (const [lid, L] of Object.entries(INTERIORS)) {
  const tag = L.name || lid;
  const rooms = L.rooms;
  const walls = L.walls;
  const thick = L.wallThick || 0.18;
  const wallRects = walls.map(([x1, z1, x2, z2]) => ({
    minX: Math.min(x1, x2) - thick / 2, maxX: Math.max(x1, x2) + thick / 2,
    minZ: Math.min(z1, z2) - thick / 2, maxZ: Math.max(z1, z2) + thick / 2,
  }));
  const homeItems = L.items;
  const homeCols = homeItems.flatMap((d) => itemCols(d)); // 全部碰撞圆（含多圆）
  const homeColliderItems = homeItems.filter((d) => effR(d) > 0); // 落地碰撞家具件数
  const homeWords = new Set(homeItems.map((d) => d.word));
  const b = L.bounds;
  const homeArea = (b.maxX - b.minX) * (b.maxZ - b.minZ);
  const roomArea = (r) => (r.maxX - r.minX) * (r.maxZ - r.minZ);
  const pid = (id) => `${id}[${lid}]`;
  metrics.push([`室内尺寸（${tag}）`, `${fmt(b.maxX - b.minX)}×${fmt(b.maxZ - b.minZ)}`, `面积 ${fmt(homeArea)} ㎡`]);
  metrics.push([`室内房间数（${tag}）`, rooms.length, rooms.map((r) => r.name).join(' / ')]);
  metrics.push([`室内物品数（${tag}）`, homeItems.length, `落地碰撞 ${homeColliderItems.length} 件（${homeCols.length} 个碰撞圆）`]);
  metrics.push([`室内单词（${tag}）`, homeWords.size, '']);
  metrics.push([`室内物品密度（${tag}）`, fmt(homeItems.length / homeArea), `件/㎡（上限 0.58）`]);
  metrics.push([`室内碰撞件密度（${tag}）`, fmt(homeColliderItems.length / homeArea), `件/㎡（上限 0.24）`]);

  // I1 房间铺满且不重叠
  {
    let sum = 0, bad = [];
    for (const r of rooms) {
      sum += roomArea(r);
      if (r.minX < b.minX - 1e-6 || r.maxX > b.maxX + 1e-6 || r.minZ < b.minZ - 1e-6 || r.maxZ > b.maxZ + 1e-6) bad.push(`${r.name} 越界`);
    }
    for (let i = 0; i < rooms.length; i++) for (let j = i + 1; j < rooms.length; j++) {
      const ra = rooms[i], rc = rooms[j];
      const ox = Math.min(ra.maxX, rc.maxX) - Math.max(ra.minX, rc.minX);
      const oz = Math.min(ra.maxZ, rc.maxZ) - Math.max(ra.minZ, rc.minZ);
      if (ox > 1e-6 && oz > 1e-6) bad.push(`${ra.name} 与 ${rc.name} 重叠`);
    }
    if (Math.abs(sum - homeArea) > 0.05) bad.push(`房间面积和 ${fmt(sum)} ≠ 外框 ${fmt(homeArea)}`);
    add('室内', pid('I1 房间铺满外框且互不重叠'), bad.length === 0, bad.length ? `${tag}：${bad.join('; ')}` : `${tag}：${rooms.length} 间共 ${fmt(sum)}㎡`);
  }
  // I2 物品在房间内 / 不在墙里
  {
    const bad = [];
    for (const d of homeItems) {
      const room = rooms.find((r) => d.x >= r.minX && d.x <= r.maxX && d.z >= r.minZ && d.z <= r.maxZ);
      if (!room) { bad.push(`${d.word}(${fmt(d.x)},${fmt(d.z)}) 不在任何房间`); continue; }
      if (d.y === 0) {
        for (const w of wallRects) {
          if (d.x > w.minX + 0.01 && d.x < w.maxX - 0.01 && d.z > w.minZ + 0.01 && d.z < w.maxZ - 0.01) { bad.push(`${d.word}(${fmt(d.x)},${fmt(d.z)}) 在墙体里`); break; }
        }
      }
    }
    add('室内', pid('I2 物品都在房间内且不压墙'), bad.length === 0, bad.length ? `${tag}：${bad.slice(0, 12).join('; ')}` : `${tag}：通过`);
  }
  // I3 寻路连通：房间中心 / 门洞 / 每件物品附近可达
  const nav = new NavGrid(b, homeCols, 0.25, { walls: wallRects, inflate: 0.42 });
  const reach = buildReach(nav, L.spawn.x, L.spawn.z);
  {
    const badRoom = rooms.filter((r) => !reach.reachableNear((r.minX + r.maxX) / 2, (r.minZ + r.maxZ) / 2, 1.6));
    const badItem = [];
    for (const d of homeItems) {
      const need = effR(d) > 0 ? effR(d) + 1.4 : (d.y > 0 ? 3.0 : 2.6);
      if (!reach.reachableNear(d.x, d.z, need)) badItem.push(`${d.word}(${fmt(d.x)},${fmt(d.z)})`);
    }
    add('室内', pid('I3 所有房间与物品可达'), badRoom.length === 0 && badItem.length === 0,
      `${badRoom.length ? tag + ' 房间不可达：' + badRoom.map((r) => r.name).join(',') + '；' : ''}${badItem.length ? tag + ' 物品不可达：' + badItem.slice(0, 15).join(',') : ''}${!badRoom.length && !badItem.length ? tag + '：通过' : ''}`);
  }
  // I4 门洞宽度与两侧可通行
  {
    const doors = L.doors || [];
    const bad = [];
    if (!doors.length) bad.push('缺少 doors 数据');
    for (const d of doors) {
      if (d.w < 1.4 - 1e-6) bad.push(`门(${fmt(d.x)},${fmt(d.z)}) 宽 ${fmt(d.w)} < 1.4`);
      const ox = d.dir === 'v' ? 0.65 : 0, oz = d.dir === 'v' ? 0 : 0.65;
      const a1 = reach.reachableNear(d.x - ox, d.z - oz, 0.6);
      const c1 = d.exterior ? true : reach.reachableNear(d.x + ox, d.z + oz, 0.6);
      if (!a1 || !c1) bad.push(`门(${fmt(d.x)},${fmt(d.z)}) 两侧不可通行`);
    }
    add('室内', pid('I4 门洞净宽 ≥1.4m 且两侧可通行'), bad.length === 0, bad.length ? `${tag}：${bad.join('; ')}` : `${tag}：${doors.length} 个门洞`);
  }
  // I5 密度：单间 ≤0.9 件/㎡；整屋 ≤0.58；碰撞件 ≤0.24
  {
    const bad = [];
    for (const r of rooms) {
      const n = homeItems.filter((d) => d.x >= r.minX && d.x <= r.maxX && d.z >= r.minZ && d.z <= r.maxZ).length;
      const dens = n / roomArea(r);
      if (dens > 0.9) bad.push(`${r.name} ${n}件/${fmt(roomArea(r))}㎡ = ${fmt(dens)}`);
    }
    const total = homeItems.length / homeArea;
    const cd = homeColliderItems.length / homeArea;
    if (total > 0.58) bad.push(`整屋密度 ${fmt(total)} > 0.58`);
    if (cd > 0.24) bad.push(`碰撞件密度 ${fmt(cd)} > 0.24`);
    add('室内', pid('I5 密度上限'), bad.length === 0, bad.length ? `${tag}：${bad.join('; ')}` : `${tag}：整屋 ${fmt(total)} 件/㎡，碰撞件 ${fmt(cd)} 件/㎡`);
  }
  // I6 每间房保留无碰撞空地（r.open 边长，默认 1.6m）
  {
    const bad = [];
    const rows = [];
    for (const r of rooms) {
      const need = r.open || 1.6;
      let found = false;
      const inset = 0.2;
      for (let x = r.minX + inset; x + need <= r.maxX - inset + 1e-6 && !found; x += 0.2) {
        for (let z = r.minZ + inset; z + need <= r.maxZ - inset + 1e-6 && !found; z += 0.2) {
          let ok = true;
          for (const c of homeCols) {
            const nx = Math.max(x, Math.min(c.x, x + need));
            const nz = Math.max(z, Math.min(c.z, z + need));
            if (Math.hypot(c.x - nx, c.z - nz) < c.r + 0.1) { ok = false; break; }
          }
          if (ok) found = true;
        }
      }
      rows.push(`${r.name}:${found ? '✓' : '✗'}${need}m`);
      if (!found) bad.push(`${r.name} 没有 ${need}×${need}m 空地`);
    }
    add('室内', pid('I6 每间保留无碰撞空地'), bad.length === 0, bad.length ? `${tag}：${bad.join('; ')}` : `${tag}：${rows.join(' ')}`);
    metrics.push([`每间空地检查（${tag}）`, rows.join(' '), '']);
  }
}

// ============================================================ 三、数据完整性
const allWords = new Map();
for (const d of [...ITEMS, ...INTERIOR_ITEMS]) if (!allWords.has(d.word)) allWords.set(d.word, d);
const wordList = [...allWords.keys()];
metrics.push(['全站单词总数', wordList.length, `室外 ${outdoorWords.size} + 室内独有 ${[...interiorWords].filter((w) => !outdoorWords.has(w)).length}`]);
metrics.push(['室内新词（相对室外）', [...interiorWords].filter((w) => !outdoorWords.has(w)).length, '']);
// D1 音标
{
  const missing = wordList.filter((w) => !PHONETICS[w]);
  const extra = Object.keys(PHONETICS).filter((w) => !allWords.has(w));
  add('数据', 'D1 音标覆盖全部单词且无多余', missing.length === 0 && extra.length === 0, `${missing.length ? '缺：' + missing.slice(0, 12).join(',') + '；' : ''}${extra.length ? '多余：' + extra.slice(0, 12).join(',') : ''}${!missing.length && !extra.length ? `${wordList.length} 条` : ''}`);
}
// D2 人物对话 / 问答
{
  const npcs = [...ITEMS, ...INTERIOR_ITEMS].filter((d) => d.kind === 'npc').map((d) => d.word);
  const bad = [];
  for (const w of npcs) {
    if (!DIALOGUES[w] || DIALOGUES[w].length < 3) bad.push(`${w} 独白不足 3 条`);
    if (!QUIZZES[w] || !QUIZZES[w].q || !QUIZZES[w].options || QUIZZES[w].options.length < 2) bad.push(`${w} 缺少问答`);
  }
  add('数据', 'D2 每位人物 3 条独白 + 1 组问答', bad.length === 0, bad.length ? bad.join('; ') : `${npcs.length} 位人物`);
}
// D3 音频清单与文件
{
  const mp = path.join(ROOT, 'assets', 'audio', 'manifest.json');
  const bad = [];
  let count = 0;
  if (!fs.existsSync(mp)) bad.push('缺少 assets/audio/manifest.json');
  else {
    const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
    const miss = (label, w) => bad.push(`${label} 缺 ${w}`);
    const has = (p) => p && fs.existsSync(path.join(ROOT, 'assets', 'audio', p));
    for (const w of wordList) {
      if (!m.words || !has(m.words[w])) miss('words', w);
      if (!m.wordsNormal || !has(m.wordsNormal[w])) miss('wordsNormal', w);
      if (!m.find || !has(m.find[w])) miss('find', w);
    }
    for (const w of [...ITEMS, ...INTERIOR_ITEMS].filter((d) => d.kind === 'npc').map((d) => d.word)) {
      const arr = m.dialogues && m.dialogues[w];
      if (!arr || arr.length < 3) bad.push(`dialogues ${w} 不足 3 条`);
      else for (const p of arr) if (!has(p)) bad.push(`对话音频缺失 ${p}`);
      const qz = m.quiz && m.quiz[w];
      if (!qz) bad.push(`quiz 缺 ${w}`);
      else {
        if (!has(qz.q)) bad.push(`quiz q 缺 ${w}`);
        if (!qz.options || qz.options.length < 2) bad.push(`quiz options 缺 ${w}`);
        else for (const o of qz.options) { if (!has(o.a) || !has(o.r)) bad.push(`quiz 选项音频缺 ${w}`); }
      }
    }
    for (const ch of 'abcdefghijklmnopqrstuvwxyz') if (!m.letters || !has(m.letters[ch])) bad.push(`letters 缺 ${ch}`);
    const walk = (v) => { if (typeof v === 'string') { if (v.endsWith('.mp3')) count++; } else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
    walk(m);
  }
  add('数据', 'D3 音频清单齐全且文件存在', bad.length === 0, bad.length ? `${bad.length} 项：` + bad.slice(0, 12).join('; ') : `${count} 条音频`);
  metrics.push(['离线音频条数', count, '']);
}
// D4 单词分类合法 / id 唯一
{
  const cats = new Set(Object.keys(D.CATEGORIES));
  const badCat = [...ITEMS, ...INTERIOR_ITEMS].filter((d) => !cats.has(d.cat)).map((d) => `${d.word}:${d.cat}`);
  const ids = new Set();
  const dup = [];
  for (const d of [...ITEMS, ...INTERIOR_ITEMS]) { if (ids.has(d.id)) dup.push(d.id); ids.add(d.id); }
  add('数据', 'D4 分类合法且物品 id 唯一', badCat.length === 0 && dup.length === 0, badCat.length || dup.length ? `分类:${badCat.slice(0, 8).join(',')} id:${dup.slice(0, 8).join(',')}` : '通过');
}

// D5 表情符号重复检查（警告：同类近似图标的历史重复保留，新词尽量唯一）
{
  const wm = new Map();
  for (const d of [...ITEMS, ...INTERIOR_ITEMS]) if (!wm.has(d.word)) wm.set(d.word, d);
  const byEmoji = new Map();
  for (const [w, d] of wm) { if (!byEmoji.has(d.emoji)) byEmoji.set(d.emoji, []); byEmoji.get(d.emoji).push(w); }
  const dup = [...byEmoji.entries()].filter(([, a]) => a.length > 1);
  add('数据', 'D5 单词表情符号重复检查（警告）', dup.length === 0, dup.length ? `${dup.length} 组：` + dup.map(([e, a]) => `${e} ${a.join('/')}`).join('；') : '通过');
}

// ============================================================ 输出
let fail = 0, warn = 0;
let md = `# 布局审计报告\n\n> 由 \`node tools/audit-layout.mjs\` 自动生成，请勿手改。\n\n## 规模指标\n\n| 指标 | 数值 | 说明 |\n|---|---|---|\n`;
for (const [k, v, note] of metrics) md += `| ${k} | ${v} | ${note} |\n`;
md += `\n## 校验结果\n\n| 结果 | 分组 | 项目 | 说明 |\n|---|---|---|---|\n`;
for (const r of results) {
  const isWarn = !r.ok && /警告/.test(r.id);
  if (!r.ok && !isWarn) fail++;
  if (isWarn) warn++;
  const tag = r.ok ? 'PASS' : isWarn ? 'WARN' : 'FAIL';
  console.log(`${tag}  [${r.id}] ${r.ok ? '' : r.detail}`);
  md += `| ${tag} | ${r.group} | ${r.id} | ${(r.ok ? r.detail : r.detail).replace(/\|/g, '/')} |\n`;
}
const summary = `\n共 ${results.length} 项：通过 ${results.length - fail - warn}，失败 ${fail}，警告 ${warn}\n`;
console.log(summary);
md += summary;
fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'docs', 'audit-layout-report.md'), md);
fs.rmSync(path.join(__dirname, 'tmp'), { recursive: true, force: true });
process.exit(fail ? 1 : 0);
