// 室外扩展场地低模：童话城堡 / 果园花园 / 动物乐园 / 阳光沙滩 / 玩具乐园（共 49 个新词模型）
// 约定：底部 y=0、正面朝 +Z、Lambert 不透明材质可参与 mergeStatic
import { C, TAU, part, group } from './core.js';

function eyes(parent, y, z, spread, size = 0.06) {
  for (const sx of [-1, 1]) {
    part(parent, 'sphere', 0x2f2a2c, [sx * spread, y, z], { s: [size, size * 1.1, size * 0.7] });
    part(parent, 'sphere', 0xffffff, [sx * spread + 0.018, y + 0.02, z + 0.035], { s: size * 0.34 });
  }
}
function smile(parent, y, z, scale = 0.07, color = 0xb95454) {
  part(parent, 'smile', color, [0, y, z], { s: scale, r: [0, 0, Math.PI] });
}
function legs4(g, color, x, z, y, h, w = 0.14) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(g, 'cyl', color, [sx * x, y, sz * z], { s: [w, h, w] });
}

// ================================================================ 一、童话城堡（12）
export function makeCastle() {
  const g = group('castle');
  const stone = 0xf1e9fb, stone2 = 0xddd0f2, roof = 0x9b7fe0, roof2 = 0x7d63c9, gold = 0xffd166;
  // 基座与城墙
  part(g, 'box', 0xe6dccf, [0, 0.2, 0], { s: [6.6, 0.4, 5.0] });
  part(g, 'box', stone, [0, 1.9, 0], { s: [6.0, 3.0, 4.2] });
  // 城垛
  for (let i = -3; i <= 3; i++) {
    for (const z of [-2.05, 2.05]) part(g, 'box', stone2, [i * 0.86, 3.6, z], { s: [0.46, 0.44, 0.3] });
  }
  for (let i = -2; i <= 2; i++) {
    for (const x of [-2.95, 2.95]) part(g, 'box', stone2, [x, 3.6, i * 0.82], { s: [0.3, 0.44, 0.46] });
  }
  // 两侧塔楼
  for (const sx of [-1, 1]) {
    const x = sx * 3.0;
    part(g, 'cyl', stone, [x, 2.4, 2.0], { s: [1.0, 4.4, 1.0] });
    part(g, 'cyl', stone2, [x, 4.65, 2.0], { s: [1.14, 0.26, 1.14] });
    part(g, 'cone', roof, [x, 5.65, 2.0], { s: [1.2, 1.8, 1.2] });
    part(g, 'sphere', gold, [x, 6.62, 2.0], { s: 0.14 });
    part(g, 'box', 0x8fd8ff, [x, 2.6, 2.9], { s: [0.34, 0.5, 0.1], emissive: 0x6cc4ff, emissiveIntensity: 0.45 });
  }
  // 中央主楼
  part(g, 'box', stone, [0, 3.9, -0.4], { s: [2.4, 4.2, 2.2] });
  part(g, 'cone4', roof2, [0, 7.0, -0.4], { s: [1.9, 2.0, 1.7], r: [0, Math.PI / 4, 0] });
  part(g, 'sphere', gold, [0, 8.05, -0.4], { s: 0.16 });
  part(g, 'cyl', 0xfff7ea, [0, 8.5, -0.4], { s: [0.04, 1.0, 0.04] });
  part(g, 'box', C.red, [0.3, 8.82, -0.4], { s: [0.56, 0.34, 0.04] });
  part(g, 'box', 0x8fd8ff, [0, 4.3, 0.72], { s: [0.7, 0.9, 0.08], emissive: 0x6cc4ff, emissiveIntensity: 0.45 });
  part(g, 'box', gold, [0, 4.3, 0.76], { s: [0.08, 0.9, 0.05] });
  // 城门（拱形）
  part(g, 'box', 0x6b5a8c, [0, 1.4, 2.1], { s: [1.5, 2.2, 0.18] });
  part(g, 'halfCyl', 0x6b5a8c, [0, 2.5, 2.1], { s: [0.75, 0.2, 0.75], r: [Math.PI / 2, 0, 0] });
  part(g, 'box', gold, [0, 1.4, 2.2], { s: [0.1, 2.2, 0.06] });
  part(g, 'sphere', gold, [0.36, 1.3, 2.24], { s: 0.08 });
  // 台阶与旗帜
  part(g, 'box', 0xe0d5c5, [0, 0.12, 2.7], { s: [2.2, 0.24, 0.9] });
  part(g, 'box', 0xece3d6, [0, 0.06, 3.2], { s: [2.8, 0.12, 0.7] });
  for (const sx of [-1, 1]) {
    part(g, 'cyl', 0xfff7ea, [sx * 1.35, 3.1, 2.35], { s: [0.05, 1.6, 0.05] });
    part(g, 'box', sx < 0 ? C.blue : 0xff8fb5, [sx * 1.35 + 0.32, 3.66, 2.35], { s: [0.6, 0.36, 0.05] });
  }
  return g;
}

export function makeTower() {
  const g = group('tower');
  const stone = 0xf1e9fb, roof = 0x9b7fe0;
  part(g, 'cyl', 0xe2d8d0, [0, 0.15, 0], { s: [1.15, 0.3, 1.15] });
  part(g, 'cyl', stone, [0, 2.0, 0], { s: [0.86, 3.4, 0.86] });
  part(g, 'cyl', 0xddd0f2, [0, 3.8, 0], { s: [1.02, 0.26, 1.02] });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    part(g, 'box', 0xddd0f2, [Math.cos(a) * 0.86, 4.1, Math.sin(a) * 0.86], { s: [0.28, 0.34, 0.28], r: [0, -a, 0] });
  }
  part(g, 'cone', roof, [0, 5.2, 0], { s: [1.05, 1.9, 1.05] });
  part(g, 'sphere', 0xffd166, [0, 6.22, 0], { s: 0.12 });
  part(g, 'box', 0x8fd8ff, [0, 2.7, 0.82], { s: [0.34, 0.56, 0.1], emissive: 0x6cc4ff, emissiveIntensity: 0.45 });
  part(g, 'box', 0x6b5a8c, [0, 0.95, 0.84], { s: [0.5, 1.0, 0.12] });
  return g;
}

export function makeGate() {
  const g = group('gate');
  const stone = 0xf1e9fb, gold = 0xffd166;
  for (const sx of [-1, 1]) {
    part(g, 'box', 0xe6dccf, [sx * 1.25, 0.12, 0], { s: [0.8, 0.24, 0.8] });
    part(g, 'box', stone, [sx * 1.25, 1.6, 0], { s: [0.62, 2.8, 0.62] });
    part(g, 'sphere', gold, [sx * 1.25, 3.1, 0], { s: 0.18 });
  }
  part(g, 'box', stone, [0, 2.75, 0], { s: [3.1, 0.5, 0.7] });
  part(g, 'halfCyl', 0xddd0f2, [0, 2.2, 0], { s: [0.85, 0.7, 0.3], r: [Math.PI / 2, 0, 0] });
  part(g, 'box', 0x8f78c8, [0, 1.15, 0], { s: [1.8, 2.2, 0.1] });
  for (const x of [-0.45, 0, 0.45]) part(g, 'box', gold, [x, 1.15, 0.07], { s: [0.07, 2.1, 0.05] });
  part(g, 'box', gold, [0, 1.5, 0.08], { s: [1.8, 0.08, 0.05] });
  part(g, 'sphere', gold, [0, 2.98, 0.38], { s: 0.16 });
  return g;
}

export function makeFlag() {
  const g = group('flag');
  part(g, 'cyl', 0xe6dccf, [0, 0.1, 0], { s: [0.34, 0.2, 0.34] });
  part(g, 'cyl', 0xfff7ea, [0, 1.9, 0], { s: [0.055, 3.6, 0.055] });
  part(g, 'sphere', 0xffd166, [0, 3.74, 0], { s: 0.11 });
  part(g, 'box', 0xff6b6b, [0.62, 3.25, 0], { s: [1.1, 0.66, 0.06] });
  part(g, 'box', 0xffd166, [0.62, 3.25, 0.04], { s: [0.34, 0.34, 0.03], r: [0, 0, Math.PI / 4] });
  part(g, 'box', 0xff8fb5, [0.62, 2.42, 0], { s: [0.86, 0.4, 0.06] });
  return g;
}

