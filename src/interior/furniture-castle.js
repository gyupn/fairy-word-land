// 城堡（童话城堡一层）新模型：低模、底面 y=0、面向 +Z
import { group, part, TAU } from '../core.js';

/** 王座：高背 + 金边 + 红垫 */
export function makeThrone() {
  const g = group('throne');
  const gold = 0xffd166, red = 0xd94f5c, wood = 0x8a5a3a;
  part(g, 'box', 0xe0d5c5, [0, 0.08, 0], { s: [1.3, 0.16, 1.0] });
  part(g, 'box', wood, [0, 0.5, 0.05], { s: [0.9, 0.5, 0.8] });
  part(g, 'box', red, [0, 0.78, 0.05], { s: [0.8, 0.1, 0.72] });
  part(g, 'box', wood, [0, 1.25, -0.32], { s: [0.9, 1.0, 0.14] });
  part(g, 'box', red, [0, 1.25, -0.24], { s: [0.72, 0.86, 0.06] });
  part(g, 'box', gold, [0, 1.78, -0.32], { s: [1.0, 0.1, 0.18] });
  for (const sx of [-0.38, 0, 0.38]) part(g, 'cone', gold, [sx, 1.92, -0.32], { s: [0.1, 0.2, 0.1] });
  for (const sx of [-1, 1]) {
    part(g, 'box', wood, [sx * 0.48, 0.95, 0.08], { s: [0.14, 0.16, 0.74] });
    part(g, 'sphere', gold, [sx * 0.48, 1.05, 0.42], { s: 0.09 });
    part(g, 'box', gold, [sx * 0.48, 0.66, 0.42], { s: [0.16, 0.5, 0.1] });
  }
  part(g, 'box', red, [0, 0.4, 0.44], { s: [0.6, 0.06, 0.12] });
  return g;
}

/** 国王雕像：底座 + 蓝袍 + 王冠 + 胡子 */
export function makeKingStatue() {
  const g = group('king');
  const gold = 0xffd166, skin = 0xffd9b8, robe = 0x6c8cff, trim = 0xfff4e0;
  part(g, 'cyl', 0xe0d5c5, [0, 0.1, 0], { s: [0.62, 0.2, 0.62] });
  part(g, 'cyl', 0xcfc3b0, [0, 0.24, 0], { s: [0.5, 0.08, 0.5] });
  part(g, 'cyl', robe, [0, 0.66, 0], { s: [0.34, 0.8, 0.34] });
  part(g, 'cyl', trim, [0, 0.34, 0], { s: [0.4, 0.12, 0.4] });
  part(g, 'box', gold, [0, 0.7, 0.3], { s: [0.1, 0.5, 0.04] });
  for (const sx of [-1, 1]) {
    part(g, 'cyl', robe, [sx * 0.36, 0.72, 0], { s: [0.12, 0.5, 0.12], r: [0, 0, sx * 0.3] });
    part(g, 'sphere', skin, [sx * 0.44, 0.95, 0.04], { s: 0.1 });
  }
  part(g, 'sphere', skin, [0, 1.22, 0], { s: [0.28, 0.28, 0.26] });
  part(g, 'box', 0xf7f7f2, [0, 1.06, 0.18], { s: [0.3, 0.18, 0.14] });
  part(g, 'sphere', 0xf7f7f2, [0, 0.98, 0.24], { s: [0.12, 0.14, 0.1] });
  part(g, 'cyl', gold, [0, 1.48, 0], { s: [0.3, 0.1, 0.3] });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    part(g, 'cone', gold, [Math.cos(a) * 0.24, 1.6, Math.sin(a) * 0.24], { s: [0.09, 0.18, 0.09] });
  }
  part(g, 'sphere', 0xff6b6b, [0, 1.56, 0.26], { s: 0.06 });
  return g;
}