export function makeCrown() {
  const g = group('crown');
  part(g, 'cyl', 0xffd166, [0, 0.28, 0], { s: [0.56, 0.3, 0.56] });
  part(g, 'cyl', 0xf5b93c, [0, 0.14, 0], { s: [0.6, 0.1, 0.6] });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    part(g, 'cone', 0xffd166, [Math.cos(a) * 0.42, 0.66, Math.sin(a) * 0.42], { s: [0.16, 0.48, 0.16] });
    part(g, 'sphere', [0xff6b6b, 0x6cb8ff, 0x7dd87d][i % 3], [Math.cos(a) * 0.42, 0.92, Math.sin(a) * 0.42], { s: 0.075 });
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.5;
    part(g, 'sphere', [0xff6b6b, 0x6cb8ff][i % 2], [Math.cos(a) * 0.55, 0.3, Math.sin(a) * 0.55], { s: 0.09 });
  }
  // 展示台
  part(g, 'cyl', 0xfff1f6, [0, 0.08, 0], { s: [0.78, 0.16, 0.78] });
  g.position.y = 0.11;
  const wrap = group('crownWrap');
  wrap.add(g);
  part(wrap, 'cyl', 0xe6dccf, [0, 0.12, 0], { s: [0.92, 0.24, 0.92] });
  return wrap;
}

export function makeTreasure() {
  const g = group('treasure');
  const wood = 0xb0723f, dark = 0x8a552c, gold = 0xffd166;
  part(g, 'box', dark, [0, 0.08, 0], { s: [1.3, 0.16, 0.9] });
  part(g, 'box', wood, [0, 0.42, 0], { s: [1.16, 0.52, 0.76] });
  part(g, 'halfCyl', 0xa8693a, [0, 0.68, 0], { s: [0.56, 1.16, 0.56], r: [0, 0, Math.PI / 2] });
  for (const x of [-0.5, 0.5]) part(g, 'box', gold, [x, 0.6, 0], { s: [0.12, 0.92, 0.82] });
  part(g, 'box', gold, [0, 0.5, 0.4], { s: [0.28, 0.32, 0.08] });
  part(g, 'sphere', 0x3a3335, [0, 0.5, 0.45], { s: 0.05 });
  // 金币与宝石
  for (const [x, z, c] of [[-0.36, 0.46, 0xffd166], [-0.1, 0.5, 0xff6b6b], [0.18, 0.48, 0x6cb8ff], [0.4, 0.44, 0x7dd87d]]) {
    part(g, 'cyl', c, [x, 0.06, z], { s: [0.14, 0.08, 0.14] });
  }
  part(g, 'sphere', 0xffd166, [0.62, 0.5, 0.3], { s: 0.16 });
  return g;
}

export function makeBridge() {
  const g = group('bridge');
  const stone = 0xe2d8d0, stone2 = 0xc9bda8;
  part(g, 'box', stone, [0, 0.5, 0], { s: [3.2, 0.24, 1.7] });
  for (const sx of [-1, 1]) {
    part(g, 'box', stone2, [sx * 1.1, 0.28, 0], { s: [0.5, 0.56, 1.6] });
  }
  part(g, 'halfCyl', stone2, [0, 0.36, 0], { s: [0.8, 1.5, 0.7], r: [Math.PI / 2, 0, Math.PI / 2] });
  for (const sz of [-1, 1]) {
    part(g, 'box', stone, [0, 0.82, sz * 0.78], { s: [3.2, 0.14, 0.14] });
    for (const x of [-1.5, -0.5, 0.5, 1.5]) part(g, 'box', stone2, [x, 0.95, sz * 0.78], { s: [0.18, 0.36, 0.18] });
  }
  return g;
}

export function makeCarriage() {
  const g = group('carriage');
  const body = 0xffc6dd, deep = 0xf27ba6, gold = 0xffd166;
  // 车厢
  part(g, 'sphere', body, [0, 1.25, 0], { s: [1.05, 0.95, 1.35] });
  part(g, 'box', deep, [0, 1.0, 0], { s: [1.7, 0.3, 1.5] });
  part(g, 'box', gold, [0, 1.72, 0], { s: [1.2, 0.1, 1.6] });
  part(g, 'box', 0x8fd8ff, [0, 1.36, 0.86], { s: [0.8, 0.62, 0.12], emissive: 0x6cc4ff, emissiveIntensity: 0.35 });
  part(g, 'box', 0x8fd8ff, [0, 1.36, -0.86], { s: [0.8, 0.62, 0.12], emissive: 0x6cc4ff, emissiveIntensity: 0.35 });
  for (const x of [-0.72, 0.72]) for (const z of [-0.78, 0.78]) {
    part(g, 'torus', gold, [x, 0.52, z], { s: 0.42, r: [0, Math.PI / 2, 0] });
    part(g, 'cyl', 0x8f5f3d, [x, 0.52, z], { s: [0.1, 0.16, 0.1], r: [0, 0, Math.PI / 2] });
  }
  // 车夫座与车辕
  part(g, 'box', deep, [0, 1.5, 1.45], { s: [1.1, 0.3, 0.6] });
  part(g, 'box', gold, [0, 1.68, 1.45], { s: [1.16, 0.08, 0.66] });
  part(g, 'cyl', 0xffd166, [0.34, 0.9, 2.2], { s: [0.05, 1.3, 0.05], r: [0.55, 0, 0] });
  part(g, 'cyl', 0xffd166, [-0.34, 0.9, 2.2], { s: [0.05, 1.3, 0.05], r: [0.55, 0, 0] });
  part(g, 'sphere', gold, [0, 2.25, 0], { s: 0.16 });
  part(g, 'cone', deep, [0, 2.08, 0], { s: [0.5, 0.42, 0.5] });
  return g;
}

export function makeUnicorn() {
  const g = group('unicorn');
  const white = 0xfffaf5, pink = 0xffb3d1, gold = 0xffd166, hoof = 0x9b8cff;
  part(g, 'box', white, [0, 1.05, 0], { s: [0.62, 0.62, 1.3] });
  part(g, 'sphere', white, [0, 1.08, 0.58], { s: [0.4, 0.44, 0.42] });
  part(g, 'sphere', white, [0, 1.62, 0.86], { s: [0.3, 0.32, 0.38] });
  part(g, 'box', white, [0, 1.34, 1.12], { s: [0.28, 0.3, 0.44] });
  part(g, 'cone', gold, [0, 2.08, 1.06], { s: [0.09, 0.46, 0.09], r: [0.35, 0, 0] });
  for (const sx of [-1, 1]) {
    part(g, 'cone', white, [sx * 0.18, 1.92, 0.78], { s: [0.08, 0.24, 0.08], r: [-0.2, 0, sx * 0.2] });
    part(g, 'sphere', 0x2f2a2c, [sx * 0.2, 1.68, 1.16], { s: 0.055 });
  }
  // 鬃毛与尾巴
  for (let i = 0; i < 4; i++) {
    part(g, 'sphere', i % 2 ? pink : 0xb39ddb, [0, 1.86 - i * 0.14, 0.72 - i * 0.18], { s: [0.14, 0.16, 0.2] });
  }
  part(g, 'sphere', pink, [0, 1.3, -0.76], { s: [0.2, 0.3, 0.26] });
  part(g, 'sphere', 0xb39ddb, [0, 1.02, -0.82], { s: [0.16, 0.24, 0.2] });
  legs4(g, white, 0.2, 0.42, 0.42, 0.84, 0.16);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(g, 'cyl', hoof, [sx * 0.2, 0.08, sz * 0.42], { s: [0.18, 0.16, 0.18] });
  return g;
}

export function makeWand() {
  const g = group('wand');
  part(g, 'cyl', 0xe6dccf, [0, 0.1, 0], { s: [0.42, 0.2, 0.42] });
  part(g, 'cyl', 0xfff1f6, [0, 0.24, 0], { s: [0.34, 0.08, 0.34] });
  part(g, 'cyl', 0x8f5f3d, [0, 0.96, 0], { s: [0.04, 1.4, 0.04] });
  part(g, 'sphere', 0xffd166, [0, 1.68, 0], { s: 0.16 });
  part(g, 'octa', 0xffe066, [0, 1.68, 0], { s: [0.3, 0.42, 0.12], emissive: 0xffd166, emissiveIntensity: 0.7 });
  part(g, 'octa', 0xff9ec4, [0, 1.68, 0], { s: [0.14, 0.2, 0.14] });
  for (const [x, y] of [[0.36, 1.98], [-0.34, 1.86], [0.24, 1.4], [-0.3, 1.52]]) part(g, 'sphere', 0xfff0b3, [x, y, 0], { s: 0.06 });
  return g;
}

export function makeHotAirBalloon() {
  const g = group('hot air balloon');
  const cols = [0xff6b6b, 0xffd166, 0x6cb8ff, 0x7dd87d, 0xb39ddb];
  part(g, 'box', 0xb0723f, [0, 0.42, 0], { s: [1.1, 0.8, 1.1] });
  part(g, 'box', 0xd9a56b, [0, 0.86, 0], { s: [1.2, 0.12, 1.2] });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    part(g, 'cyl', 0xfff7ea, [sx * 0.46, 1.9, sz * 0.46], { s: [0.03, 1.8, 0.03], r: [sz * 0.14, 0, -sx * 0.14] });
  }
  // 气球：中间大球 + 彩色竖瓣
  part(g, 'sphere', cols[0], [0, 4.2, 0], { s: [1.75, 1.9, 1.75] });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    part(g, 'sphere', cols[(i + 1) % 5], [Math.cos(a) * 0.66, 4.15, Math.sin(a) * 0.66], { s: [0.95, 1.72, 0.95] });
  }
  part(g, 'cone', 0xffd166, [0, 2.52, 0], { s: [0.55, 0.6, 0.55], r: [Math.PI, 0, 0] });
  part(g, 'sphere', 0xfff6d6, [0, 6.02, 0], { s: 0.2 });
  return g;
}

export function makeFireworks() {
  const g = group('fireworks');
  part(g, 'box', 0x6b5a8c, [0, 0.2, 0], { s: [1.4, 0.4, 1.4] });
  for (const [x, z, c] of [[-0.36, 0.3, 0xff6b6b], [0.34, 0.34, 0x6cb8ff], [0, -0.3, 0xffd166]]) {
    part(g, 'cyl', 0xdfe6ec, [x, 0.6, z], { s: [0.16, 0.5, 0.16] });
    part(g, 'cone', c, [x, 1.0, z], { s: [0.16, 0.4, 0.16] });
  }
  part(g, 'cyl', 0xfff7ea, [0, 1.5, 0], { s: [0.05, 2.4, 0.05] });
  for (const [y, c, r] of [[2.7, 0xff6b6b, 0.5], [2.7, 0xffd166, 0.34], [3.25, 0x6cb8ff, 0.42]]) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      part(g, 'sphere', c, [Math.cos(a) * r, y + Math.sin(a * 2) * 0.12, Math.sin(a) * r * 0.35], { s: 0.09, emissive: c, emissiveIntensity: 0.35 });
    }
  }
  part(g, 'octa', 0xffe066, [0, 2.95, 0], { s: [0.22, 0.3, 0.14], emissive: 0xffd166, emissiveIntensity: 0.6 });
  return g;
}

// ================================================================ 二、果园花园（14）
function fruitTree(fruitColor, leafA = C.leaf1, leafB = C.leaf2, leafC = C.leaf3) {
  const g = group('fruitTree');
  part(g, 'cyl', C.trunk, [0, 1.0, 0], { s: [0.26, 2.0, 0.26] });
  part(g, 'cyl', C.trunkDark, [0.2, 0.16, 0.05], { s: [0.11, 0.46, 0.11], r: [0, 0, -0.5] });
  part(g, 'ico', leafA, [0, 3.0, 0], { s: 1.4 });
  part(g, 'ico', leafC, [0.95, 2.55, 0.2], { s: 0.9 });
  part(g, 'ico', leafB, [-0.9, 2.65, -0.15], { s: 0.94 });
  part(g, 'ico', leafC, [0.15, 3.85, 0.05], { s: 0.82 });
  const spots = [[0.8, 2.55, 0.98], [-0.72, 2.8, 0.95], [1.2, 3.0, 0.3], [-1.12, 2.5, 0.4], [0.4, 3.5, 0.86], [-0.3, 2.2, 1.32], [0.25, 2.95, 1.45]];
  for (const [x, y, z] of spots) {
    part(g, 'sphere', fruitColor, [x, y, z], { s: [0.17, 0.19, 0.17] });
    part(g, 'sphere', 0x7bc96b, [x + 0.05, y + 0.17, z], { s: [0.07, 0.03, 0.05], r: [0, 0, -0.5] });
  }
  return g;
}
export function makePearTree() { return fruitTree(0xc8e06a, 0x86d97a, 0x6fcf6a, 0x9fe28a); }
export function makePeachTree() { return fruitTree(0xffa6b8, 0x7fd27a, 0x66c46a, 0x99dd88); }
export function makeCherryTree() {
  const g = fruitTree(0xe84a5f, 0x6fcf6a, 0x57bb63, 0x8fe07c);
  for (const [x, y, z] of [[0.55, 2.2, 1.15], [-0.6, 2.35, 1.05], [1.0, 3.2, 0.75]]) part(g, 'sphere', 0xe84a5f, [x, y, z], { s: 0.14 });
  return g;
}
export function makeLemonTree() { return fruitTree(0xffe066, 0x86d97a, 0x6fcf6a, 0xa8e58f); }

export function makeGrapeTrellis() {
  const g = group('grape trellis');
  const wood = 0xc98f5a, dark = 0xa8723f;
  for (const x of [-1.3, 1.3]) {
    part(g, 'box', dark, [x, 0.1, 0], { s: [0.24, 0.2, 0.24] });
    part(g, 'box', wood, [x, 1.05, 0], { s: [0.16, 1.9, 0.16] });
  }
  for (const y of [1.55, 1.95]) part(g, 'box', wood, [0, y, 0], { s: [2.9, 0.1, 0.12] });
  for (let i = -2; i <= 2; i++) {
    part(g, 'ico', i % 2 ? 0x6fcf6a : 0x57bb63, [i * 0.58, 2.02, 0.06], { s: [0.42, 0.26, 0.34] });
    part(g, 'ico', i % 2 ? 0x86d97a : 0x74cf6a, [i * 0.58, 1.92, -0.1], { s: [0.36, 0.24, 0.3] });
  }
  for (const [x, y] of [[-0.9, 1.45], [-0.15, 1.38], [0.6, 1.46], [1.05, 1.34]]) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 6) * TAU;
      const r = i === 6 ? 0 : 0.12;
      part(g, 'sphere', i % 2 ? 0x9b6fd6 : 0x7d55c0, [x + Math.cos(a) * r, y - (i === 6 ? 0.1 : 0.04), Math.sin(a) * r * 0.6], { s: 0.1 });
    }
  }
  return g;
}

export function makeTomato() {
  const g = group('tomato');
  part(g, 'cyl', C.trunkDark, [0, 0.5, 0], { s: [0.04, 1.0, 0.04] });
  part(g, 'ico', 0x57bb63, [0, 0.62, 0], { s: [0.46, 0.42, 0.42] });
  part(g, 'ico', 0x74cf6a, [0.34, 0.5, 0.16], { s: [0.34, 0.3, 0.32] });
  for (const [x, y, z] of [[0.3, 0.62, 0.42], [-0.34, 0.54, 0.34], [0.06, 0.86, 0.42], [-0.1, 0.42, -0.46], [0.48, 0.38, -0.2]]) {
    part(g, 'sphere', 0xff5a4d, [x, y, z], { s: [0.17, 0.16, 0.17] });
    part(g, 'sphere', 0x4caf6e, [x, y + 0.15, z], { s: [0.1, 0.04, 0.1] });
  }
  return g;
}

export function makeCorn() {
  const g = group('corn');
  for (const [x, z, h] of [[0, 0, 2.1], [0.42, 0.2, 1.75], [-0.36, -0.16, 1.6]]) {
    part(g, 'cyl', 0x7dd87d, [x, h / 2, z], { s: [0.055, h, 0.055] });
    part(g, 'capsule', 0xffe066, [x + 0.1, h * 0.62, z + 0.06], { s: [0.11, 0.2, 0.11], r: [0.2, 0, -0.35] });
    for (let i = 0; i < 3; i++) {
      part(g, 'sphere', 0x57bb63, [x + (i - 1) * 0.1, h * (0.35 + i * 0.16), z + 0.08], { s: [0.07, 0.34, 0.16], r: [0.3, 0, (i - 1) * 0.55] });
    }
    part(g, 'cone', 0xd9c26a, [x, h + 0.14, z], { s: [0.06, 0.3, 0.06] });
  }
  return g;
}

export function makePotato() {
  const g = group('potato');
  part(g, 'sphere', 0x9c7a54, [0, 0.12, 0], { s: [0.7, 0.24, 0.56] });
  for (const [x, y, z] of [[0.2, 0.24, 0.1], [-0.24, 0.22, 0.14], [0.02, 0.3, -0.2]]) {
    part(g, 'ico', 0x74cf6a, [x, y + 0.14, z], { s: [0.24, 0.2, 0.22] });
  }
  for (const [x, z] of [[0.32, 0.3], [-0.36, 0.24], [0.04, 0.4], [-0.06, -0.36]]) {
    part(g, 'sphere', 0xc9a06a, [x, 0.16, z], { s: [0.16, 0.12, 0.14] });
  }
  return g;
}