/** 王后雕像：底座 + 粉裙 + 长发 + 小王冠 */
export function makeQueenStatue() {
  const g = group('queen');
  const gold = 0xffd166, skin = 0xffd9b8, dress = 0xff8fb5, hair = 0xffc94d;
  part(g, 'cyl', 0xe0d5c5, [0, 0.1, 0], { s: [0.62, 0.2, 0.62] });
  part(g, 'cyl', 0xcfc3b0, [0, 0.24, 0], { s: [0.5, 0.08, 0.5] });
  part(g, 'cone', dress, [0, 0.72, 0], { s: [0.52, 0.9, 0.52] });
  part(g, 'cyl', dress, [0, 1.02, 0], { s: [0.22, 0.36, 0.22] });
  part(g, 'cyl', 0xfff4e0, [0, 0.36, 0], { s: [0.5, 0.08, 0.5] });
  for (const sx of [-1, 1]) {
    part(g, 'cyl', dress, [sx * 0.3, 1.0, 0], { s: [0.1, 0.4, 0.1], r: [0, 0, sx * 0.5] });
    part(g, 'sphere', skin, [sx * 0.4, 1.16, 0.06], { s: 0.09 });
  }
  part(g, 'sphere', skin, [0, 1.34, 0], { s: [0.26, 0.26, 0.24] });
  part(g, 'sphere', hair, [0, 1.42, -0.06], { s: [0.3, 0.26, 0.26] });
  part(g, 'box', hair, [0, 1.16, -0.18], { s: [0.34, 0.4, 0.14] });
  part(g, 'cyl', gold, [0, 1.56, 0], { s: [0.24, 0.08, 0.24] });
  for (let i = 0; i < 3; i++) {
    const a = -0.9 + i * 0.9;
    part(g, 'cone', gold, [Math.sin(a) * 0.18, 1.66, Math.cos(a) * 0.18], { s: [0.08, 0.16, 0.08] });
  }
  part(g, 'sphere', 0xff6b9a, [0, 1.54, 0.22], { s: 0.05 });
  return g;
}

/** 王子玩偶：小号蓝衣 + 披风 + 小王冠 */
export function makePrinceDoll() {
  const g = group('prince');
  const gold = 0xffd166, skin = 0xffd9b8, coat = 0x5b8cff, cape = 0xff6b6b;
  part(g, 'cyl', 0xe0d5c5, [0, 0.05, 0], { s: [0.4, 0.1, 0.4] });
  part(g, 'box', cape, [0, 0.44, -0.14], { s: [0.46, 0.6, 0.1] });
  part(g, 'box', coat, [0, 0.4, 0], { s: [0.34, 0.48, 0.26] });
  part(g, 'box', gold, [0, 0.62, 0.13], { s: [0.36, 0.08, 0.04] });
  for (const sx of [-1, 1]) {
    part(g, 'cyl', coat, [sx * 0.2, 0.46, 0], { s: [0.09, 0.3, 0.09], r: [0, 0, sx * 0.4] });
    part(g, 'sphere', skin, [sx * 0.27, 0.62, 0.04], { s: 0.07 });
    part(g, 'cyl', 0x3f4a66, [sx * 0.1, 0.14, 0], { s: [0.1, 0.22, 0.1] });
  }
  part(g, 'sphere', skin, [0, 0.82, 0], { s: [0.22, 0.22, 0.2] });
  part(g, 'sphere', 0xffc94d, [0, 0.9, -0.03], { s: [0.24, 0.16, 0.22] });
  part(g, 'cyl', gold, [0, 0.98, 0], { s: [0.16, 0.06, 0.16] });
  part(g, 'cone', gold, [0, 1.08, 0], { s: [0.07, 0.14, 0.07] });
  part(g, 'sphere', 0xff6b6b, [0, 0.95, 0.16], { s: 0.04 });
  return g;
}

/** 守宝小龙玩偶：绿身 + 翅膀 + 尾巴 + 角 */
export function makeDragonToy() {
  const g = group('dragon');
  const green = 0x6fd08c, deep = 0x4bb073, belly = 0xfff0b8, gold = 0xffd166;
  part(g, 'sphere', green, [0, 0.42, 0], { s: [0.46, 0.42, 0.56] });
  part(g, 'sphere', belly, [0, 0.36, 0.14], { s: [0.34, 0.32, 0.36] });
  // 头
  part(g, 'sphere', green, [0, 0.78, 0.22], { s: [0.36, 0.32, 0.38] });
  part(g, 'sphere', deep, [0, 0.72, 0.42], { s: [0.22, 0.16, 0.2] });
  for (const sx of [-1, 1]) {
    part(g, 'sphere', 0xffffff, [sx * 0.14, 0.86, 0.36], { s: 0.09 });
    part(g, 'sphere', 0x2f2a2c, [sx * 0.14, 0.86, 0.41], { s: 0.045 });
    part(g, 'cone', gold, [sx * 0.14, 1.0, 0.16], { s: [0.07, 0.16, 0.07], r: [-0.3, 0, 0] });
    // 翅膀
    part(g, 'cone4', deep, [sx * 0.34, 0.58, -0.12], { s: [0.3, 0.12, 0.36], r: [0.3, 0, sx * 0.6] });
    // 脚
    part(g, 'sphere', green, [sx * 0.2, 0.1, 0.12], { s: [0.14, 0.1, 0.2] });
  }
  // 尾巴
  part(g, 'cone', green, [0, 0.34, -0.42], { s: [0.16, 0.5, 0.16], r: [-1.1, 0, 0] });
  part(g, 'sphere', gold, [0, 0.2, -0.66], { s: 0.08 });
  // 背上的小刺
  for (let i = 0; i < 3; i++) part(g, 'cone', gold, [0, 0.64 - i * 0.06, 0.02 - i * 0.16], { s: [0.07, 0.12, 0.07] });
  return g;
}

/** 骑士盔甲：底座 + 头盔（红羽）+ 胸甲 + 肩甲 + 腿甲 */
export function makeKnightArmor() {
  const g = group('knight');
  const steel = 0xc8d2de, dark = 0x9aa8b8, gold = 0xffd166, plume = 0xff6b6b;
  part(g, 'cyl', 0xe0d5c5, [0, 0.08, 0], { s: [0.6, 0.16, 0.6] });
  part(g, 'cyl', 0xcfc3b0, [0, 0.2, 0], { s: [0.46, 0.08, 0.46] });
  for (const sx of [-1, 1]) {
    part(g, 'cyl', steel, [sx * 0.12, 0.44, 0], { s: [0.15, 0.46, 0.15] });
    part(g, 'box', dark, [sx * 0.12, 0.66, 0.06], { s: [0.17, 0.1, 0.16] });
  }
  part(g, 'box', steel, [0, 0.94, 0], { s: [0.46, 0.5, 0.3] });
  part(g, 'box', gold, [0, 0.92, 0.16], { s: [0.1, 0.34, 0.04] });
  for (const sx of [-1, 1]) {
    part(g, 'sphere', steel, [sx * 0.3, 1.12, 0], { s: [0.2, 0.16, 0.2] });
    part(g, 'cyl', steel, [sx * 0.36, 0.94, 0], { s: [0.11, 0.3, 0.11], r: [0, 0, sx * 0.2] });
  }
  // 头盔
  part(g, 'sphere', steel, [0, 1.36, 0], { s: [0.3, 0.32, 0.3] });
  part(g, 'box', dark, [0, 1.34, 0.2], { s: [0.24, 0.16, 0.06] });
  part(g, 'box', 0x2f3a4a, [0, 1.34, 0.24], { s: [0.18, 0.06, 0.02] });
  part(g, 'cyl', gold, [0, 1.54, 0], { s: [0.24, 0.06, 0.24] });
  part(g, 'box', plume, [0, 1.68, -0.04], { s: [0.1, 0.24, 0.22], r: [-0.3, 0, 0] });
  return g;
}

/** 剑（墙挂/立式）：剑身 + 护手 + 剑柄 */
export function makeSword() {
  const g = group('sword');
  const steel = 0xdfe6ec, gold = 0xffd166, grip = 0x8a5a3a;
  part(g, 'box', steel, [0, 0.24, 0], { s: [0.12, 0.9, 0.04] });
  part(g, 'cone', steel, [0, 0.78, 0], { s: [0.12, 0.2, 0.04] });
  part(g, 'box', 0xb8c4d2, [0, 0.24, 0.025], { s: [0.04, 0.84, 0.02] });
  part(g, 'box', gold, [0, -0.22, 0], { s: [0.5, 0.09, 0.08] });
  for (const sx of [-1, 1]) part(g, 'sphere', gold, [sx * 0.25, -0.22, 0], { s: 0.06 });
  part(g, 'cyl', grip, [0, -0.4, 0], { s: [0.07, 0.28, 0.07] });
  part(g, 'sphere', gold, [0, -0.58, 0], { s: 0.08 });
  return g;
}