export function makeSunflower() {
  const g = group('sunflower');
  for (const [x, z, h] of [[0, 0, 2.0], [0.36, 0.16, 1.62], [-0.32, -0.1, 1.5]]) {
    part(g, 'cyl', 0x4caf6e, [x, h / 2, z], { s: [0.055, h, 0.055] });
    part(g, 'sphere', 0x6fcf6a, [x + 0.14, h * 0.45, z], { s: [0.2, 0.05, 0.12], r: [0, 0, 0.5] });
    part(g, 'sphere', 0x57bb63, [x - 0.14, h * 0.62, z], { s: [0.18, 0.05, 0.1], r: [0, 0, -0.5] });
    part(g, 'sphere', 0xffd166, [x, h + 0.12, z], { s: [0.34, 0.12, 0.34] });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      part(g, 'sphere', 0xffc93d, [x + Math.cos(a) * 0.3, h + 0.14, z + Math.sin(a) * 0.3], { s: [0.15, 0.06, 0.11], r: [0, -a, 0] });
    }
    part(g, 'sphere', 0x8a5a3a, [x, h + 0.17, z], { s: [0.2, 0.1, 0.2] });
  }
  return g;
}

export function makeRose() {
  const g = group('rose');
  part(g, 'ico', 0x57bb63, [0, 0.42, 0], { s: 0.56 });
  part(g, 'ico', 0x74cf6a, [0.42, 0.34, 0.2], { s: 0.38 });
  part(g, 'ico', 0x6fcf6a, [-0.4, 0.34, -0.14], { s: 0.36 });
  for (const [x, y, z, c] of [[0.1, 0.86, 0.32, 0xff5a7a], [-0.3, 0.72, 0.34, 0xff8fb5], [0.42, 0.62, 0.24, 0xff6b8e], [-0.05, 0.62, -0.46, 0xffa6c8], [0.2, 0.76, -0.2, 0xff5a7a]]) {
    part(g, 'sphere', c, [x, y, z], { s: [0.16, 0.14, 0.16] });
    part(g, 'sphere', 0xfff0b3, [x, y + 0.07, z], { s: 0.05 });
  }
  return g;
}

export function makeTulip() {
  const g = group('tulip');
  for (const [x, z, c, h] of [[-0.3, 0.06, 0xff6b6b, 0.82], [0.02, -0.12, 0xffd166, 0.94], [0.34, 0.1, 0xff9ec4, 0.78]]) {
    part(g, 'cyl', 0x4caf6e, [x, h / 2, z], { s: [0.045, h, 0.045] });
    part(g, 'sphere', 0x6fcf6a, [x + 0.1, h * 0.36, z], { s: [0.16, 0.05, 0.08], r: [0, 0, 0.6] });
    part(g, 'sphere', c, [x, h + 0.12, z], { s: [0.17, 0.22, 0.17] });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      part(g, 'sphere', c, [x + Math.cos(a) * 0.08, h + 0.26, z + Math.sin(a) * 0.08], { s: [0.09, 0.14, 0.09] });
    }
  }
  return g;
}