/** 盾牌（墙挂）：银边 + 蓝底 + 金饰 */
export function makeShield() {
  const g = group('shield');
  const steel = 0xc8d2de, blue = 0x5b8cff, gold = 0xffd166;
  part(g, 'cyl', steel, [0, 0, 0], { s: [0.5, 0.1, 0.5], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', blue, [0, 0, 0.04], { s: [0.4, 0.06, 0.4], r: [Math.PI / 2, 0, 0] });
  part(g, 'cone', steel, [0, -0.3, 0], { s: [0.36, 0.34, 0.08], r: [0, 0, Math.PI] });
  part(g, 'cone', blue, [0, -0.26, 0.04], { s: [0.26, 0.26, 0.06], r: [0, 0, Math.PI] });
  // 金色十字/星
  part(g, 'box', gold, [0, 0.04, 0.075], { s: [0.34, 0.08, 0.04] });
  part(g, 'box', gold, [0, 0.04, 0.075], { s: [0.08, 0.34, 0.04] });
  part(g, 'sphere', gold, [0, 0.04, 0.1], { s: 0.1 });
  return g;
}

/** 金币堆：三堆金币 + 一只金杯 */
export function makeGoldPile() {
  const g = group('gold');
  const gold = 0xffd166, deep = 0xf0b63a;
  for (let s = 0; s < 3; s++) {
    const x = -0.28 + s * 0.28;
    const z = s === 1 ? 0.12 : 0;
    const n = 4 + (s % 2);
    for (let i = 0; i < n; i++) {
      part(g, 'cyl', i % 2 ? deep : gold, [x, 0.04 + i * 0.055, z], { s: [0.24, 0.05, 0.24] });
    }
  }
  for (let i = 0; i < 3; i++) part(g, 'cyl', gold, [0.3, 0.04 + i * 0.05, 0.34], { s: [0.18, 0.045, 0.18] });
  // 金杯
  part(g, 'cyl', gold, [-0.3, 0.4, 0.34], { s: [0.14, 0.12, 0.14] });
  part(g, 'cone', gold, [0, 0.3, 0.34], { s: [0.14, 0.16, 0.14], r: [0, 0, 0] });
  part(g, 'cyl', gold, [0, 0.2, 0.34], { s: [0.05, 0.12, 0.05] });
  part(g, 'cyl', gold, [0, 0.14, 0.34], { s: [0.16, 0.04, 0.16] });
  return g;
}

/** 宝石：底座 + 大宝石（上下锥体） */
export function makeGem() {
  const g = group('gem');
  const gem = 0x6cc4ff, light = 0xa8e0ff, gold = 0xffd166;
  part(g, 'cyl', 0xe0d5c5, [0, 0.06, 0], { s: [0.42, 0.12, 0.42] });
  part(g, 'cyl', gold, [0, 0.15, 0], { s: [0.34, 0.06, 0.34] });
  part(g, 'cone4', gem, [0, 0.36, 0], { s: [0.34, 0.26, 0.34], r: [0, Math.PI / 4, 0] });
  part(g, 'cone4', gem, [0, 0.56, 0], { s: [0.34, 0.18, 0.34], r: [Math.PI, Math.PI / 4, 0] });
  part(g, 'box', light, [0.08, 0.48, 0.12], { s: [0.06, 0.14, 0.04], r: [0, 0.5, 0.3] });
  part(g, 'sphere', light, [0, 0.66, 0], { s: 0.05 });
  // 旁边小宝石
  part(g, 'sphere', 0xff8fb5, [0.3, 0.1, 0.16], { s: [0.1, 0.12, 0.1] });
  part(g, 'sphere', 0x9fe0a8, [-0.28, 0.1, 0.18], { s: [0.09, 0.1, 0.09] });
  return g;
}

/** 藏宝图（挂图）：卷轴 + 纸 + 红色 X 与虚线 */
export function makeTreasureMap() {
  const g = group('treasuremap');
  const paper = 0xf7e6bf, edge = 0xd9b97a, red = 0xff4d4d;
  part(g, 'box', paper, [0, 0, 0], { s: [0.86, 0.62, 0.04] });
  part(g, 'cyl', edge, [0, 0.32, 0], { s: [0.06, 0.9, 0.06], r: [0, 0, Math.PI / 2] });
  part(g, 'cyl', edge, [0, -0.32, 0], { s: [0.06, 0.9, 0.06], r: [0, 0, Math.PI / 2] });
  // 小岛/山/虚线
  part(g, 'sphere', 0xbfe0a8, [-0.16, -0.06, 0.03], { s: [0.3, 0.18, 0.02] });
  part(g, 'cone', 0x9fcf8a, [-0.16, 0.06, 0.035], { s: [0.14, 0.2, 0.02] });
  for (let i = 0; i < 5; i++) part(g, 'box', 0x8a6a3a, [-0.22 + i * 0.09, -0.14 + i * 0.045, 0.035], { s: [0.07, 0.025, 0.02] });
  part(g, 'box', red, [0.22, 0.1, 0.04], { s: [0.16, 0.04, 0.02], r: [0, 0, 0.8] });
  part(g, 'box', red, [0.22, 0.1, 0.04], { s: [0.16, 0.04, 0.02], r: [0, 0, -0.8] });
  part(g, 'box', 0x8a6a3a, [0.34, -0.2, 0.035], { s: [0.04, 0.04, 0.02] });
  return g;
}

/** 城堡红毯：红底金边（词复用 carpet） */
export function makeRedCarpet() {
  const g = group('redcarpet');
  const PI = Math.PI;
  part(g, 'box', 0xb83a4a, [0, 0.02, 0], { s: [1.4, 0.04, 3.0] });
  part(g, 'box', 0xd94f5c, [0, 0.045, 0], { s: [1.16, 0.02, 2.76] });
  for (const sz of [-1, 1]) {
    part(g, 'box', 0xffd166, [0, 0.05, sz * 1.4], { s: [1.4, 0.02, 0.1] });
    for (let i = -2; i <= 2; i++) part(g, 'box', 0xffd166, [i * 0.26, 0.05, sz * 1.5], { s: [0.1, 0.02, 0.1], r: [0, PI / 4, 0] });
  }
  return g;
}