export function makeWateringCan() {
  const g = group('watering can');
  const body = 0x5fb8a0, dark = 0x3f9682;
  part(g, 'cyl', body, [0, 0.32, 0], { s: [0.36, 0.56, 0.36] });
  part(g, 'cyl', dark, [0, 0.6, 0], { s: [0.4, 0.07, 0.4] });
  part(g, 'torus', dark, [0, 0.38, 0], { s: [0.36, 0.36, 0.36], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', body, [0.46, 0.5, 0], { s: [0.09, 0.6, 0.09], r: [0, 0, -0.85] });
  part(g, 'cone', 0xffd166, [0.78, 0.76, 0], { s: [0.16, 0.24, 0.16], r: [0, 0, -0.85] });
  part(g, 'torus', dark, [-0.4, 0.46, 0], { s: 0.28, r: [0, 0, 0.2] });
  for (const [x, y, z] of [[0.94, 0.56, 0.1], [1.02, 0.42, -0.06], [0.88, 0.42, 0.16]]) part(g, 'sphere', 0x8fd8ff, [x, y, z], { s: [0.055, 0.08, 0.055] });
  return g;
}

export function makeScarecrow() {
  const g = group('scarecrow');
  part(g, 'cyl', 0xa8723f, [0, 1.0, 0], { s: [0.07, 2.0, 0.07] });
  part(g, 'box', 0xa8723f, [0, 1.55, 0], { s: [1.9, 0.1, 0.1] });
  part(g, 'box', 0xff9a52, [0, 1.42, 0.02], { s: [0.78, 0.7, 0.36] });
  part(g, 'box', 0x6cb8ff, [0, 1.42, 0.22], { s: [0.16, 0.5, 0.06] });
  part(g, 'box', 0x6cb8ff, [0.24, 1.42, 0.22], { s: [0.16, 0.5, 0.06] });
  for (const sx of [-1, 1]) {
    part(g, 'cone', 0xffd166, [sx * 0.98, 1.55, 0], { s: [0.12, 0.34, 0.12], r: [0, 0, sx * Math.PI / 2] });
    part(g, 'cone', 0xffd166, [sx * 0.42, 1.1, 0], { s: [0.1, 0.26, 0.1], r: [0, 0, sx * 2.6] });
  }
  part(g, 'sphere', 0xffe0b8, [0, 2.02, 0], { s: [0.32, 0.34, 0.3] });
  for (const sx of [-1, 1]) part(g, 'sphere', 0x2f2a2c, [sx * 0.11, 2.06, 0.28], { s: 0.045 });
  part(g, 'cone', 0x8a5a3a, [0, 2.34, 0], { s: [0.34, 0.3, 0.34] });
  part(g, 'cyl', 0xffd166, [0, 2.26, 0], { s: [0.52, 0.06, 0.52] });
  part(g, 'box', 0xff6b6b, [0.2, 2.4, 0.05], { s: [0.14, 0.14, 0.06] });
  return g;
}

export function makeWell() {
  const g = group('well');
  const stone = 0xc9c2b8, dark = 0xa89f92, wood = 0xb0723f;
  part(g, 'cyl', stone, [0, 0.42, 0], { s: [1.15, 0.84, 1.15] });
  part(g, 'cyl', dark, [0, 0.86, 0], { s: [1.22, 0.14, 1.22] });
  part(g, 'cyl', 0x4fa8d8, [0, 0.8, 0], { s: [0.9, 0.06, 0.9], emissive: 0x3f98c8, emissiveIntensity: 0.2 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    part(g, 'box', i % 2 ? stone : dark, [Math.cos(a) * 1.02, 0.42, Math.sin(a) * 1.02], { s: [0.34, 0.78, 0.2], r: [0, -a, 0] });
  }
  for (const x of [-1.05, 1.05]) part(g, 'box', wood, [x, 1.55, 0], { s: [0.16, 1.5, 0.16] });
  part(g, 'cyl', 0x8a5a3a, [0, 2.1, 0], { s: [0.1, 2.3, 0.1], r: [0, 0, Math.PI / 2] });
  part(g, 'cone4', 0xc9564a, [0, 2.75, 0], { s: [1.65, 0.9, 1.35], r: [0, Math.PI / 4, 0] });
  part(g, 'cyl', 0x8a5a3a, [0.42, 1.55, 0], { s: [0.025, 1.0, 0.025] });
  part(g, 'cyl', 0xb0723f, [0.42, 1.0, 0], { s: [0.2, 0.3, 0.2] });
  part(g, 'torusThin', 0x6f7b88, [0.42, 1.16, 0], { s: 0.2, r: [Math.PI / 2, 0, 0] });
  return g;
}

// ================================================================ 三、动物乐园（10）
export function makeGiraffe() {
  const g = group('giraffe');
  const yellow = 0xffd166, brown = 0xc98a3a, cream = 0xfff1c9;
  part(g, 'box', yellow, [0, 1.35, 0], { s: [0.72, 0.72, 1.4] });
  part(g, 'sphere', yellow, [0, 1.38, 0.62], { s: [0.46, 0.48, 0.44] });
  part(g, 'box', yellow, [0, 2.2, 0.78], { s: [0.42, 1.3, 0.42], r: [-0.18, 0, 0] });
  part(g, 'sphere', yellow, [0, 2.92, 0.96], { s: [0.34, 0.32, 0.46] });
  part(g, 'sphere', cream, [0, 2.82, 1.3], { s: [0.24, 0.2, 0.24] });
  for (const sx of [-1, 1]) {
    part(g, 'cyl', brown, [sx * 0.14, 3.24, 0.9], { s: [0.04, 0.26, 0.04] });
    part(g, 'sphere', brown, [sx * 0.14, 3.38, 0.9], { s: 0.07 });
    part(g, 'cone', yellow, [sx * 0.3, 3.12, 0.84], { s: [0.08, 0.2, 0.08], r: [0, 0, sx * 0.7] });
    part(g, 'sphere', 0x2f2a2c, [sx * 0.22, 2.98, 1.3], { s: 0.06 });
  }
  for (const [x, y, z] of [[0.37, 1.5, 0.3], [-0.37, 1.2, -0.2], [0.37, 1.1, -0.5], [-0.37, 1.55, 0.55], [0.22, 2.5, 0.86], [-0.22, 2.2, 0.76], [0.2, 1.75, -0.6]]) {
    part(g, 'sphere', brown, [x, y, z], { s: [0.17, 0.19, 0.17] });
  }
  legs4(g, yellow, 0.26, 0.52, 0.55, 1.1, 0.13);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(g, 'cyl', brown, [sx * 0.26, 0.08, sz * 0.52], { s: [0.15, 0.16, 0.15] });
  part(g, 'cyl', brown, [0, 1.3, -0.78], { s: [0.05, 0.6, 0.05], r: [0.5, 0, 0] });
  part(g, 'sphere', brown, [0, 1.0, -0.98], { s: 0.1 });
  return g;
}

export function makeZebra() {
  const g = group('zebra');
  const white = 0xfffaf2, black = 0x3a3335;
  part(g, 'box', white, [0, 1.05, 0], { s: [0.6, 0.62, 1.3] });
  part(g, 'sphere', white, [0, 1.08, 0.58], { s: [0.38, 0.42, 0.4] });
  part(g, 'box', white, [0, 1.5, 0.84], { s: [0.3, 0.5, 0.34], r: [0.45, 0, 0] });
  part(g, 'sphere', white, [0, 1.82, 1.06], { s: [0.26, 0.26, 0.36] });
  part(g, 'sphere', 0xd9c9c0, [0, 1.72, 1.34], { s: [0.18, 0.16, 0.16] });
  for (const sx of [-1, 1]) {
    part(g, 'cone', white, [sx * 0.14, 2.08, 0.94], { s: [0.07, 0.22, 0.07] });
    part(g, 'sphere', 0x2f2a2c, [sx * 0.18, 1.88, 1.28], { s: 0.05 });
  }
  for (const z of [-0.45, -0.2, 0.05, 0.3, 0.52]) {
    part(g, 'box', black, [0, 1.16, z], { s: [0.64, 0.22, 0.1] });
    part(g, 'box', black, [0, 0.94, z + 0.06], { s: [0.64, 0.12, 0.08] });
  }
  for (let i = 0; i < 5; i++) part(g, 'box', black, [0, 1.86 - i * 0.12, 0.86 - i * 0.04], { s: [0.1, 0.22, 0.16] });
  legs4(g, white, 0.2, 0.42, 0.42, 0.84, 0.14);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    part(g, 'cyl', black, [sx * 0.2, 0.3, sz * 0.42], { s: [0.15, 0.14, 0.15] });
    part(g, 'cyl', black, [sx * 0.2, 0.06, sz * 0.42], { s: [0.16, 0.12, 0.16] });
  }
  part(g, 'cyl', black, [0, 1.0, -0.78], { s: [0.045, 0.5, 0.045], r: [0.5, 0, 0] });
  part(g, 'sphere', black, [0, 0.74, -0.92], { s: 0.09 });
  return g;
}

export function makeHippo() {
  const g = group('hippo');
  const body = 0x9c8fc4, dark = 0x7f72aa, pink = 0xffb3c8;
  part(g, 'sphere', body, [0, 0.85, 0], { s: [0.95, 0.72, 1.25] });
  part(g, 'sphere', body, [0, 0.92, 0.98], { s: [0.62, 0.58, 0.6] });
  part(g, 'sphere', 0xc9b8e0, [0, 0.72, 1.42], { s: [0.5, 0.34, 0.36] });
  for (const sx of [-1, 1]) {
    part(g, 'sphere', pink, [sx * 0.2, 0.86, 1.72], { s: [0.1, 0.08, 0.06] });
    part(g, 'sphere', 0x2f2a2c, [sx * 0.34, 1.14, 1.3], { s: 0.07 });
    part(g, 'sphere', body, [sx * 0.36, 1.48, 0.86], { s: [0.14, 0.14, 0.1] });
  }
  part(g, 'sphere', 0x8a7cb4, [0, 1.1, 0.3], { s: [0.9, 0.5, 0.9] });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(g, 'cyl', dark, [sx * 0.52, 0.26, sz * 0.62], { s: [0.24, 0.52, 0.24] });
  return g;
}

export function makeKangaroo() {
  const g = group('kangaroo');
  const fur = 0xc98a5a, light = 0xf0c9a0, dark = 0x8f5f3d;
  part(g, 'sphere', fur, [0, 1.0, 0], { s: [0.46, 0.62, 0.52] });
  part(g, 'sphere', light, [0, 0.95, 0.38], { s: [0.32, 0.42, 0.24] });
  part(g, 'sphere', fur, [0, 1.76, 0.18], { s: [0.3, 0.32, 0.34] });
  part(g, 'box', fur, [0, 1.62, 0.46], { s: [0.24, 0.22, 0.34] });
  part(g, 'sphere', dark, [0, 1.68, 0.64], { s: [0.09, 0.07, 0.06] });
  for (const sx of [-1, 1]) {
    part(g, 'cone', fur, [sx * 0.18, 2.14, 0.1], { s: [0.09, 0.32, 0.09], r: [0, 0, -sx * 0.15] });
    part(g, 'sphere', light, [sx * 0.18, 2.1, 0.16], { s: [0.05, 0.1, 0.03] });
    part(g, 'sphere', 0x2f2a2c, [sx * 0.16, 1.82, 0.44], { s: 0.055 });
    part(g, 'box', fur, [sx * 0.22, 1.16, 0.3], { s: [0.14, 0.42, 0.16], r: [0.4, 0, 0] });
  }
  // 尾巴与后腿
  part(g, 'cyl', fur, [0, 0.42, -0.78], { s: [0.13, 1.4, 0.13], r: [1.1, 0, 0] });
  part(g, 'cyl', dark, [0, 0.2, -1.42], { s: [0.1, 0.36, 0.1], r: [1.1, 0, 0] });
  for (const sx of [-1, 1]) {
    part(g, 'sphere', fur, [sx * 0.28, 0.55, 0.02], { s: [0.24, 0.36, 0.3] });
    part(g, 'box', fur, [sx * 0.28, 0.14, 0.26], { s: [0.2, 0.16, 0.62] });
  }
  part(g, 'sphere', fur, [0, 0.5, -0.5], { s: [0.3, 0.26, 0.3] });
  return g;
}

export function makeKoala() {
  const g = group('koala');
  const grey = 0xb8c0cc, light = 0xe6ecf2, dark = 0x3a3335;
  part(g, 'cyl', 0xb07a4f, [0, 0.5, 0], { s: [0.3, 1.0, 0.3] });
  part(g, 'ico', 0x74cf6a, [0, 1.18, 0], { s: 0.5 });
  part(g, 'sphere', grey, [0, 1.86, 0.06], { s: [0.46, 0.52, 0.42] });
  part(g, 'sphere', grey, [0, 2.36, 0.18], { s: [0.4, 0.36, 0.36] });
  for (const sx of [-1, 1]) {
    part(g, 'sphere', grey, [sx * 0.34, 2.58, 0.12], { s: [0.2, 0.2, 0.1] });
    part(g, 'sphere', light, [sx * 0.34, 2.58, 0.2], { s: [0.12, 0.12, 0.05] });
    part(g, 'sphere', 0x2f2a2c, [sx * 0.16, 2.44, 0.5], { s: 0.06 });
    part(g, 'box', grey, [sx * 0.3, 1.92, 0.34], { s: [0.16, 0.34, 0.16], r: [0.5, 0, 0] });
    part(g, 'sphere', grey, [sx * 0.2, 1.44, 0.18], { s: [0.16, 0.26, 0.2] });
  }
  part(g, 'sphere', dark, [0, 2.3, 0.52], { s: [0.14, 0.18, 0.12] });
  return g;
}

export function makePenguin() {
  const g = group('penguin');
  const black = 0x2f3644, white = 0xfffaf2, orange = 0xffa64d;
  part(g, 'sphere', black, [0, 0.72, 0], { s: [0.46, 0.72, 0.42] });
  part(g, 'sphere', white, [0, 0.66, 0.24], { s: [0.34, 0.56, 0.26] });
  part(g, 'sphere', black, [0, 1.46, 0.02], { s: [0.34, 0.34, 0.34] });
  part(g, 'sphere', white, [0, 1.42, 0.26], { s: [0.24, 0.24, 0.18] });
  for (const sx of [-1, 1]) {
    part(g, 'sphere', 0x2f2a2c, [sx * 0.12, 1.54, 0.42], { s: 0.055 });
    part(g, 'sphere', 0xffffff, [sx * 0.12 + 0.015, 1.56, 0.46], { s: 0.02 });
    part(g, 'sphere', black, [sx * 0.48, 0.84, 0], { s: [0.1, 0.42, 0.22], r: [0, 0, -sx * 0.35] });
    part(g, 'box', orange, [sx * 0.18, 0.05, 0.16], { s: [0.2, 0.08, 0.34] });
  }
  part(g, 'cone', orange, [0, 1.4, 0.52], { s: [0.1, 0.24, 0.1], r: [Math.PI / 2, 0, 0] });
  return g;
}

export function makeTiger() {
  const g = group('tiger');
  const orange = 0xff9a3c, white = 0xfffaf2, black = 0x3a3335;
  part(g, 'box', orange, [0, 1.0, 0], { s: [0.66, 0.62, 1.34] });
  part(g, 'sphere', orange, [0, 1.04, 0.6], { s: [0.42, 0.44, 0.42] });
  part(g, 'sphere', orange, [0, 1.44, 0.92], { s: [0.36, 0.34, 0.34] });
  part(g, 'sphere', white, [0, 1.36, 1.14], { s: [0.24, 0.18, 0.16] });
  part(g, 'sphere', 0xff6b6b, [0, 1.42, 1.28], { s: [0.07, 0.06, 0.05] });
  for (const sx of [-1, 1]) {
    part(g, 'cone', orange, [sx * 0.24, 1.78, 0.86], { s: [0.11, 0.2, 0.11] });
    part(g, 'sphere', 0x2f2a2c, [sx * 0.16, 1.52, 1.2], { s: 0.055 });
    part(g, 'sphere', white, [sx * 0.2, 1.26, 1.16], { s: [0.14, 0.12, 0.1] });
  }
  for (const z of [-0.5, -0.24, 0.02, 0.28]) {
    part(g, 'box', black, [0, 1.14, z], { s: [0.68, 0.16, 0.1] });
    part(g, 'box', black, [0, 0.92, z + 0.06], { s: [0.68, 0.1, 0.08] });
  }
  part(g, 'box', black, [0, 1.6, 0.94], { s: [0.1, 0.1, 0.34] });
  for (const sx of [-1, 1]) part(g, 'box', black, [sx * 0.14, 1.68, 0.94], { s: [0.08, 0.1, 0.3] });
  legs4(g, orange, 0.22, 0.44, 0.38, 0.76, 0.16);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(g, 'sphere', white, [sx * 0.22, 0.08, sz * 0.44], { s: [0.14, 0.1, 0.16] });
  part(g, 'cyl', orange, [0, 1.12, -0.8], { s: [0.08, 0.6, 0.08], r: [0.9, 0, 0] });
  for (const y of [1.24, 1.06, 0.9]) part(g, 'cyl', black, [0, y, -0.86 - (1.24 - y) * 0.5], { s: [0.085, 0.06, 0.085], r: [0.9, 0, 0] });
  return g;
}

export function makeCamel() {
  const g = group('camel');
  const tan = 0xe0b06a, dark = 0xb98a4a, cream = 0xffe6b8;
  part(g, 'sphere', tan, [0, 1.42, 0], { s: [0.62, 0.62, 1.1] });
  for (const z of [-0.28, 0.32]) part(g, 'sphere', tan, [0, 2.0, z], { s: [0.44, 0.44, 0.46] });
  part(g, 'box', tan, [0, 1.72, 0.86], { s: [0.38, 0.9, 0.36], r: [0.32, 0, 0] });
  part(g, 'sphere', tan, [0, 2.22, 1.16], { s: [0.3, 0.28, 0.42] });
  part(g, 'sphere', cream, [0, 2.14, 1.5], { s: [0.2, 0.17, 0.18] });
  for (const sx of [-1, 1]) {
    part(g, 'cone', tan, [sx * 0.18, 2.46, 1.02], { s: [0.07, 0.16, 0.07] });
    part(g, 'sphere', 0x2f2a2c, [sx * 0.18, 2.28, 1.44], { s: 0.05 });
  }
  legs4(g, tan, 0.3, 0.62, 0.62, 1.24, 0.15);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(g, 'sphere', dark, [sx * 0.3, 0.07, sz * 0.62], { s: [0.18, 0.09, 0.2] });
  part(g, 'cyl', dark, [0, 1.5, -1.0], { s: [0.05, 0.5, 0.05], r: [0.4, 0, 0] });
  part(g, 'sphere', dark, [0, 1.24, -1.14], { s: 0.09 });
  return g;
}

export function makePeacock() {
  const g = group('peacock');
  const blue = 0x3f8fe0, deep = 0x2f6fc4, green = 0x3fbf8f, gold = 0xffd166;
  // 扇形尾羽
  for (let i = 0; i < 11; i++) {
    const a = -1.05 + i * 0.21;
    const x = Math.sin(a) * 1.15, y = 1.35 + Math.cos(a) * 1.05;
    part(g, 'sphere', i % 2 ? green : 0x57d0a0, [x, y, -0.3 - Math.abs(x) * 0.16], { s: [0.2, 0.42, 0.08], r: [0.1, 0, -a] });
    part(g, 'sphere', blue, [x * 1.22, 1.35 + Math.cos(a) * 1.28, -0.44 - Math.abs(x) * 0.18], { s: [0.1, 0.14, 0.06], r: [0.1, 0, -a] });
    part(g, 'sphere', gold, [x * 1.3, 1.35 + Math.cos(a) * 1.36, -0.5 - Math.abs(x) * 0.19], { s: 0.045 });
  }
  part(g, 'sphere', blue, [0, 0.86, 0.08], { s: [0.34, 0.48, 0.36] });
  part(g, 'sphere', blue, [0, 1.38, 0.24], { s: [0.2, 0.22, 0.24] });
  part(g, 'cone', gold, [0, 1.34, 0.52], { s: [0.08, 0.22, 0.08], r: [Math.PI / 2, 0, 0] });
  for (const sx of [-1, 1]) {
    part(g, 'sphere', 0x2f2a2c, [sx * 0.11, 1.44, 0.4], { s: 0.045 });
    part(g, 'cone', blue, [sx * 0.1, 1.66, 0.22], { s: [0.04, 0.2, 0.04] });
    part(g, 'cyl', 0xd9a56b, [sx * 0.14, 0.24, 0.04], { s: [0.04, 0.48, 0.04] });
  }
  for (const sx of [-1, 1]) part(g, 'box', 0xd9a56b, [sx * 0.2, 0.03, 0.1], { s: [0.16, 0.06, 0.3] });
  return g;
}

export function makeParrot() {
  const g = group('parrot');
  const red = 0xff5a4d, blue = 0x4a90e2, yellow = 0xffd166, green = 0x57bb63;
  // 栖木架
  part(g, 'cyl', 0x8f5f3d, [0, 0.06, 0], { s: [0.32, 0.12, 0.32] });
  part(g, 'cyl', 0xa8723f, [0, 0.7, 0], { s: [0.05, 1.4, 0.05] });
  part(g, 'cyl', 0xa8723f, [0, 1.38, 0], { s: [0.04, 1.1, 0.04], r: [0, 0, Math.PI / 2] });
  // 鹦鹉
  part(g, 'sphere', red, [0, 1.86, 0], { s: [0.28, 0.4, 0.28] });
  part(g, 'sphere', red, [0, 2.34, 0.08], { s: [0.24, 0.24, 0.24] });
  part(g, 'sphere', yellow, [0, 2.38, 0.3], { s: [0.1, 0.1, 0.1] });
  part(g, 'cone', 0x3a3335, [0, 2.3, 0.38], { s: [0.07, 0.16, 0.07], r: [Math.PI / 2, 0, 0] });
  for (const sx of [-1, 1]) {
    part(g, 'sphere', 0xffffff, [sx * 0.11, 2.42, 0.26], { s: 0.06 });
    part(g, 'sphere', 0x2f2a2c, [sx * 0.11, 2.42, 0.31], { s: 0.035 });
    part(g, 'sphere', blue, [sx * 0.3, 1.86, 0], { s: [0.08, 0.3, 0.2], r: [0, 0, -sx * 0.3] });
    part(g, 'cyl', 0x3a3335, [sx * 0.1, 1.44, 0], { s: [0.035, 0.14, 0.035] });
    part(g, 'box', 0x3a3335, [sx * 0.1, 1.4, 0.05], { s: [0.12, 0.05, 0.18] });
  }
  part(g, 'sphere', green, [0, 1.66, -0.2], { s: [0.14, 0.26, 0.14], r: [0.4, 0, 0] });
  part(g, 'sphere', blue, [0, 1.42, -0.36], { s: [0.1, 0.3, 0.1], r: [0.6, 0, 0] });
  part(g, 'sphere', yellow, [0, 1.24, -0.48], { s: [0.08, 0.24, 0.08], r: [0.7, 0, 0] });
  return g;
}

// ================================================================ 四、阳光沙滩（9）
export function makeBeach() {
  const g = group('beach');
  // 湖面波纹与浪花（地面沙地/湖水由 world.js 绘制，这里只做可点击的浅浪 + 木栈桥）
  const foam = 0xffffff;
  for (const [x, z, rx, rz] of [[-3.6, 1.6, 1.5, 0.36], [2.4, -2.0, 1.7, 0.34], [3.2, 2.0, 1.2, 0.3], [-1.6, -2.6, 1.4, 0.3], [0.2, 0.4, 1.8, 0.36]]) {
    part(g, 'torusThin', foam, [x, 0.02, z], { s: [rx, rz, 0.24], r: [-Math.PI / 2, 0, 0.2] });
  }
  // 小木栈桥（从东岸伸进湖里）
  for (let i = 0; i < 6; i++) part(g, 'box', i % 2 ? 0xd9a56b : 0xc98f5a, [5.6 + i * 0.62, 0.16, 0], { s: [0.56, 0.1, 1.1] });
  for (const z of [-0.46, 0.46]) for (const x of [5.8, 8.4]) part(g, 'cyl', 0x8f5f3d, [x, 0.28, z], { s: [0.08, 0.56, 0.08] });
  for (const z of [-0.5, 0.5]) part(g, 'box', 0xa8723f, [7.0, 0.56, z], { s: [3.0, 0.08, 0.08] });
  return g;
}

export function makeShell() {
  const g = group('shell');
  part(g, 'sphere', 0xffd9e4, [0, 0.06, 0], { s: [0.34, 0.12, 0.3] });
  for (let i = 0; i < 5; i++) {
    const a = -0.8 + i * 0.4;
    part(g, 'sphere', i % 2 ? 0xffc6dd : 0xffe9f0, [Math.sin(a) * 0.22, 0.14, Math.cos(a) * 0.16], { s: [0.07, 0.12, 0.2], r: [0.5, -a, 0] });
  }
  part(g, 'sphere', 0xfff6e0, [0, 0.04, -0.16], { s: [0.14, 0.08, 0.1] });
  part(g, 'sphere', 0xfff1d6, [0.32, 0.05, 0.16], { s: 0.08 });
  part(g, 'sphere', 0xffb3d1, [-0.34, 0.04, 0.1], { s: 0.07 });
  return g;
}

export function makeStarfish() {
  const g = group('starfish');
  const c = 0xff9a4a, c2 = 0xffb86b;
  part(g, 'sphere', c, [0, 0.06, 0], { s: [0.26, 0.1, 0.26] });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    part(g, 'sphere', i % 2 ? c : c2, [Math.cos(a) * 0.3, 0.06, Math.sin(a) * 0.3], { s: [0.13, 0.09, 0.3], r: [0, -a + Math.PI / 2, 0] });
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    part(g, 'sphere', 0xffe6b8, [Math.cos(a) * 0.16, 0.15, Math.sin(a) * 0.16], { s: 0.045 });
  }
  part(g, 'sphere', 0xffe6b8, [0, 0.16, 0], { s: 0.06 });
  return g;
}

export function makeCrab() {
  const g = group('crab');
  const red = 0xff5a4d, dark = 0xd9483f;
  part(g, 'sphere', red, [0, 0.28, 0], { s: [0.5, 0.28, 0.38] });
  part(g, 'sphere', 0xff8a7a, [0, 0.36, 0.14], { s: [0.34, 0.2, 0.26] });
  for (const sx of [-1, 1]) {
    part(g, 'cyl', red, [sx * 0.14, 0.56, 0.2], { s: [0.03, 0.26, 0.03] });
    part(g, 'sphere', 0xffffff, [sx * 0.14, 0.7, 0.22], { s: 0.08 });
    part(g, 'sphere', 0x2f2a2c, [sx * 0.14, 0.71, 0.28], { s: 0.04 });
    // 大钳子
    part(g, 'cyl', red, [sx * 0.52, 0.36, 0.12], { s: [0.07, 0.4, 0.07], r: [0, 0, sx * 1.1] });
    part(g, 'sphere', dark, [sx * 0.74, 0.48, 0.16], { s: [0.2, 0.15, 0.14] });
    part(g, 'sphere', red, [sx * 0.78, 0.6, 0.16], { s: [0.14, 0.1, 0.1] });
    // 腿
    for (let i = 0; i < 3; i++) part(g, 'cyl', dark, [sx * (0.4 + i * 0.06), 0.14, -0.12 - i * 0.1], { s: [0.035, 0.32, 0.035], r: [0.5, 0, sx * 0.9] });
  }
  smile(g, 0.3, 0.4, 0.05);
  return g;
}

export function makeSeagull() {
  const g = group('seagull');
  const white = 0xfffaf2, grey = 0xb8c4d0, yellow = 0xffa64d;
  // 小木桩
  part(g, 'cyl', 0x8f5f3d, [0, 0.34, 0], { s: [0.16, 0.68, 0.16] });
  part(g, 'cyl', 0xa8723f, [0, 0.7, 0], { s: [0.2, 0.08, 0.2] });
  part(g, 'sphere', white, [0, 1.16, 0], { s: [0.26, 0.3, 0.4] });
  part(g, 'sphere', white, [0, 1.46, 0.26], { s: [0.18, 0.18, 0.18] });
  part(g, 'cone', yellow, [0, 1.42, 0.48], { s: [0.07, 0.22, 0.07], r: [Math.PI / 2, 0, 0] });
  for (const sx of [-1, 1]) {
    part(g, 'sphere', 0x2f2a2c, [sx * 0.1, 1.5, 0.38], { s: 0.04 });
    part(g, 'sphere', grey, [sx * 0.3, 1.2, -0.04], { s: [0.1, 0.2, 0.36], r: [0, 0, -sx * 0.5] });
    part(g, 'sphere', 0x3a3335, [sx * 0.36, 1.14, -0.24], { s: [0.08, 0.12, 0.2], r: [0, 0, -sx * 0.5] });
    part(g, 'cyl', yellow, [sx * 0.08, 0.78, 0], { s: [0.025, 0.18, 0.025] });
  }
  part(g, 'sphere', grey, [0, 1.2, -0.4], { s: [0.14, 0.1, 0.26], r: [0.3, 0, 0] });
  return g;
}

export function makeSurfboard() {
  const g = group('surfboard');
  const board = 0xfff1d6, stripe = 0xff6b6b, stripe2 = 0x4a90e2;
  // 插在沙堆上的冲浪板
  part(g, 'sphere', 0xf2ddb0, [0, 0.1, 0], { s: [0.56, 0.16, 0.46] });
  part(g, 'capsule', board, [0, 1.22, 0], { s: [0.3, 0.9, 0.07], r: [0, 0, 0.14] });
  part(g, 'box', stripe, [0.02, 1.24, 0.075], { s: [0.12, 1.5, 0.02], r: [0, 0, 0.14] });
  part(g, 'box', stripe2, [-0.12, 1.24, 0.075], { s: [0.06, 1.5, 0.02], r: [0, 0, 0.14] });
  part(g, 'sphere', 0xffd166, [0.22, 1.86, 0.06], { s: 0.1 });
  return g;
}

export function makeLighthouse() {
  const g = group('lighthouse');
  const red = 0xff6b6b, white = 0xfffaf2, dark = 0x5c6672, glow = 0xffe9a8;
  part(g, 'cyl', 0xb9c2cc, [0, 0.2, 0], { s: [1.5, 0.4, 1.5] });
  for (let i = 0; i < 5; i++) {
    const y = 0.85 + i * 0.86;
    part(g, 'cyl', i % 2 ? white : red, [0, y, 0], { s: [1.05 - i * 0.11, 0.88, 1.05 - i * 0.11] });
  }
  part(g, 'cyl', dark, [0, 5.05, 0], { s: [0.72, 0.16, 0.72] });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    part(g, 'box', dark, [Math.cos(a) * 0.66, 5.36, Math.sin(a) * 0.66], { s: [0.05, 0.44, 0.05] });
  }
  part(g, 'torus', dark, [0, 5.58, 0], { s: 0.68, r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', glow, [0, 5.4, 0], { s: [0.42, 0.6, 0.42], emissive: 0xffd97a, emissiveIntensity: 0.85 });
  part(g, 'cone', red, [0, 6.05, 0], { s: [0.62, 0.62, 0.62] });
  part(g, 'sphere', 0xffd166, [0, 6.4, 0], { s: 0.1 });
  part(g, 'box', 0x6b5a8c, [0, 1.0, 0.92], { s: [0.42, 0.9, 0.16] });
  for (const y of [2.6, 3.6]) part(g, 'box', 0x8fd8ff, [0, y, 0.82], { s: [0.28, 0.4, 0.1], emissive: 0x6cc4ff, emissiveIntensity: 0.4 });
  return g;
}

export function makeSunglasses() {
  const g = group('sunglasses');
  // 小沙台
  part(g, 'sphere', 0xf2ddb0, [0, 0.1, 0], { s: [0.72, 0.2, 0.56] });
  part(g, 'cyl', 0xe6dccf, [0, 0.3, 0], { s: [0.42, 0.14, 0.42] });
  const frame = 0xffd166, lens = 0x3a4a5c;
  for (const sx of [-1, 1]) {
    part(g, 'torus', frame, [sx * 0.26, 0.72, 0], { s: 0.24, r: [0, 0, 0] });
    part(g, 'sphere', lens, [sx * 0.26, 0.72, 0], { s: [0.2, 0.2, 0.05], emissive: 0x6cc4ff, emissiveIntensity: 0.25 });
    part(g, 'box', frame, [sx * 0.5, 0.8, -0.14], { s: [0.06, 0.08, 0.42] });
  }
  part(g, 'box', frame, [0, 0.8, 0], { s: [0.2, 0.07, 0.07] });
  part(g, 'cyl', 0xfff7ea, [0, 0.48, 0], { s: [0.03, 0.24, 0.03] });
  return g;
}

export function makeSpade() {
  const g = group('spade');
  part(g, 'sphere', 0xf2ddb0, [0, 0.1, 0], { s: [0.56, 0.18, 0.46] });
  part(g, 'cyl', 0xffd166, [0.08, 0.62, 0], { s: [0.045, 1.0, 0.045], r: [0, 0, -0.25] });
  part(g, 'torus', 0xff6b6b, [-0.04, 1.12, 0], { s: 0.12, r: [0, 0, 0.25] });
  part(g, 'box', 0x6cb8ff, [0.2, 0.14, 0], { s: [0.28, 0.08, 0.34], r: [0, 0.2, 0] });
  part(g, 'sphere', 0x8fd8ff, [-0.3, 0.06, 0.22], { s: [0.16, 0.08, 0.14] });
  part(g, 'sphere', 0xff8fb5, [0.42, 0.05, 0.24], { s: 0.09 });
  return g;
}

// ================================================================ 五、玩具乐园（4）
export function makePuppet() {
  const g = group('puppet');
  // 小戏台
  const wood = 0xc98f5a, dark = 0xa8723f, red = 0xff6b6b;
  part(g, 'box', dark, [0, 0.12, 0], { s: [1.3, 0.24, 0.7] });
  part(g, 'box', wood, [0, 0.7, -0.28], { s: [1.3, 1.0, 0.1] });
  for (const x of [-0.6, 0.6]) part(g, 'box', wood, [x, 1.15, -0.28], { s: [0.12, 1.0, 0.12] });
  part(g, 'box', red, [0, 1.68, -0.2], { s: [1.42, 0.14, 0.44] });
  for (let i = 0; i < 5; i++) part(g, 'sphere', i % 2 ? 0xffd166 : red, [-0.56 + i * 0.28, 1.56, 0.04], { s: [0.14, 0.16, 0.06] });
  // 手偶（小狐狸）
  const orange = 0xff9a4a, cream = 0xfff1d6;
  part(g, 'sphere', orange, [0.06, 0.68, 0.14], { s: [0.26, 0.36, 0.24] });
  part(g, 'sphere', cream, [0.06, 0.64, 0.32], { s: [0.16, 0.22, 0.1] });
  part(g, 'sphere', orange, [0.06, 1.12, 0.14], { s: [0.24, 0.22, 0.22] });
  for (const sx of [-1, 1]) {
    part(g, 'cone', orange, [0.06 + sx * 0.17, 1.34, 0.12], { s: [0.09, 0.22, 0.09] });
    part(g, 'sphere', 0x2f2a2c, [0.06 + sx * 0.09, 1.16, 0.32], { s: 0.045 });
    part(g, 'sphere', orange, [0.06 + sx * 0.28, 0.8, 0.18], { s: [0.09, 0.2, 0.1], r: [0, 0, -sx * 0.5] });
  }
  part(g, 'sphere', 0x3a3335, [0.06, 1.06, 0.36], { s: 0.05 });
  part(g, 'sphere', cream, [0.06, 1.02, 0.28], { s: [0.14, 0.1, 0.08] });
  return g;
}

export function makeSpinningTop() {
  const g = group('spinning top');
  part(g, 'cyl', 0xffd166, [0, 0.02, 0], { s: [0.5, 0.04, 0.5] });
  part(g, 'cone', 0xff6b6b, [0, 0.3, 0], { s: [0.44, 0.56, 0.44], r: [Math.PI, 0, 0] });
  part(g, 'cyl', 0x6cb8ff, [0, 0.42, 0], { s: [0.42, 0.22, 0.42] });
  part(g, 'cyl', 0xffd166, [0, 0.56, 0], { s: [0.36, 0.08, 0.36] });
  part(g, 'sphere', 0xffd166, [0, 0.6, 0], { s: [0.22, 0.1, 0.22] });
  part(g, 'cyl', 0x7dd87d, [0, 0.86, 0], { s: [0.06, 0.5, 0.06] });
  part(g, 'sphere', 0xff6b6b, [0, 1.14, 0], { s: 0.1 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    part(g, 'sphere', i % 2 ? 0xffffff : 0xffd166, [Math.cos(a) * 0.41, 0.42, Math.sin(a) * 0.41], { s: 0.06 });
  }
  return g;
}

export function makeYoYo() {
  const g = group('yo-yo');
  part(g, 'cyl', 0xe6dccf, [0, 0.06, 0], { s: [0.56, 0.12, 0.56] });
  part(g, 'cyl', 0xff6b6b, [0, 0.36, 0], { s: [0.44, 0.12, 0.44] });
  part(g, 'cyl', 0xffd166, [0, 0.5, 0], { s: [0.44, 0.12, 0.44] });
  part(g, 'cyl', 0x6cb8ff, [0, 0.44, 0], { s: [0.12, 0.3, 0.12] });
  part(g, 'sphere', 0x7dd87d, [0.24, 0.56, 0.24], { s: 0.07 });
  part(g, 'sphere', 0xff8fb5, [-0.24, 0.56, -0.2], { s: 0.07 });
  // 绳圈
  part(g, 'torus', 0xfff7ea, [0, 0.9, 0], { s: 0.36, r: [0.5, 0, 0] });
  part(g, 'cyl', 0xfff7ea, [0, 0.68, 0], { s: [0.025, 0.42, 0.025] });
  return g;
}

export function makeMarble() {
  const g = group('marble');
  part(g, 'torus', 0xffd166, [0, 0.08, 0], { s: 0.62, r: [Math.PI / 2, 0, 0] });
  const cols = [0x6cb8ff, 0xff8fb5, 0x7dd87d, 0xffd166, 0xb39ddb];
  for (const [x, z, c] of [[-0.24, 0.1, cols[0]], [0.2, 0.16, cols[1]], [0.04, -0.22, cols[2]], [0.34, -0.18, cols[3]], [-0.1, -0.32, cols[4]]]) {
    part(g, 'sphere', c, [x, 0.16, z], { s: 0.18 });
    part(g, 'sphere', 0xffffff, [x + 0.05, 0.24, z + 0.05], { s: [0.06, 0.04, 0.05] });
    part(g, 'torusThin', 0xffffff, [x, 0.16, z], { s: 0.17, r: [0.4, 0.6, 0.2] });
  }
  return g;
}
