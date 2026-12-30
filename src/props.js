// 低多边形童话世界建模库：每个函数返回一个以地面 y=0 为底的 Group
// 约定：模型面向 +Z；可选 userData.anim(t, dt, group) 由世界循环调用
import * as THREE from 'three';
import { C, TAU, part, group, addGlow, geo, mat, uniqueMat } from './core.js';

// ---------------------------------------------------------------- 小工具
function eyes(parent, y, z, spread, size = 0.055) {
  for (const sx of [-1, 1]) {
    part(parent, 'sphere', 0x2f2a2c, [sx * spread, y, z], { s: [size, size * 1.12, size * 0.7] });
    part(parent, 'sphere', 0xffffff, [sx * spread + 0.02, y + 0.022, z + 0.035], { s: size * 0.34 });
  }
}

function smile(parent, y, z, scale = 0.07, color = 0xb95454) {
  part(parent, 'smile', color, [0, y, z], { s: scale, r: [0, 0, Math.PI] });
}

// ================================================================ 自然
export function makeTree(kind = 'round') {
  const g = group('tree');
  if (kind === 'pine') {
    part(g, 'cyl', C.trunkDark, [0, 0.7, 0], { s: [0.24, 1.4, 0.24] });
    part(g, 'cone', C.leafDark, [0, 2.0, 0], { s: [1.4, 1.5, 1.4] });
    part(g, 'cone', C.leaf2, [0, 2.9, 0], { s: [1.12, 1.35, 1.12] });
    part(g, 'cone', C.leaf1, [0, 3.75, 0], { s: [0.82, 1.3, 0.82] });
    part(g, 'sphere', C.leaf3, [0, 4.48, 0], { s: 0.2 });
  } else {
    const isApple = kind === 'apple';
    const isBlossom = kind === 'blossom';
    const c1 = isBlossom ? C.pink : C.leaf1;
    const c2 = isBlossom ? C.pinkDeep : C.leaf2;
    const c3 = isBlossom ? C.pinkLight : C.leaf3;
    part(g, 'cyl', C.trunk, [0, 1.05, 0], { s: [0.27, 2.1, 0.27] });
    // 分叉的树根
    part(g, 'cyl', C.trunkDark, [0.2, 0.18, 0.05], { s: [0.12, 0.5, 0.12], r: [0, 0, -0.5] });
    part(g, 'cyl', C.trunkDark, [-0.2, 0.18, -0.05], { s: [0.12, 0.5, 0.12], r: [0, 0, 0.5] });
    part(g, 'ico', c1, [0, 3.15, 0], { s: 1.5 });
    part(g, 'ico', c3, [1.0, 2.7, 0.2], { s: 0.98 });
    part(g, 'ico', c2, [-0.95, 2.8, -0.15], { s: 1.02 });
    part(g, 'ico', c3, [0.15, 4.05, 0.05], { s: 0.88 });
    part(g, 'ico', c2, [-0.3, 2.5, 1.0], { s: 0.8 });
    if (isApple) {
      const spots = [
        [0.95, 2.75, 1.02], [-0.8, 3.0, 1.0], [1.32, 3.25, 0.35], [-1.25, 2.7, 0.45],
        [0.42, 3.72, 0.92], [-0.25, 2.35, 1.42], [0.25, 3.15, 1.55], [-1.05, 3.45, 0.15],
      ];
      for (const [x, y, z] of spots) {
        part(g, 'sphere', C.red, [x, y, z], { s: 0.16 });
        part(g, 'sphere', 0x7bc96b, [x + 0.05, y + 0.15, z], { s: [0.07, 0.03, 0.05], r: [0, 0, -0.5] });
      }
    }
  }
  return g;
}

/** 低模树：用于边界树环等远景装饰，三角形约为完整树的 1/3 */
export function makeTreeLow(kind = 'round') {
  const g = group('treeLow');
  if (kind === 'pine') {
    part(g, 'cyl', C.trunkDark, [0, 0.7, 0], { s: [0.24, 1.4, 0.24] });
    part(g, 'coneLow', C.leaf2, [0, 2.2, 0], { s: [1.42, 2.2, 1.42] });
    part(g, 'coneLow', C.leaf1, [0, 3.5, 0], { s: [0.95, 1.8, 0.95] });
  } else {
    const c1 = kind === 'blossom' ? C.pink : kind === 'apple' ? C.leaf2 : C.leaf1;
    const c2 = kind === 'blossom' ? C.pinkDeep : kind === 'apple' ? C.leaf1 : C.leaf3;
    part(g, 'cyl', C.trunk, [0, 1.05, 0], { s: [0.27, 2.1, 0.27] });
    part(g, 'ico', c1, [0, 3.1, 0], { s: 1.55 });
    part(g, 'ico', c2, [0.55, 3.5, 0.2], { s: 0.9 });
  }
  return g;
}

export function makeFlower(color = 0xff8fb5) {
  const g = group('flower');
  const stems = [
    [0, 0, 0.78, color],
    [0.3, 0.12, 0.62, 0xffd166],
    [-0.26, 0.1, 0.7, color],
  ];
  for (const [x, z, h, col] of stems) {
    part(g, 'cyl', C.leafDark, [x, h / 2, z], { s: [0.035, h, 0.035] });
    part(g, 'sphere', C.leaf1, [x + 0.1, h * 0.38, z], { s: [0.14, 0.04, 0.08], r: [0, 0, 0.5] });
    part(g, 'sphere', C.leaf3, [x - 0.1, h * 0.5, z + 0.02], { s: [0.13, 0.04, 0.08], r: [0, 0, -0.5] });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      part(g, 'sphere', col, [x + Math.cos(a) * 0.15, h, z + Math.sin(a) * 0.15], { s: [0.12, 0.075, 0.12] });
    }
    part(g, 'sphere', 0xffe07a, [x, h + 0.05, z], { s: 0.11 });
  }
  return g;
}

export function makeMushroom(cap = C.red) {
  const g = group('mushroom');
  const one = (x, z, sc) => {
    const m = group('', [x, 0, z]);
    m.scale.setScalar(sc);
    part(m, 'cyl', 0xfff3e0, [0, 0.28, 0], { s: [0.17, 0.56, 0.17] });
    part(m, 'halfSphere', cap, [0, 0.52, 0], { s: [0.48, 0.4, 0.48] });
    const dots = [
      [0.0, 0.9, 0.05, 0.09], [0.28, 0.74, 0.2, 0.075], [-0.27, 0.76, 0.18, 0.07],
      [0.14, 0.7, -0.32, 0.07], [-0.2, 0.72, -0.26, 0.065], [0.0, 0.66, 0.4, 0.065],
    ];
    for (const [px, py, pz, s] of dots) part(m, 'sphere', 0xfffaf0, [px, py, pz], { s });
    g.add(m);
  };
  one(0, 0, 1);
  one(0.5, 0.18, 0.62);
  return g;
}

export function makeRock() {
  const g = group('rock');
  part(g, 'dodec', 0xa9b4bf, [0, 0.34, 0], { s: [0.66, 0.5, 0.58], r: [0.3, 0.5, 0.1] });
  part(g, 'dodec', 0xbfc9d2, [0.6, 0.14, 0.25], { s: 0.24, r: [0.5, 1.2, 0.2] });
  part(g, 'dodec', 0x97a3ae, [-0.5, 0.11, 0.36], { s: 0.2, r: [0.2, 0.7, 0.5] });
  return g;
}

export function makeBush() {
  const g = group('bush');
  part(g, 'ico', C.leaf2, [0, 0.48, 0], { s: 0.62 });
  part(g, 'ico', C.leaf1, [0.52, 0.38, 0.12], { s: 0.46 });
  part(g, 'ico', C.leaf3, [-0.5, 0.4, -0.05], { s: 0.48 });
  part(g, 'sphere', 0xff9ec4, [0.3, 0.78, 0.3], { s: 0.07 });
  part(g, 'sphere', 0xffd166, [-0.35, 0.72, 0.35], { s: 0.065 });
  part(g, 'sphere', 0xffffff, [0.02, 0.9, 0.38], { s: 0.06 });
  return g;
}

export function makeGrassTuft() {
  const g = group('grass');
  const blades = [[0, 0, 0.42, 0], [0.14, 0.06, 0.34, 0.25], [-0.13, 0.05, 0.36, -0.28], [0.04, -0.12, 0.3, 0.1]];
  for (const [x, z, h, rz] of blades) {
    part(g, 'cone', C.leaf2, [x, h / 2, z], { s: [0.08, h, 0.08], r: [0, 0, -rz] });
  }
  return g;
}

// ================================================================ 建筑与家具
export function makeHouse() {
  const g = group('house');
  const wall = 0xfff2dc;
  // 地基
  part(g, 'box', 0xe6d2b4, [0, 0.12, 0], { s: [4.7, 0.24, 3.9] });
  // 墙体
  part(g, 'box', wall, [0, 1.62, 0], { s: [4.3, 2.8, 3.5] });
  // 屋顶（四棱锥）
  part(g, 'cone4', C.red, [0, 3.98, 0], { s: [3.55, 2.0, 2.95], r: [0, Math.PI / 4, 0] });
  part(g, 'cone4', 0xf25c5c, [0, 4.95, 0], { s: [1.9, 0.7, 1.6], r: [0, Math.PI / 4, 0] });
  // 烟囱
  part(g, 'box', 0xc9826a, [1.25, 4.25, 0.55], { s: [0.52, 1.2, 0.52] });
  part(g, 'box', 0xb06a55, [1.25, 4.9, 0.55], { s: [0.64, 0.14, 0.64] });
  // 门
  part(g, 'box', C.woodDark, [0, 0.86, 1.77], { s: [1.02, 1.72, 0.12] });
  part(g, 'sphere', 0xffd166, [0.32, 0.86, 1.86], { s: 0.07 });
  // 门框
  part(g, 'box', 0xffffff, [-0.58, 0.9, 1.78], { s: [0.12, 1.8, 0.16] });
  part(g, 'box', 0xffffff, [0.58, 0.9, 1.78], { s: [0.12, 1.8, 0.16] });
  part(g, 'box', 0xffffff, [0, 1.78, 1.78], { s: [1.28, 0.12, 0.16] });
  // 台阶
  part(g, 'box', 0xdcc8ab, [0, 0.08, 2.12], { s: [1.5, 0.16, 0.62] });
  // 窗户
  for (const sx of [-1, 1]) {
    const x = sx * 1.35;
    part(g, 'box', 0xffffff, [x, 1.75, 1.77], { s: [0.98, 0.98, 0.1] });
    part(g, 'box', 0x8fd8ff, [x, 1.75, 1.8], { s: [0.8, 0.8, 0.1] });
    part(g, 'box', 0xffffff, [x, 1.75, 1.83], { s: [0.07, 0.8, 0.08] });
    part(g, 'box', 0xffffff, [x, 1.75, 1.83], { s: [0.8, 0.07, 0.08] });
    // 窗台花
    part(g, 'box', 0xd59a63, [x, 1.2, 1.9], { s: [1.02, 0.14, 0.3] });
    part(g, 'sphere', 0xff8fb5, [x - 0.26, 1.34, 1.92], { s: 0.11 });
    part(g, 'sphere', 0xffd166, [x, 1.36, 1.94], { s: 0.11 });
    part(g, 'sphere', 0xb39ddb, [x + 0.26, 1.34, 1.92], { s: 0.11 });
  }
  // 侧窗
  part(g, 'box', 0xffffff, [2.16, 1.75, 0], { s: [0.1, 0.9, 0.9] });
  part(g, 'box', 0x8fd8ff, [2.19, 1.75, 0], { s: [0.1, 0.72, 0.72] });
  // 屋顶小窗
  part(g, 'sphere', 0x8fd8ff, [0, 4.05, 1.42], { s: [0.34, 0.34, 0.14] });
  part(g, 'torus', 0xffffff, [0, 4.05, 1.5], { s: 0.36 });
  return g;
}

export function makeFence() {
  const g = group('fence');
  const c1 = 0xfff7ea;
  const c2 = 0xf0e2cc;
  for (let i = -1; i <= 1; i++) {
    part(g, 'box', c1, [i * 1.05, 0.5, 0], { s: [0.18, 1.0, 0.18] });
    part(g, 'sphere', c2, [i * 1.05, 1.04, 0], { s: 0.13 });
  }
  part(g, 'box', c2, [0, 0.72, 0], { s: [2.4, 0.13, 0.09] });
  part(g, 'box', c2, [0, 0.36, 0], { s: [2.4, 0.13, 0.09] });
  return g;
}

export function makeBench() {
  const g = group('bench');
  const wood = C.wood;
  part(g, 'box', wood, [0, 0.56, 0], { s: [2.2, 0.14, 0.72] });
  part(g, 'box', 0xdc9f66, [0, 1.02, -0.3], { s: [2.2, 0.56, 0.12], r: [-0.12, 0, 0] });
  for (const sx of [-1, 1]) {
    part(g, 'box', 0x8f5f3d, [sx * 0.92, 0.28, 0], { s: [0.16, 0.56, 0.64] });
    part(g, 'box', 0x8f5f3d, [sx * 0.92, 0.82, -0.3], { s: [0.14, 0.56, 0.12] });
  }
  return g;
}

export function makeLamp() {
  const g = group('lamp');
  part(g, 'cyl', 0x5c6672, [0, 0.1, 0], { s: [0.26, 0.2, 0.26] });
  part(g, 'cyl', 0x6f7b88, [0, 1.45, 0], { s: [0.07, 2.7, 0.07] });
  part(g, 'cyl', 0x5c6672, [0, 0.55, 0], { s: [0.11, 0.12, 0.11] });
  part(g, 'cone', 0x5c6672, [0, 3.08, 0], { s: [0.32, 0.26, 0.32] });
  part(g, 'sphere', 0xffe9a8, [0, 2.74, 0], { s: 0.2, emissive: 0xffd97a, emissiveIntensity: 0.9 });
  part(g, 'sphere', 0x5c6672, [0, 3.26, 0], { s: 0.07 });
  addGlow(g, 0xffe2a0, 1.9, [0, 2.74, 0], 0.75);
  return g;
}

export function makeMailbox() {
  const g = group('mailbox');
  part(g, 'box', C.woodDark, [0, 0.55, 0], { s: [0.14, 1.1, 0.14] });
  part(g, 'box', 0x5b9de0, [0, 1.28, 0], { s: [0.5, 0.42, 0.72] });
  part(g, 'halfCyl', 0x5b9de0, [0, 1.48, 0], { s: [0.25, 0.72, 0.25], r: [0, 0, Math.PI / 2] });
  part(g, 'box', 0xffffff, [0, 1.3, 0.37], { s: [0.3, 0.06, 0.04] });
  part(g, 'box', C.red, [0.3, 1.52, 0], { s: [0.06, 0.42, 0.2] });
  part(g, 'box', C.red, [0.36, 1.68, 0], { s: [0.16, 0.12, 0.2] });
  return g;
}

export function makeChair() {
  const g = group('chair');
  const wood = C.wood;
  part(g, 'box', wood, [0, 0.56, 0], { s: [0.82, 0.13, 0.8] });
  part(g, 'box', 0xdc9f66, [0, 1.04, -0.34], { s: [0.82, 0.82, 0.13] });
  for (const [x, z] of [[-0.32, -0.3], [0.32, -0.3], [-0.32, 0.3], [0.32, 0.3]]) {
    part(g, 'box', 0x8f5f3d, [x, 0.28, z], { s: [0.11, 0.56, 0.11] });
  }
  return g;
}

export function makeTable() {
  const g = group('table');
  part(g, 'cyl', C.wood, [0, 0.98, 0], { s: [1.15, 0.12, 1.15] });
  part(g, 'cyl', 0xfff1e0, [0, 1.05, 0], { s: [1.0, 0.03, 1.0] });
  part(g, 'cyl', 0xb9814f, [0, 0.5, 0], { s: [0.12, 0.9, 0.12] });
  part(g, 'cyl', 0xb9814f, [0, 0.06, 0], { s: [0.55, 0.12, 0.55] });
  // 花瓶
  part(g, 'cyl', 0x8fd8ff, [0.2, 1.24, 0.1], { s: [0.12, 0.34, 0.12] });
  part(g, 'sphere', 0xff8fb5, [0.2, 1.5, 0.1], { s: 0.13 });
  part(g, 'sphere', 0xffd166, [0.06, 1.44, 0.16], { s: 0.08 });
  return g;
}

export function makeUmbrella() {
  const g = group('umbrella');
  part(g, 'cyl', 0xfff7ea, [0, 1.25, 0], { s: [0.065, 2.5, 0.065] });
  part(g, 'cyl', 0xffd166, [0, 0.08, 0], { s: [0.38, 0.16, 0.38] });
  // 伞面：两层
  part(g, 'cone', 0xff8fb5, [0, 2.72, 0], { s: [1.62, 0.72, 1.62] });
  part(g, 'cone', 0xffd0e0, [0, 2.56, 0], { s: [1.55, 0.3, 1.55] });
  part(g, 'sphere', 0xffd166, [0, 3.1, 0], { s: 0.12 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    part(g, 'sphere', 0xfff7ea, [Math.cos(a) * 1.52, 2.42, Math.sin(a) * 1.52], { s: 0.09 });
  }
  return g;
}

export function makeBucket() {
  const g = group('bucket');
  part(g, 'cyl', 0x5b9de0, [0, 0.3, 0], { s: [0.4, 0.6, 0.4] });
  part(g, 'cyl', 0x8fc4f5, [0, 0.6, 0], { s: [0.44, 0.08, 0.44] });
  part(g, 'torusThin', 0x5c6672, [0, 0.62, 0], { s: 0.42, r: [0, 0, 0] });
  part(g, 'cyl', 0x3f7fc4, [0, 0.36, 0], { s: [0.41, 0.1, 0.41] });
  // 小铲子
  part(g, 'cyl', 0xffd166, [0.42, 0.55, 0.25], { s: [0.04, 0.8, 0.04], r: [0.3, 0, -0.35] });
  part(g, 'sphere', 0xffd166, [0.6, 0.14, 0.38], { s: [0.12, 0.16, 0.05] });
  return g;
}

export function makeBroom() {
  const g = group('broom');
  const tilt = 0.22;
  const stick = group('', [0, 0, 0]);
  stick.rotation.z = tilt;
  part(stick, 'cyl', C.wood, [0, 1.0, 0], { s: [0.055, 2.0, 0.055] });
  part(stick, 'box', 0xe0b04a, [0, 0.22, 0], { s: [0.5, 0.5, 0.28] });
  part(stick, 'cyl', C.red, [0, 0.42, 0], { s: [0.28, 0.1, 0.2] });
  for (let i = -2; i <= 2; i++) part(stick, 'box', 0xf0c45c, [i * 0.1, 0.06, 0], { s: [0.07, 0.28, 0.22], r: [0, 0, i * 0.08] });
  g.add(stick);
  return g;
}

export function makeClock() {
  const g = group('clock');
  part(g, 'box', 0xa8723f, [0, 0.12, 0], { s: [1.0, 0.24, 0.66] });
  part(g, 'box', C.woodDark, [0, 1.05, 0], { s: [0.84, 1.7, 0.44] });
  part(g, 'cone4', C.red, [0, 2.14, 0], { s: [0.72, 0.48, 0.5], r: [0, Math.PI / 4, 0] });
  part(g, 'cyl', 0xfffaf0, [0, 1.42, 0.23], { s: [0.36, 0.06, 0.36], r: [Math.PI / 2, 0, 0] });
  part(g, 'torus', 0xffd166, [0, 1.42, 0.27], { s: 0.37 });
  // 指针
  part(g, 'box', 0x3a3335, [0.06, 1.5, 0.28], { s: [0.05, 0.26, 0.03], r: [0, 0, -0.5] });
  part(g, 'box', 0x3a3335, [-0.09, 1.42, 0.28], { s: [0.05, 0.2, 0.03], r: [0, 0, 1.35] });
  part(g, 'sphere', 0xffd166, [0, 1.42, 0.3], { s: 0.05 });
  // 钟摆
  const pendulum = group('', [0, 0.82, 0.24]);
  part(pendulum, 'cyl', 0xffd166, [0, -0.32, 0], { s: [0.025, 0.62, 0.025] });
  part(pendulum, 'sphere', 0xffd166, [0, -0.64, 0], { s: 0.11 });
  g.add(pendulum);
  pendulum.userData.noMerge = true;
  g.userData.pendulum = pendulum;
  g.userData.anim = (t) => {
    pendulum.rotation.z = Math.sin(t * 2.2) * 0.28;
  };
  return g;
}

// ================================================================ 玩具与物品
export function makeBook() {
  const g = group('book');
  const book = (y, color, rot, sx = 1) => {
    const b = group('', [0, y, 0]);
    b.rotation.y = rot;
    part(b, 'box', color, [0, 0, 0], { s: [1.0 * sx, 0.15, 0.74 * sx] });
    part(b, 'box', 0xfffaf0, [0.03, 0, 0], { s: [0.92 * sx, 0.11, 0.68 * sx] });
    part(b, 'box', 0xfffaf0, [-0.46 * sx, 0, 0], { s: [0.06 * sx, 0.17, 0.74 * sx] });
    g.add(b);
  };
  book(0.08, C.red, 0.25);
  book(0.24, 0x5b9de0, -0.15, 0.94);
  book(0.39, C.yellow, 0.1, 0.86);
  // 顶上的小星星
  part(g, 'sphere', 0xffffff, [0.05, 0.5, 0.05], { s: [0.12, 0.05, 0.12] });
  return g;
}

export function makeBall() {
  const g = group('ball');
  const y = 0.46;
  part(g, 'sphere', C.red, [0, y, 0], { s: 0.46 });
  part(g, 'torus', 0xfffaf0, [0, y, 0], { s: 0.46, r: [0, 0, 0] });
  part(g, 'torus', 0x6cb8ff, [0, y, 0], { s: 0.46, r: [Math.PI / 2, 0, 0] });
  part(g, 'torus', 0xffd166, [0, y, 0], { s: 0.46, r: [0, 0, Math.PI / 2] });
  part(g, 'sphere', 0xffffff, [0, y + 0.46, 0], { s: 0.1 });
  g.userData.anim = (t, dt, grp) => {
    // 轻轻滚动
    grp.rotation.y = t * 0.5;
  };
  return g;
}

export function makeBalloon() {
  const g = group('balloon');
  const one = (x, y, z, color, s) => {
    part(g, 'sphere', color, [x, y, z], { s: [0.48 * s, 0.6 * s, 0.48 * s] });
    part(g, 'cone', color, [x, y - 0.64 * s, z], { s: [0.1 * s, 0.14 * s, 0.1 * s], r: [Math.PI, 0, 0] });
    part(g, 'sphere', 0xffffff, [x - 0.16 * s, y + 0.2 * s, z + 0.3 * s], { s: [0.1 * s, 0.16 * s, 0.06 * s], r: [0, 0, 0.5] });
    part(g, 'cyl', 0xfffaf0, [x, y - 1.2 * s, z], { s: [0.015, 1.1 * s, 0.015] });
  };
  one(0, 2.55, 0, C.red, 1);
  one(0.55, 2.95, -0.1, C.yellow, 0.78);
  one(-0.5, 2.85, 0.1, 0x6cb8ff, 0.72);
  part(g, 'sphere', 0xb9814f, [0, 0.06, 0], { s: [0.16, 0.08, 0.16] });
  g.userData.anim = (t, dt, grp) => {
    const home = grp.userData.home || { x: 0, y: 0, z: 0 };
    grp.position.y = home.y + Math.sin(t * 1.4) * 0.12;
    grp.rotation.z = Math.sin(t * 1.1) * 0.05;
  };
  return g;
}

export function makeKite() {
  const g = group('kite');
  const kite = group('', [0, 0, 0]);
  // 菱形风筝（两个四面体拼成）
  part(kite, 'octa', C.red, [0, 3.3, 0], { s: [0.62, 0.86, 0.07] });
  part(kite, 'octa', C.yellow, [0, 3.3, 0.03], { s: [0.34, 0.48, 0.06] });
  part(kite, 'box', C.wood, [0, 3.3, 0.08], { s: [0.05, 1.6, 0.04] });
  part(kite, 'box', C.wood, [0, 3.3, 0.08], { s: [1.1, 0.05, 0.04] });
  // 尾巴
  for (let i = 0; i < 4; i++) {
    part(kite, 'cone', i % 2 ? 0x6cb8ff : 0xff8fb5, [0.08 + i * 0.1, 2.35 - i * 0.36, 0], { s: [0.14, 0.2, 0.05], r: [0, 0, Math.PI / 2 + (i % 2 ? 0.3 : -0.3)] });
  }
  // 线
  part(kite, 'cyl', 0xfffaf0, [-0.25, 1.62, 0], { s: [0.015, 2.9, 0.015], r: [0, 0, 0.18] });
  g.add(kite);
  part(g, 'box', C.wood, [-0.5, 0.12, 0], { s: [0.16, 0.24, 0.16] });
  kite.userData.noMerge = true;
  g.userData.kite = kite;
  g.userData.anim = (t) => {
    kite.rotation.z = Math.sin(t * 1.5) * 0.1;
    kite.rotation.y = Math.sin(t * 0.9) * 0.25;
    kite.position.y = Math.sin(t * 1.8) * 0.08;
  };
  return g;
}

export function makeBike() {
  const g = group('bike');
  const wheel = (z) => {
    const w = group('', [0, 0.48, z]);
    part(w, 'torus', 0x3a3f4a, [0, 0, 0], { s: 0.46, r: [0, Math.PI / 2, 0] });
    part(w, 'torus', 0xdfe6ee, [0, 0, 0], { s: 0.3, r: [0, Math.PI / 2, 0] });
    part(w, 'cyl', 0xdfe6ee, [0, 0, 0], { s: [0.08, 0.14, 0.08], r: [0, 0, Math.PI / 2] });
    for (let i = 0; i < 4; i++) {
      part(w, 'box', 0xdfe6ee, [0, 0, 0], { s: [0.03, 0.86, 0.03], r: [(i * Math.PI) / 4, 0, 0] });
    }
    g.add(w);
  };
  wheel(0.68);
  wheel(-0.68);
  // 车架
  const frame = C.red;
  part(g, 'cyl', frame, [0, 0.62, 0.1], { s: [0.055, 1.0, 0.055], r: [0.9, 0, 0] });
  part(g, 'cyl', frame, [0, 0.74, -0.22], { s: [0.055, 0.8, 0.055], r: [-0.35, 0, 0] });
  part(g, 'cyl', frame, [0, 0.5, -0.05], { s: [0.055, 0.75, 0.055], r: [1.35, 0, 0] });
  part(g, 'cyl', frame, [0, 0.8, -0.5], { s: [0.055, 0.5, 0.055], r: [0.25, 0, 0] });
  part(g, 'cyl', 0xdfe6ee, [0, 1.08, -0.66], { s: [0.05, 0.34, 0.05], r: [0.25, 0, 0] });
  // 车把
  part(g, 'cyl', 0xdfe6ee, [0, 1.24, 0.52], { s: [0.045, 0.62, 0.045], r: [0, 0, Math.PI / 2] });
  part(g, 'cyl', 0xdfe6ee, [0, 1.0, 0.52], { s: [0.045, 0.5, 0.045], r: [-0.25, 0, 0] });
  part(g, 'cyl', 0x3a3f4a, [0.3, 1.24, 0.52], { s: [0.065, 0.14, 0.065], r: [0, 0, Math.PI / 2] });
  part(g, 'cyl', 0x3a3f4a, [-0.3, 1.24, 0.52], { s: [0.065, 0.14, 0.065], r: [0, 0, Math.PI / 2] });
  // 座椅
  part(g, 'sphere', 0x4a3a30, [0, 1.18, -0.62], { s: [0.15, 0.06, 0.24] });
  // 车篮
  part(g, 'cyl', 0xf0c45c, [0, 1.02, 0.78], { s: [0.24, 0.24, 0.24] });
  part(g, 'sphere', 0xff8fb5, [0.05, 1.18, 0.8], { s: 0.1 });
  part(g, 'sphere', 0xffd166, [-0.08, 1.16, 0.76], { s: 0.08 });
  // 脚踏
  part(g, 'cyl', 0xdfe6ee, [0.14, 0.5, 0.02], { s: [0.04, 0.3, 0.04], r: [0, 0, Math.PI / 2] });
  return g;
}

export function makeCar(color = C.red) {
  const g = group('car');
  part(g, 'box', color, [0, 0.72, 0], { s: [1.36, 0.62, 2.5] });
  part(g, 'box', 0x3a3f4a, [0, 0.38, 0], { s: [1.4, 0.2, 2.56] });
  // 车顶
  part(g, 'box', color, [0, 1.36, -0.12], { s: [1.18, 0.14, 1.3] });
  part(g, 'box', 0xa5e0fb, [0, 1.18, -0.12], { s: [1.22, 0.42, 1.16] });
  part(g, 'box', color, [0.6, 1.18, -0.12], { s: [0.07, 0.44, 1.3] });
  part(g, 'box', color, [-0.6, 1.18, -0.12], { s: [0.07, 0.44, 1.3] });
  // 轮子
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      part(g, 'cyl', 0x3a3f4a, [sx * 0.7, 0.34, sz * 0.8], { s: [0.34, 0.24, 0.34], r: [0, 0, Math.PI / 2] });
      part(g, 'cyl', 0xdfe6ee, [sx * 0.73, 0.34, sz * 0.8], { s: [0.17, 0.24, 0.17], r: [0, 0, Math.PI / 2] });
    }
  }
  // 车灯
  for (const sx of [-1, 1]) {
    part(g, 'sphere', 0xffe9a8, [sx * 0.42, 0.78, 1.24], { s: [0.16, 0.14, 0.08], emissive: 0xffe08a, emissiveIntensity: 0.6 });
    part(g, 'sphere', C.redDark, [sx * 0.44, 0.82, -1.24], { s: [0.13, 0.11, 0.07] });
  }
  part(g, 'box', 0xfffaf0, [0, 0.6, 1.26], { s: [0.5, 0.16, 0.06] });
  return g;
}

export function makeBus() {
  const g = group('bus');
  const body = C.yellow;
  part(g, 'box', body, [0, 1.12, 0], { s: [1.7, 1.62, 3.6] });
  part(g, 'box', 0xf5b93c, [0, 0.42, 0], { s: [1.74, 0.24, 3.64] });
  part(g, 'box', 0xfffaf0, [0, 1.98, 0], { s: [1.62, 0.14, 3.4] });
  // 侧窗
  for (const sx of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      part(g, 'box', 0xa5e0fb, [sx * 0.86, 1.38, i * 1.02], { s: [0.06, 0.62, 0.78] });
      part(g, 'box', 0xffffff, [sx * 0.855, 1.02, i * 1.02], { s: [0.07, 0.06, 0.86] });
    }
  }
  // 前窗 + 门
  part(g, 'box', 0xa5e0fb, [0, 1.42, 1.81], { s: [1.42, 0.66, 0.06] });
  part(g, 'box', 0x8fd8ff, [-0.48, 1.02, 1.82], { s: [0.62, 1.12, 0.06] });
  part(g, 'box', 0xfffaf0, [-0.48, 1.02, 1.83], { s: [0.05, 1.12, 0.05] });
  // 灯
  for (const sx of [-1, 1]) {
    part(g, 'sphere', 0xffe9a8, [sx * 0.56, 0.66, 1.82], { s: 0.13, emissive: 0xffe08a, emissiveIntensity: 0.7 });
    part(g, 'sphere', C.redDark, [sx * 0.6, 0.72, -1.82], { s: 0.11 });
  }
  // 轮子
  for (const sx of [-1, 1]) {
    for (const sz of [-1.1, 1.1]) {
      part(g, 'cyl', 0x3a3f4a, [sx * 0.82, 0.38, sz], { s: [0.38, 0.26, 0.38], r: [0, 0, Math.PI / 2] });
      part(g, 'cyl', 0xdfe6ee, [sx * 0.85, 0.38, sz], { s: [0.19, 0.26, 0.19], r: [0, 0, Math.PI / 2] });
    }
  }
  // 车顶牌
  part(g, 'box', 0xfffaf0, [0, 2.12, 0.9], { s: [0.9, 0.22, 0.5] });
  part(g, 'box', C.red, [0, 2.12, 1.16], { s: [0.7, 0.1, 0.03] });
  return g;
}

export function makeTrain() {
  const g = group('train');
  // 车头
  part(g, 'box', 0x3a3f4a, [0, 0.26, 0.55], { s: [1.0, 0.24, 1.9] });
  part(g, 'cyl', C.blue, [0, 0.86, 0.75], { s: [0.42, 1.15, 0.42], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', 0x2f5fa8, [0, 0.86, 1.33], { s: [0.44, 0.1, 0.44], r: [Math.PI / 2, 0, 0] });
  part(g, 'box', C.red, [0, 1.08, 0.05], { s: [0.96, 1.0, 0.86] });
  part(g, 'box', 0xa5e0fb, [0, 1.28, 0.49], { s: [0.66, 0.42, 0.06] });
  part(g, 'box', 0xf5b93c, [0, 1.62, 0.05], { s: [1.08, 0.14, 0.98] });
  // 烟囱
  part(g, 'cyl', 0x3a3f4a, [0, 1.42, 1.02], { s: [0.13, 0.42, 0.13] });
  part(g, 'cyl', 0x3a3f4a, [0, 1.64, 1.02], { s: [0.19, 0.12, 0.19] });
  // 车灯
  part(g, 'sphere', 0xffe9a8, [0, 0.92, 1.4], { s: 0.15, emissive: 0xffe08a, emissiveIntensity: 0.8 });
  // 轮子
  for (const sx of [-1, 1]) {
    for (const sz of [0.2, 0.85]) {
      part(g, 'cyl', 0x2f3440, [sx * 0.52, 0.3, sz], { s: [0.3, 0.16, 0.3], r: [0, 0, Math.PI / 2] });
      part(g, 'cyl', 0xffd166, [sx * 0.55, 0.3, sz], { s: [0.13, 0.16, 0.13], r: [0, 0, Math.PI / 2] });
    }
  }
  // 车厢
  part(g, 'box', 0x3a3f4a, [0, 0.26, -0.85], { s: [1.0, 0.24, 1.2] });
  part(g, 'box', C.yellow, [0, 0.82, -0.85], { s: [0.98, 0.8, 1.14] });
  part(g, 'box', 0xf5b93c, [0, 1.28, -0.85], { s: [1.08, 0.14, 1.24] });
  part(g, 'box', 0xa5e0fb, [0, 0.92, -0.85], { s: [1.02, 0.36, 0.56] });
  for (const sx of [-1, 1]) {
    part(g, 'cyl', 0x2f3440, [sx * 0.52, 0.3, -1.1], { s: [0.3, 0.16, 0.3], r: [0, 0, Math.PI / 2] });
    part(g, 'cyl', 0xffd166, [sx * 0.55, 0.3, -1.1], { s: [0.13, 0.16, 0.13], r: [0, 0, Math.PI / 2] });
  }
  part(g, 'cyl', 0x3a3f4a, [0, 0.42, -0.2], { s: [0.07, 0.3, 0.07], r: [Math.PI / 2, 0, 0] });
  return g;
}

export function makeBoat() {
  const g = group('boat');
  const hull = 0xc96f4a;
  part(g, 'box', hull, [0, 0.32, 0], { s: [1.06, 0.5, 2.0] });
  part(g, 'cone', hull, [0, 0.32, 1.3], { s: [0.53, 0.66, 0.28], r: [Math.PI / 2, 0, 0] });
  part(g, 'box', 0xfff1d6, [0, 0.56, 0], { s: [0.96, 0.1, 1.9] });
  part(g, 'torus', 0x9c5237, [0, 0.58, 0], { s: [0.52, 0.98, 0.5], r: [Math.PI / 2, 0, 0] });
  // 桅杆和帆
  part(g, 'cyl', C.wood, [0, 1.55, 0.05], { s: [0.06, 2.1, 0.06] });
  const sail = group('', [0.05, 1.72, 0.05]);
  part(sail, 'cone', 0xfffaf0, [0, 0, 0], { s: [0.72, 1.5, 0.06], r: [0, 0, 0] });
  part(sail, 'cone', 0xffd0e0, [0.08, -0.06, 0.04], { s: [0.3, 0.7, 0.05] });
  g.add(sail);
  part(g, 'sphere', C.red, [0, 2.64, 0.05], { s: 0.1 });
  // 小旗
  part(g, 'cone', C.red, [0.24, 2.5, 0.05], { s: [0.12, 0.36, 0.03], r: [0, 0, -Math.PI / 2] });
  sail.userData.noMerge = true;
  g.userData.sail = sail;
  g.userData.anim = (t, dt, grp) => {
    grp.rotation.z = Math.sin(t * 1.3) * 0.05;
    grp.rotation.x = Math.sin(t * 1.1 + 1) * 0.035;
    sail.rotation.y = Math.sin(t * 1.7) * 0.15;
  };
  return g;
}

export function makeTeddy() {
  const g = group('teddy');
  const fur = 0xc98a5a;
  const light = 0xf0cfa8;
  part(g, 'sphere', fur, [0, 0.56, 0], { s: [0.48, 0.54, 0.44] });
  part(g, 'sphere', light, [0, 0.52, 0.3], { s: [0.3, 0.36, 0.2] });
  // 头
  part(g, 'sphere', fur, [0, 1.24, 0.05], { s: 0.44 });
  part(g, 'sphere', fur, [0.33, 1.56, 0.02], { s: 0.16 });
  part(g, 'sphere', fur, [-0.33, 1.56, 0.02], { s: 0.16 });
  part(g, 'sphere', light, [0.33, 1.56, 0.1], { s: 0.09 });
  part(g, 'sphere', light, [-0.33, 1.56, 0.1], { s: 0.09 });
  part(g, 'sphere', light, [0, 1.16, 0.42], { s: [0.19, 0.15, 0.13] });
  part(g, 'sphere', 0x3a2a22, [0, 1.2, 0.53], { s: [0.075, 0.055, 0.05] });
  eyes(g, 1.32, 0.38, 0.15, 0.055);
  smile(g, 1.1, 0.5, 0.05);
  // 手和脚
  part(g, 'sphere', fur, [0.48, 0.76, 0.12], { s: [0.2, 0.26, 0.2], r: [0, 0, -0.5] });
  part(g, 'sphere', fur, [-0.48, 0.76, 0.12], { s: [0.2, 0.26, 0.2], r: [0, 0, 0.5] });
  part(g, 'sphere', fur, [0.3, 0.24, 0.36], { s: [0.24, 0.22, 0.3] });
  part(g, 'sphere', fur, [-0.3, 0.24, 0.36], { s: [0.24, 0.22, 0.3] });
  part(g, 'sphere', light, [0.3, 0.24, 0.56], { s: [0.16, 0.14, 0.08] });
  part(g, 'sphere', light, [-0.3, 0.24, 0.56], { s: [0.16, 0.14, 0.08] });
  // 蝴蝶结
  part(g, 'sphere', C.red, [0.15, 0.92, 0.36], { s: [0.13, 0.09, 0.05], r: [0, 0, 0.4] });
  part(g, 'sphere', C.red, [-0.15, 0.92, 0.36], { s: [0.13, 0.09, 0.05], r: [0, 0, -0.4] });
  part(g, 'sphere', C.red, [0, 0.92, 0.4], { s: 0.06 });
  return g;
}

export function makeBlocks() {
  const g = group('blocks');
  const b = (x, y, z, s, color, rot = 0) => {
    part(g, 'box', color, [x, y, z], { s, r: [0, rot, 0] });
    // 顶面小字母块
    part(g, 'sphere', 0xfffaf0, [x, y + s / 2 + 0.005, z], { s: [s * 0.26, 0.02, s * 0.26] });
  };
  b(0, 0.28, 0, 0.56, C.red, 0.1);
  b(0.6, 0.26, 0.12, 0.52, C.blue, -0.2);
  b(0.25, 0.8, 0.04, 0.5, C.yellow, 0.35);
  b(-0.5, 0.2, 0.4, 0.4, C.green, 0.5);
  b(0.98, 0.18, 0.42, 0.36, C.purple, -0.4);
  // 小皮球
  part(g, 'sphere', 0xff8fb5, [1.05, 0.2, -0.3], { s: 0.2 });
  return g;
}

export function makeDoll() {
  const g = group('doll');
  // 裙子
  part(g, 'cone', 0xff9ec4, [0, 0.42, 0], { s: [0.42, 0.62, 0.4] });
  part(g, 'torus', 0xfffaf0, [0, 0.14, 0], { s: [0.37, 0.37, 0.3], r: [Math.PI / 2, 0, 0] });
  part(g, 'capsule', 0xffd0e0, [0, 0.8, 0], { s: [0.17, 0.1, 0.15] });
  // 手
  part(g, 'capsule', 0xffd0e0, [0.26, 0.82, 0], { s: [0.06, 0.14, 0.06], r: [0, 0, -0.9] });
  part(g, 'capsule', 0xffd0e0, [-0.26, 0.82, 0], { s: [0.06, 0.14, 0.06], r: [0, 0, 0.9] });
  // 头
  part(g, 'sphere', C.skin1, [0, 1.22, 0], { s: 0.31 });
  part(g, 'halfSphere', 0xf2c14e, [0, 1.27, -0.01], { s: [0.33, 0.3, 0.33] });
  part(g, 'sphere', 0xf2c14e, [0.26, 1.05, 0.02], { s: [0.1, 0.2, 0.12] });
  part(g, 'sphere', 0xf2c14e, [-0.26, 1.05, 0.02], { s: [0.1, 0.2, 0.12] });
  eyes(g, 1.24, 0.265, 0.11, 0.042);
  part(g, 'sphere', 0xffb0bf, [0.18, 1.15, 0.24], { s: [0.06, 0.04, 0.025] });
  part(g, 'sphere', 0xffb0bf, [-0.18, 1.15, 0.24], { s: [0.06, 0.04, 0.025] });
  smile(g, 1.13, 0.29, 0.055);
  // 蝴蝶结
  part(g, 'sphere', C.red, [0.12, 1.5, 0.1], { s: [0.1, 0.07, 0.05], r: [0, 0, 0.4] });
  part(g, 'sphere', C.red, [-0.12, 1.5, 0.1], { s: [0.1, 0.07, 0.05], r: [0, 0, -0.4] });
  part(g, 'sphere', C.red, [0, 1.5, 0.13], { s: 0.05 });
  return g;
}

export function makeDrum() {
  const g = group('drum');
  part(g, 'cyl', C.red, [0, 0.36, 0], { s: [0.46, 0.52, 0.46] });
  part(g, 'cyl', 0xfffaf0, [0, 0.63, 0], { s: [0.48, 0.05, 0.48] });
  part(g, 'cyl', 0xfffaf0, [0, 0.09, 0], { s: [0.48, 0.05, 0.48] });
  part(g, 'torus', C.yellow, [0, 0.63, 0], { s: 0.46, r: [Math.PI / 2, 0, 0] });
  part(g, 'torus', C.yellow, [0, 0.1, 0], { s: 0.46, r: [Math.PI / 2, 0, 0] });
  // 鼓身装饰
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    part(g, 'sphere', C.yellow, [Math.cos(a) * 0.455, 0.36, Math.sin(a) * 0.455], { s: [0.08, 0.08, 0.04], r: [0, -a, 0] });
  }
  // 鼓棒
  part(g, 'cyl', C.wood, [0.36, 0.62, 0.25], { s: [0.04, 0.9, 0.04], r: [0.9, 0, -0.7] });
  part(g, 'cyl', C.wood, [-0.36, 0.62, 0.25], { s: [0.04, 0.9, 0.04], r: [0.9, 0, 0.7] });
  part(g, 'sphere', C.red, [0.62, 0.95, 0.62], { s: 0.07 });
  part(g, 'sphere', C.red, [-0.62, 0.95, 0.62], { s: 0.07 });
  return g;
}

export function makeWindmill() {
  const g = group('windmill');
  part(g, 'cyl', 0xfff4e2, [0, 2.1, 0], { s: [1.05, 4.2, 1.05] });
  part(g, 'cyl', 0xf0dcc0, [0, 0.3, 0], { s: [1.3, 0.6, 1.3] });
  part(g, 'cone', C.red, [0, 4.75, 0], { s: [1.35, 1.1, 1.35] });
  part(g, 'sphere', C.yellow, [0, 5.36, 0], { s: 0.14 });
  // 门窗
  part(g, 'box', C.woodDark, [0, 0.85, 1.0], { s: [0.72, 1.3, 0.14] });
  part(g, 'sphere', C.yellow, [0.22, 0.85, 1.09], { s: 0.055 });
  part(g, 'sphere', 0xa5e0fb, [0, 2.3, 0.94], { s: [0.3, 0.34, 0.14] });
  part(g, 'torus', 0xffffff, [0, 2.3, 0.98], { s: 0.32 });
  part(g, 'sphere', 0xa5e0fb, [0.92, 3.3, 0.2], { s: [0.12, 0.3, 0.26] });
  // 风车叶片
  const blades = group('', [0, 4.15, 1.15]);
  part(blades, 'cyl', C.woodDark, [0, 0, 0], { s: [0.13, 0.5, 0.13], r: [Math.PI / 2, 0, 0] });
  part(blades, 'sphere', C.yellow, [0, 0, 0.24], { s: 0.17 });
  for (let i = 0; i < 4; i++) {
    const arm = group('', [0, 0, 0]);
    arm.rotation.z = (i * Math.PI) / 2;
    part(arm, 'box', C.woodDark, [0, 0.95, 0.05], { s: [0.09, 1.9, 0.07] });
    part(arm, 'box', i % 2 ? 0xfffaf0 : 0xffd166, [0.3, 1.15, 0.1], { s: [0.5, 1.25, 0.04] });
    blades.add(arm);
  }
  blades.userData.noMerge = true;
  g.add(blades);
  g.userData.anim = (t, dt) => {
    blades.rotation.z -= dt * 0.9;
  };
  return g;
}

// ================================================================ 食物
export function makeApple() {
  const g = group('apple');
  part(g, 'sphere', C.red, [0, 0.34, 0], { s: [0.34, 0.32, 0.34] });
  part(g, 'sphere', 0xff8a7a, [-0.12, 0.44, 0.2], { s: [0.1, 0.13, 0.05], r: [0, 0, 0.5] });
  part(g, 'cyl', 0x7a5236, [0, 0.68, 0], { s: [0.03, 0.18, 0.03], r: [0.15, 0, 0.1] });
  part(g, 'sphere', 0x6fcf6a, [0.12, 0.72, 0], { s: [0.14, 0.04, 0.08], r: [0, 0, 0.5] });
  return g;
}

export function makeBanana() {
  const g = group('banana');
  const curve = new THREE.TorusGeometry(0.34, 0.105, 10, 16, Math.PI * 0.95);
  const b = group('', [0, 0.3, 0]);
  b.rotation.set(Math.PI / 2, 0, 0.5);
  part(b, curve, 0xffdd55);
  part(b, 'sphere', 0x8a6a3a, [0.34, 0, 0], { s: 0.05 });
  part(b, 'sphere', 0x8a6a3a, [-0.25, 0.25, 0], { s: 0.045 });
  g.add(b);
  // 第二根
  const b2 = group('', [0.12, 0.26, 0.2]);
  b2.rotation.set(Math.PI / 2 + 0.2, 0.5, 0.9);
  part(b2, curve, 0xffe066);
  g.add(b2);
  return g;
}

export function makeOrange() {
  const g = group('orange');
  part(g, 'sphere', 0xffa23e, [0, 0.32, 0], { s: 0.33 });
  part(g, 'sphere', 0xffb85c, [-0.1, 0.42, 0.18], { s: [0.12, 0.12, 0.06] });
  part(g, 'cyl', 0x7a5236, [0, 0.65, 0], { s: [0.03, 0.1, 0.03] });
  part(g, 'sphere', 0x6fcf6a, [0.11, 0.68, 0], { s: [0.15, 0.045, 0.09], r: [0, 0, 0.5] });
  return g;
}

export function makeStrawberry() {
  const g = group('strawberry');
  part(g, 'sphere', C.red, [0, 0.3, 0], { s: [0.28, 0.32, 0.28] });
  part(g, 'cone', C.red, [0, 0.12, 0], { s: [0.2, 0.26, 0.2], r: [Math.PI, 0, 0] });
  // 叶子
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    part(g, 'sphere', 0x5cc06a, [Math.cos(a) * 0.13, 0.6, Math.sin(a) * 0.13], { s: [0.14, 0.04, 0.07], r: [0, -a, -0.35] });
  }
  part(g, 'sphere', 0x5cc06a, [0, 0.63, 0], { s: 0.07 });
  // 籽
  const seeds = [[0.18, 0.36, 0.2], [-0.2, 0.32, 0.18], [0.06, 0.46, 0.26], [-0.1, 0.22, 0.26], [0.24, 0.22, 0.1], [-0.24, 0.42, 0.06], [0.02, 0.34, 0.285], [0.14, 0.18, 0.22], [-0.16, 0.14, 0.2]];
  for (const [x, y, z] of seeds) part(g, 'sphere', 0xffe07a, [x, y, z], { s: 0.026 });
  return g;
}

export function makeWatermelon() {
  const g = group('watermelon');
  const slice = group('', [0, 0, 0]);
  slice.rotation.y = 0.22;
  // 立着的半圆西瓜片：弧面朝上、厚度沿 Z，切面朝向镜头
  const rot = [0, Math.PI / 2, Math.PI / 2];
  part(slice, 'halfCyl', 0x3fae5a, [0, 0, 0], { s: [0.62, 0.2, 0.62], r: rot });
  part(slice, 'halfCyl', 0xfff6e8, [0, 0, 0], { s: [0.56, 0.26, 0.56], r: rot });
  part(slice, 'halfCyl', 0xff6b6b, [0, 0, 0], { s: [0.52, 0.3, 0.52], r: rot });
  // 西瓜籽（贴在红色果肉切面上）
  const seeds = [[-0.3, 0.16], [-0.12, 0.3], [0.08, 0.18], [0.24, 0.3], [-0.22, 0.34], [0.14, 0.38], [-0.02, 0.12], [0.32, 0.16], [0.2, 0.08], [-0.16, 0.1]];
  for (const [x, y] of seeds) {
    part(slice, 'sphere', 0x3a2a22, [x, y, 0.152], { s: [0.03, 0.046, 0.02] });
    part(slice, 'sphere', 0x3a2a22, [x, y, -0.152], { s: [0.03, 0.046, 0.02] });
  }
  g.add(slice);
  // 另一片靠在一旁
  const s2 = slice.clone();
  s2.rotation.y = -0.35;
  s2.position.set(-0.36, 0, -0.3);
  s2.scale.setScalar(0.82);
  g.add(s2);
  return g;
}

export function makeIceCream() {
  const g = group('ice cream');
  // 甜筒
  part(g, 'cone', 0xe0a45a, [0, 0.36, 0], { s: [0.24, 0.72, 0.24], r: [Math.PI, 0, 0] });
  part(g, 'torus', 0xd08f45, [0, 0.7, 0], { s: 0.2, r: [Math.PI / 2, 0, 0] });
  // 冰淇淋球
  part(g, 'sphere', 0xffb3d1, [0, 0.86, 0], { s: 0.27 });
  part(g, 'sphere', 0xfff6e0, [0, 1.14, 0.02], { s: 0.23 });
  part(g, 'sphere', 0x9be8c8, [0, 1.38, 0], { s: 0.18 });
  // 顶部樱桃
  part(g, 'sphere', C.red, [0, 1.6, 0], { s: 0.085 });
  part(g, 'cyl', 0x7a5236, [0.03, 1.72, 0], { s: [0.015, 0.16, 0.015], r: [0, 0, -0.35] });
  // 糖针
  const sprinkles = [[0.16, 0.98, 0.2, 0xffd166], [-0.18, 0.9, 0.16, 0x6cb8ff], [0.05, 1.16, 0.22, C.red], [-0.1, 1.22, 0.18, 0xb39ddb], [0.2, 1.12, 0.08, 0xff8fb5], [-0.2, 1.05, 0.05, 0x7dd87d]];
  for (const [x, y, z, c] of sprinkles) part(g, 'box', c, [x, y, z], { s: [0.07, 0.025, 0.025], r: [0.4, x * 4, 0.6] });
  return g;
}

export function makeCookie() {
  const g = group('cookie');
  part(g, 'cyl', 0xdba463, [0, 0.07, 0], { s: [0.34, 0.14, 0.34] });
  part(g, 'cyl', 0xe8b577, [0, 0.1, 0], { s: [0.3, 0.1, 0.3] });
  const chips = [[0.12, 0.15, 0.08], [-0.14, 0.15, 0.06], [0.02, 0.15, -0.15], [0.18, 0.15, -0.1], [-0.06, 0.15, 0.18], [-0.2, 0.15, -0.08]];
  for (const [x, y, z] of chips) part(g, 'sphere', 0x5a3a26, [x, y, z], { s: [0.055, 0.03, 0.055] });
  // 叠一块
  const c2 = group('', [0.06, 0.2, -0.02]);
  c2.rotation.set(0.15, 0.6, -0.12);
  part(c2, 'cyl', 0xdba463, [0, 0.0, 0], { s: [0.3, 0.13, 0.3] });
  for (const [x, , z] of chips.slice(0, 4)) part(c2, 'sphere', 0x5a3a26, [x, 0.07, z], { s: [0.05, 0.03, 0.05] });
  g.add(c2);
  return g;
}

export function makeCake() {
  const g = group('cake');
  part(g, 'cyl', 0xfff6e8, [0, 0.06, 0], { s: [0.62, 0.12, 0.62] });
  part(g, 'cyl', 0xffe3c2, [0, 0.32, 0], { s: [0.52, 0.42, 0.52] });
  part(g, 'cyl', 0xfff6e8, [0, 0.54, 0], { s: [0.54, 0.1, 0.54] });
  part(g, 'cyl', 0xff9ec4, [0, 0.72, 0], { s: [0.42, 0.3, 0.42] });
  part(g, 'cyl', 0xfff6e8, [0, 0.88, 0], { s: [0.44, 0.07, 0.44] });
  // 滴落奶油
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    part(g, 'sphere', 0xfff6e8, [Math.cos(a) * 0.53, 0.46 - (i % 2) * 0.06, Math.sin(a) * 0.53], { s: [0.08, 0.14, 0.08] });
  }
  // 草莓
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.3;
    part(g, 'sphere', C.red, [Math.cos(a) * 0.3, 1.0, Math.sin(a) * 0.3], { s: [0.09, 0.11, 0.09] });
  }
  part(g, 'sphere', C.red, [0, 1.12, 0], { s: [0.11, 0.13, 0.11] });
  // 蜡烛
  for (const [x, z] of [[-0.12, 0.12], [0.12, 0.12], [0, -0.14]]) {
    part(g, 'cyl', 0x8fd8ff, [x, 1.14, z], { s: [0.035, 0.3, 0.035] });
    part(g, 'sphere', 0xffd166, [x, 1.34, z], { s: [0.045, 0.075, 0.045], emissive: 0xffb347, emissiveIntensity: 0.9 });
  }
  return g;
}

export function makeMilk() {
  const g = group('milk');
  part(g, 'cyl', 0xfffaf2, [0, 0.34, 0], { s: [0.26, 0.62, 0.26] });
  part(g, 'cyl', 0xfffaf2, [0, 0.68, 0], { s: [0.2, 0.14, 0.2] });
  part(g, 'cyl', 0x6cb8ff, [0, 0.79, 0], { s: [0.23, 0.1, 0.23] });
  // 蓝色标签
  part(g, 'cyl', 0x8fd0ff, [0, 0.32, 0], { s: [0.265, 0.26, 0.265] });
  part(g, 'sphere', 0xffffff, [0, 0.34, 0.265], { s: [0.1, 0.12, 0.03] });
  return g;
}

export function makeBread() {
  const g = group('bread');
  const b = group('', [0, 0.3, 0]);
  b.rotation.z = Math.PI / 2;
  part(b, 'capsule', 0xd9a05e, [0, 0, 0], { s: [0.27, 0.52, 0.3] });
  g.add(b);
  // 切口
  for (const x of [-0.3, -0.05, 0.2]) {
    part(g, 'box', 0xf5d6a8, [x, 0.5, 0.0], { s: [0.05, 0.07, 0.4], r: [0, 0, 0.45] });
  }
  // 第二块
  const b2 = group('', [0.25, 0.22, 0.35]);
  b2.rotation.set(0.2, 0.5, Math.PI / 2);
  part(b2, 'capsule', 0xe6b273, [0, 0, 0], { s: [0.23, 0.46, 0.26] });
  g.add(b2);
  return g;
}

export function makeEgg() {
  const g = group('egg');
  part(g, 'sphere', 0xfff3e2, [0, 0.34, 0], { s: [0.26, 0.34, 0.26] });
  part(g, 'sphere', 0xffe7cc, [0, 0.68, 0], { s: [0.13, 0.05, 0.13] });
  // 旁边一个小蛋
  part(g, 'sphere', 0xfff8ee, [0.34, 0.22, 0.12], { s: [0.17, 0.22, 0.17] });
  return g;
}

export function makeCarrot() {
  const g = group('carrot');
  const c = group('', [0, 0.5, 0]);
  c.rotation.z = 0.45;
  part(c, 'cone', 0xff8c3a, [0, 0.05, 0], { s: [0.22, 0.9, 0.22], r: [Math.PI, 0, 0] });
  for (const [x, y, z, rz] of [[0, 0.62, 0, 0], [0.1, 0.58, 0.04, -0.4], [-0.1, 0.58, -0.03, 0.4]]) {
    part(c, 'cone', 0x5cc06a, [x, y, z], { s: [0.08, 0.34, 0.08], r: [0, 0, rz] });
  }
  g.add(c);
  // 第二根
  const c2 = group('', [0.25, 0.42, 0.2]);
  c2.rotation.set(0.1, 0.4, 0.9);
  part(c2, 'cone', 0xff9a4a, [0, 0.05, 0], { s: [0.19, 0.75, 0.19], r: [Math.PI, 0, 0] });
  part(c2, 'cone', 0x5cc06a, [0, 0.55, 0], { s: [0.09, 0.3, 0.09] });
  g.add(c2);
  return g;
}

export function makePumpkin() {
  const g = group('pumpkin');
  part(g, 'sphere', 0xff9a3c, [0, 0.36, 0], { s: [0.46, 0.36, 0.46] });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI;
    part(g, 'sphere', 0xffa94f, [0, 0.36, 0], { s: [0.47, 0.34, 0.2], r: [0, a, 0] });
  }
  part(g, 'cyl', 0x5c9a4a, [0, 0.74, 0], { s: [0.07, 0.2, 0.07], r: [0.2, 0, 0.2] });
  part(g, 'sphere', 0x6fcf6a, [0.16, 0.66, 0.1], { s: [0.16, 0.04, 0.1], r: [0, 0, 0.5] });
  // 旁边小南瓜
  part(g, 'sphere', 0xffb05c, [0.56, 0.22, 0.25], { s: [0.28, 0.22, 0.28] });
  part(g, 'cyl', 0x5c9a4a, [0.56, 0.45, 0.25], { s: [0.045, 0.12, 0.045] });
  return g;
}

// ================================================================ 动物
export function makeRabbit() {
  const g = group('rabbit');
  const fur = 0xfff6ee;
  part(g, 'sphere', fur, [0, 0.56, -0.08], { s: [0.42, 0.46, 0.46] });
  part(g, 'sphere', 0xffe4d6, [0, 0.52, 0.25], { s: [0.3, 0.34, 0.22] });
  part(g, 'sphere', fur, [0, 1.14, 0.16], { s: 0.37 });
  // 长耳朵
  for (const sx of [-1, 1]) {
    part(g, 'capsule', fur, [sx * 0.17, 1.7, 0.1], { s: [0.095, 0.42, 0.07], r: [0.08, 0, -sx * 0.14] });
    part(g, 'capsule', 0xffc6d6, [sx * 0.17, 1.68, 0.16], { s: [0.05, 0.32, 0.04], r: [0.08, 0, -sx * 0.14] });
  }
  eyes(g, 1.2, 0.46, 0.145, 0.055);
  part(g, 'sphere', 0xff9eb5, [0, 1.09, 0.52], { s: [0.055, 0.045, 0.04] });
  smile(g, 1.02, 0.47, 0.05);
  part(g, 'sphere', 0xffb0bf, [0.22, 1.08, 0.38], { s: [0.06, 0.04, 0.025] });
  part(g, 'sphere', 0xffb0bf, [-0.22, 1.08, 0.38], { s: [0.06, 0.04, 0.025] });
  // 脚和尾巴
  part(g, 'sphere', fur, [0.24, 0.14, 0.34], { s: [0.17, 0.14, 0.3] });
  part(g, 'sphere', fur, [-0.24, 0.14, 0.34], { s: [0.17, 0.14, 0.3] });
  part(g, 'sphere', fur, [0.42, 0.3, 0.08], { s: [0.13, 0.16, 0.13] });
  part(g, 'sphere', fur, [-0.42, 0.3, 0.08], { s: [0.13, 0.16, 0.13] });
  part(g, 'sphere', fur, [0, 0.6, -0.56], { s: 0.18 });
  g.userData.anim = (t, dt, grp) => {
    // 轻轻蹦跳
    const hop = Math.max(0, Math.sin(t * 2.4));
    grp.position.y = grp.userData.home.y + hop * 0.14;
    grp.scale.y = 1 + hop * 0.04;
  };
  return g;
}

export function makeCat() {
  const g = group('cat');
  const fur = 0xffb45c;
  part(g, 'sphere', fur, [0, 0.5, -0.06], { s: [0.4, 0.46, 0.42] });
  part(g, 'sphere', 0xfff1d6, [0, 0.5, 0.24], { s: [0.28, 0.34, 0.22] });
  part(g, 'sphere', fur, [0, 1.04, 0.12], { s: 0.38 });
  // 耳朵
  for (const sx of [-1, 1]) {
    part(g, 'cone', fur, [sx * 0.24, 1.42, 0.08], { s: [0.16, 0.3, 0.12], r: [0, 0, -sx * 0.28] });
    part(g, 'cone', 0xffc6d6, [sx * 0.24, 1.4, 0.14], { s: [0.09, 0.2, 0.06], r: [0, 0, -sx * 0.28] });
  }
  // 额头花纹
  for (const x of [-0.1, 0, 0.1]) part(g, 'box', 0xe08a3a, [x, 1.36, 0.33], { s: [0.05, 0.16, 0.04], r: [0.25, 0, 0] });
  eyes(g, 1.08, 0.44, 0.15, 0.06);
  part(g, 'sphere', 0xff8fa8, [0, 0.97, 0.5], { s: [0.055, 0.045, 0.04] });
  smile(g, 0.9, 0.45, 0.055);
  // 胡须
  for (const sx of [-1, 1]) {
    for (const dy of [-0.04, 0.04]) {
      part(g, 'box', 0xfffaf0, [sx * 0.34, 0.97 + dy, 0.42], { s: [0.3, 0.018, 0.018], r: [0, sx * 0.5, sx * dy * 3] });
    }
  }
  // 前爪
  part(g, 'capsule', 0xfff1d6, [0.15, 0.24, 0.36], { s: [0.085, 0.16, 0.085] });
  part(g, 'capsule', 0xfff1d6, [-0.15, 0.24, 0.36], { s: [0.085, 0.16, 0.085] });
  // 尾巴
  const tail = group('', [0, 0.35, -0.4]);
  part(tail, 'capsule', fur, [0, 0.1, -0.1], { s: [0.085, 0.5, 0.085], r: [-1.1, 0, 0] });
  part(tail, 'sphere', 0xfff1d6, [0, 0.56, -0.52], { s: 0.11 });
  tail.userData.noMerge = true;
  g.add(tail);
  g.userData.tail = tail;
  g.userData.anim = (t) => {
    tail.rotation.y = Math.sin(t * 1.8) * 0.35;
    tail.rotation.x = Math.sin(t * 1.2) * 0.12;
  };
  return g;
}

export function makeDog() {
  const g = group('dog');
  const fur = 0xc98a5a;
  const dark = 0x9c6438;
  const light = 0xf5dcb8;
  // 身体（四足）
  part(g, 'capsule', fur, [0, 0.72, -0.1], { s: [0.34, 0.42, 0.32], r: [Math.PI / 2, 0, 0] });
  // 腿
  for (const [x, z] of [[0.22, 0.32], [-0.22, 0.32], [0.22, -0.5], [-0.22, -0.5]]) {
    part(g, 'capsule', fur, [x, 0.3, z], { s: [0.105, 0.22, 0.105] });
    part(g, 'sphere', light, [x, 0.07, z + 0.05], { s: [0.12, 0.07, 0.15] });
  }
  // 头
  part(g, 'sphere', fur, [0, 1.14, 0.52], { s: 0.37 });
  part(g, 'sphere', light, [0, 1.02, 0.82], { s: [0.2, 0.16, 0.2] });
  part(g, 'sphere', 0x3a2a22, [0, 1.08, 0.99], { s: [0.075, 0.06, 0.05] });
  // 垂耳
  for (const sx of [-1, 1]) {
    part(g, 'capsule', dark, [sx * 0.35, 1.06, 0.5], { s: [0.09, 0.2, 0.13], r: [0.1, 0, sx * 0.25] });
  }
  eyes(g, 1.22, 0.82, 0.15, 0.058);
  // 舌头
  part(g, 'sphere', 0xff8fa8, [0.05, 0.88, 0.95], { s: [0.07, 0.09, 0.05] });
  // 项圈
  part(g, 'torus', C.red, [0, 0.88, 0.45], { s: 0.26, r: [1.25, 0, 0] });
  part(g, 'sphere', C.yellow, [0, 0.74, 0.68], { s: 0.07 });
  // 尾巴
  const tail = group('', [0, 0.92, -0.56]);
  part(tail, 'capsule', fur, [0, 0.25, -0.1], { s: [0.08, 0.26, 0.08], r: [-0.5, 0, 0] });
  part(tail, 'sphere', light, [0, 0.5, -0.24], { s: 0.1 });
  tail.userData.noMerge = true;
  g.add(tail);
  g.userData.tail = tail;
  g.userData.anim = (t) => {
    tail.rotation.x = Math.sin(t * 6) * 0.28;
    tail.rotation.z = Math.sin(t * 6 + 0.5) * 0.3;
  };
  return g;
}

export function makeBear() {
  const g = group('bear');
  const fur = 0xa8723f;
  const light = 0xe8c69a;
  part(g, 'sphere', fur, [0, 0.7, 0], { s: [0.56, 0.62, 0.46] });
  part(g, 'sphere', light, [0, 0.68, 0.34], { s: [0.36, 0.42, 0.2] });
  part(g, 'sphere', fur, [0, 1.42, 0.04], { s: 0.46 });
  for (const sx of [-1, 1]) {
    part(g, 'sphere', fur, [sx * 0.34, 1.78, 0], { s: 0.17 });
    part(g, 'sphere', light, [sx * 0.34, 1.78, 0.08], { s: 0.09 });
  }
  part(g, 'sphere', light, [0, 1.32, 0.42], { s: [0.2, 0.16, 0.14] });
  part(g, 'sphere', 0x3a2a22, [0, 1.37, 0.54], { s: [0.08, 0.06, 0.05] });
  eyes(g, 1.5, 0.4, 0.16, 0.058);
  smile(g, 1.24, 0.52, 0.055);
  // 手臂
  part(g, 'capsule', fur, [0.58, 0.88, 0.08], { s: [0.15, 0.26, 0.15], r: [0, 0, -0.45] });
  part(g, 'capsule', fur, [-0.58, 0.88, 0.08], { s: [0.15, 0.26, 0.15], r: [0, 0, 0.45] });
  // 腿
  part(g, 'sphere', fur, [0.3, 0.22, 0.22], { s: [0.25, 0.24, 0.32] });
  part(g, 'sphere', fur, [-0.3, 0.22, 0.22], { s: [0.25, 0.24, 0.32] });
  part(g, 'sphere', light, [0.3, 0.22, 0.48], { s: [0.15, 0.14, 0.07] });
  part(g, 'sphere', light, [-0.3, 0.22, 0.48], { s: [0.15, 0.14, 0.07] });
  return g;
}

export function makeSheep() {
  const g = group('sheep');
  const wool = 0xfffaf2;
  const face = 0x5a5560;
  // 腿
  for (const [x, z] of [[0.24, 0.3], [-0.24, 0.3], [0.24, -0.32], [-0.24, -0.32]]) {
    part(g, 'cyl', face, [x, 0.28, z], { s: [0.085, 0.56, 0.085] });
    part(g, 'sphere', 0x3f3a44, [x, 0.06, z], { s: [0.1, 0.06, 0.11] });
  }
  // 羊毛团
  const puffs = [[0, 0.86, -0.05, 0.5], [0.36, 0.8, 0.1, 0.38], [-0.36, 0.8, 0.1, 0.38], [0, 0.82, 0.36, 0.4], [0, 0.88, -0.42, 0.38], [0.24, 1.06, 0.02, 0.34], [-0.24, 1.06, 0.02, 0.34], [0, 1.12, 0.2, 0.32]];
  for (const [x, y, z, s] of puffs) part(g, 'sphere', wool, [x, y, z], { s });
  // 头
  part(g, 'sphere', face, [0, 0.98, 0.68], { s: [0.26, 0.28, 0.27] });
  part(g, 'sphere', wool, [0, 1.24, 0.62], { s: 0.2 });
  for (const sx of [-1, 1]) {
    part(g, 'sphere', face, [sx * 0.28, 1.0, 0.6], { s: [0.11, 0.07, 0.08], r: [0, 0, -sx * 0.4] });
    part(g, 'sphere', 0x2f2a2c, [sx * 0.11, 1.04, 0.9], { s: 0.042 });
    part(g, 'sphere', 0xffffff, [sx * 0.095, 1.056, 0.93], { s: 0.015 });
  }
  part(g, 'sphere', 0xffb0bf, [0, 0.88, 0.93], { s: [0.07, 0.045, 0.04] });
  return g;
}

export function makePig() {
  const g = group('pig');
  const pink = 0xffb0c8;
  const dark = 0xff8fb0;
  part(g, 'sphere', pink, [0, 0.62, 0], { s: [0.46, 0.42, 0.54] });
  part(g, 'sphere', pink, [0, 0.9, 0.5], { s: 0.36 });
  // 鼻子
  part(g, 'cyl', dark, [0, 0.82, 0.82], { s: [0.15, 0.12, 0.13], r: [Math.PI / 2, 0, 0] });
  part(g, 'sphere', 0x8a4a5a, [0.055, 0.82, 0.885], { s: [0.028, 0.04, 0.015] });
  part(g, 'sphere', 0x8a4a5a, [-0.055, 0.82, 0.885], { s: [0.028, 0.04, 0.015] });
  // 耳朵
  for (const sx of [-1, 1]) {
    part(g, 'cone', dark, [sx * 0.24, 1.26, 0.46], { s: [0.13, 0.24, 0.08], r: [0.2, 0, -sx * 0.45] });
  }
  eyes(g, 0.98, 0.78, 0.15, 0.052);
  part(g, 'sphere', 0xff8fa8, [0.22, 0.86, 0.72], { s: [0.065, 0.045, 0.03] });
  part(g, 'sphere', 0xff8fa8, [-0.22, 0.86, 0.72], { s: [0.065, 0.045, 0.03] });
  smile(g, 0.74, 0.84, 0.06);
  // 腿
  for (const [x, z] of [[0.24, 0.28], [-0.24, 0.28], [0.24, -0.3], [-0.24, -0.3]]) {
    part(g, 'cyl', pink, [x, 0.2, z], { s: [0.1, 0.4, 0.1] });
    part(g, 'sphere', 0x6a4a55, [x, 0.05, z], { s: [0.11, 0.06, 0.12] });
  }
  // 卷尾
  part(g, 'torus', dark, [0, 0.74, -0.56], { s: 0.1, r: [0, 0, 0.4] });
  return g;
}

export function makeCow() {
  const g = group('cow');
  const white = 0xfffaf2;
  const black = 0x4a4a55;
  const pink = 0xffb6c4;
  part(g, 'capsule', white, [0, 0.98, -0.05], { s: [0.42, 0.56, 0.42], r: [Math.PI / 2, 0, 0] });
  // 黑斑
  const spots = [[0.38, 1.12, 0.2, 0.24], [-0.36, 0.98, -0.25, 0.28], [0.2, 1.28, -0.35, 0.2], [-0.3, 1.18, 0.35, 0.16], [0.36, 0.86, -0.35, 0.18]];
  for (const [x, y, z, s] of spots) part(g, 'sphere', black, [x, y, z], { s: [0.14, s, s] });
  // 腿
  for (const [x, z] of [[0.26, 0.42], [-0.26, 0.42], [0.26, -0.48], [-0.26, -0.48]]) {
    part(g, 'cyl', white, [x, 0.38, z], { s: [0.115, 0.74, 0.115] });
    part(g, 'cyl', black, [x, 0.07, z], { s: [0.125, 0.14, 0.125] });
  }
  // 头
  part(g, 'sphere', white, [0, 1.28, 0.72], { s: [0.36, 0.34, 0.36] });
  part(g, 'sphere', pink, [0, 1.12, 1.04], { s: [0.24, 0.16, 0.16] });
  part(g, 'sphere', 0x8a4a5a, [0.08, 1.12, 1.18], { s: [0.035, 0.045, 0.02] });
  part(g, 'sphere', 0x8a4a5a, [-0.08, 1.12, 1.18], { s: [0.035, 0.045, 0.02] });
  // 角
  for (const sx of [-1, 1]) {
    part(g, 'cone', 0xffe9b8, [sx * 0.24, 1.62, 0.66], { s: [0.07, 0.26, 0.07], r: [0, 0, -sx * 0.45] });
    part(g, 'sphere', 0xffe0c8, [sx * 0.4, 1.38, 0.62], { s: [0.13, 0.08, 0.1], r: [0, 0, -sx * 0.3] });
  }
  eyes(g, 1.36, 1.02, 0.16, 0.058);
  // 额头黑斑
  part(g, 'sphere', black, [0.16, 1.56, 0.82], { s: [0.14, 0.1, 0.1] });
  // 尾巴
  part(g, 'cyl', white, [0, 0.98, -0.72], { s: [0.04, 0.7, 0.04], r: [-0.35, 0, 0] });
  part(g, 'sphere', black, [0, 0.64, -0.86], { s: [0.09, 0.13, 0.09] });
  // 乳房
  part(g, 'sphere', pink, [0, 0.6, -0.42], { s: [0.2, 0.16, 0.2] });
  return g;
}

export function makeElephant() {
  const g = group('elephant');
  const skin = 0xa8b2c8;
  const light = 0xc8d0e0;
  part(g, 'sphere', skin, [0, 1.02, -0.05], { s: [0.64, 0.58, 0.74] });
  part(g, 'sphere', light, [0, 0.92, 0.25], { s: [0.46, 0.4, 0.48] });
  // 腿
  for (const [x, z] of [[0.34, 0.36], [-0.34, 0.36], [0.34, -0.44], [-0.34, -0.44]]) {
    part(g, 'cyl', skin, [x, 0.36, z], { s: [0.18, 0.72, 0.18] });
    part(g, 'sphere', light, [x, 0.06, z + 0.04], { s: [0.2, 0.09, 0.22] });
  }
  // 头
  part(g, 'sphere', skin, [0, 1.3, 0.68], { s: [0.44, 0.42, 0.42] });
  // 耳朵
  for (const sx of [-1, 1]) {
    part(g, 'sphere', skin, [sx * 0.52, 1.36, 0.5], { s: [0.3, 0.4, 0.08], r: [0, -sx * 0.45, 0] });
    part(g, 'sphere', 0xf2c6d4, [sx * 0.53, 1.34, 0.56], { s: [0.2, 0.28, 0.04], r: [0, -sx * 0.45, 0] });
  }
  // 象鼻
  const trunk = group('', [0, 1.22, 0.98]);
  const segs = [[0, -0.05, 0.08, 0.17], [0, -0.22, 0.14, 0.145], [0, -0.4, 0.2, 0.12], [0, -0.56, 0.3, 0.1], [0, -0.68, 0.44, 0.085]];
  for (const [x, y, z, s] of segs) part(trunk, 'sphere', skin, [x, y, z], { s });
  part(trunk, 'sphere', 0x8a94aa, [0, -0.72, 0.52], { s: [0.06, 0.04, 0.06] });
  trunk.userData.noMerge = true;
  g.add(trunk);
  g.userData.trunk = trunk;
  // 象牙
  for (const sx of [-1, 1]) {
    part(g, 'cone', 0xfffaf0, [sx * 0.18, 1.12, 0.98], { s: [0.055, 0.3, 0.055], r: [1.0, 0, -sx * 0.25] });
  }
  eyes(g, 1.4, 0.98, 0.19, 0.06);
  part(g, 'sphere', 0xffb0bf, [0.28, 1.28, 0.94], { s: [0.07, 0.05, 0.03] });
  part(g, 'sphere', 0xffb0bf, [-0.28, 1.28, 0.94], { s: [0.07, 0.05, 0.03] });
  // 尾巴
  part(g, 'cyl', skin, [0, 1.05, -0.78], { s: [0.035, 0.6, 0.035], r: [-0.5, 0, 0] });
  part(g, 'sphere', 0x7a849a, [0, 0.8, -0.98], { s: [0.06, 0.1, 0.06] });
  g.userData.anim = (t) => {
    trunk.rotation.x = Math.sin(t * 1.2) * 0.12;
    trunk.rotation.z = Math.sin(t * 0.9) * 0.1;
  };
  return g;
}

export function makeMonkey() {
  const g = group('monkey');
  const fur = 0xb57a4a;
  const light = 0xf0d2a8;
  part(g, 'sphere', fur, [0, 0.56, 0], { s: [0.36, 0.42, 0.34] });
  part(g, 'sphere', light, [0, 0.54, 0.24], { s: [0.24, 0.3, 0.18] });
  part(g, 'sphere', fur, [0, 1.06, 0.06], { s: 0.36 });
  part(g, 'sphere', light, [0, 1.0, 0.3], { s: [0.25, 0.22, 0.13] });
  for (const sx of [-1, 1]) {
    part(g, 'sphere', fur, [sx * 0.37, 1.12, 0.04], { s: [0.13, 0.15, 0.08] });
    part(g, 'sphere', light, [sx * 0.38, 1.12, 0.08], { s: [0.08, 0.1, 0.05] });
  }
  eyes(g, 1.1, 0.4, 0.13, 0.052);
  part(g, 'sphere', 0x8a5a3a, [0, 1.0, 0.44], { s: [0.04, 0.03, 0.03] });
  smile(g, 0.92, 0.42, 0.06);
  // 手臂
  part(g, 'capsule', fur, [0.42, 0.66, 0.08], { s: [0.095, 0.26, 0.095], r: [0, 0, -0.35] });
  part(g, 'capsule', fur, [-0.42, 0.66, 0.08], { s: [0.095, 0.26, 0.095], r: [0, 0, 0.35] });
  part(g, 'sphere', light, [0.52, 0.3, 0.12], { s: 0.1 });
  part(g, 'sphere', light, [-0.52, 0.3, 0.12], { s: 0.1 });
  // 脚
  part(g, 'sphere', light, [0.2, 0.1, 0.2], { s: [0.14, 0.1, 0.22] });
  part(g, 'sphere', light, [-0.2, 0.1, 0.2], { s: [0.14, 0.1, 0.22] });
  // 尾巴
  const tail = group('', [0, 0.5, -0.3]);
  part(tail, 'torusThin', fur, [0, 0.25, -0.28], { s: 0.34, r: [0.2, 0.6, 0] });
  part(tail, 'capsule', fur, [0, 0.0, -0.2], { s: [0.05, 0.2, 0.05], r: [-1.0, 0, 0] });
  tail.userData.noMerge = true;
  g.add(tail);
  g.userData.anim = (t) => {
    tail.rotation.y = Math.sin(t * 2) * 0.25;
  };
  return g;
}

export function makeLion() {
  const g = group('lion');
  const fur = 0xffc857;
  const mane = 0xe07a3a;
  const light = 0xfff0d0;
  // 身体
  part(g, 'capsule', fur, [0, 0.86, -0.1], { s: [0.38, 0.5, 0.36], r: [Math.PI / 2, 0, 0] });
  // 腿
  for (const [x, z] of [[0.25, 0.36], [-0.25, 0.36], [0.25, -0.52], [-0.25, -0.52]]) {
    part(g, 'capsule', fur, [x, 0.34, z], { s: [0.115, 0.24, 0.115] });
    part(g, 'sphere', light, [x, 0.08, z + 0.05], { s: [0.13, 0.075, 0.16] });
  }
  // 鬃毛
  part(g, 'sphere', mane, [0, 1.3, 0.5], { s: 0.5 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    part(g, 'sphere', mane, [Math.cos(a) * 0.46, 1.3 + Math.sin(a) * 0.46, 0.42], { s: 0.2 });
  }
  // 头
  part(g, 'sphere', fur, [0, 1.3, 0.58], { s: 0.38 });
  part(g, 'sphere', light, [0, 1.2, 0.86], { s: [0.2, 0.16, 0.15] });
  part(g, 'sphere', 0x7a4a2a, [0, 1.26, 1.0], { s: [0.075, 0.055, 0.045] });
  eyes(g, 1.38, 0.88, 0.15, 0.055);
  smile(g, 1.14, 0.94, 0.055);
  for (const sx of [-1, 1]) {
    part(g, 'sphere', fur, [sx * 0.28, 1.62, 0.5], { s: 0.13 });
    part(g, 'sphere', light, [sx * 0.28, 1.62, 0.56], { s: 0.07 });
  }
  // 尾巴
  const tail = group('', [0, 1.0, -0.62]);
  part(tail, 'capsule', fur, [0, -0.1, -0.3], { s: [0.055, 0.4, 0.055], r: [1.0, 0, 0] });
  part(tail, 'sphere', mane, [0, -0.1, -0.72], { s: 0.13 });
  tail.userData.noMerge = true;
  g.add(tail);
  g.userData.anim = (t) => {
    tail.rotation.y = Math.sin(t * 1.6) * 0.4;
  };
  return g;
}

export function makePanda() {
  const g = group('panda');
  const white = 0xfffaf4;
  const black = 0x3a3a44;
  // 身体
  part(g, 'sphere', white, [0, 0.66, 0], { s: [0.5, 0.56, 0.44] });
  // 肩带
  part(g, 'torus', black, [0, 1.06, 0], { s: [0.44, 0.32, 0.3], r: [Math.PI / 2, 0, 0] });
  // 手臂
  part(g, 'capsule', black, [0.54, 0.78, 0.1], { s: [0.14, 0.22, 0.14], r: [0, 0, -0.6] });
  part(g, 'capsule', black, [-0.54, 0.78, 0.1], { s: [0.14, 0.22, 0.14], r: [0, 0, 0.6] });
  // 腿
  part(g, 'sphere', black, [0.3, 0.2, 0.2], { s: [0.22, 0.22, 0.3] });
  part(g, 'sphere', black, [-0.3, 0.2, 0.2], { s: [0.22, 0.22, 0.3] });
  // 头
  part(g, 'sphere', white, [0, 1.36, 0.04], { s: 0.44 });
  for (const sx of [-1, 1]) {
    part(g, 'sphere', black, [sx * 0.33, 1.72, 0], { s: 0.16 });
    // 黑眼圈
    part(g, 'sphere', black, [sx * 0.17, 1.4, 0.36], { s: [0.13, 0.17, 0.08], r: [0, 0, sx * 0.45] });
    part(g, 'sphere', white, [sx * 0.16, 1.42, 0.43], { s: 0.035 });
    part(g, 'sphere', 0x2f2a2c, [sx * 0.17, 1.4, 0.445], { s: 0.045 });
    part(g, 'sphere', 0xffffff, [sx * 0.155, 1.42, 0.47], { s: 0.016 });
    part(g, 'sphere', 0xffb0bf, [sx * 0.27, 1.24, 0.34], { s: [0.07, 0.045, 0.03] });
  }
  part(g, 'sphere', 0x3a2a2a, [0, 1.28, 0.45], { s: [0.07, 0.05, 0.05] });
  smile(g, 1.18, 0.42, 0.055);
  return g;
}

export function makeFox() {
  const g = group('fox');
  const fur = 0xff8a3c;
  const white = 0xfffaf2;
  const dark = 0x5a3a2a;
  // 身体
  part(g, 'capsule', fur, [0, 0.68, -0.05], { s: [0.3, 0.36, 0.28], r: [Math.PI / 2, 0, 0] });
  part(g, 'sphere', white, [0, 0.64, 0.22], { s: [0.24, 0.26, 0.24] });
  // 腿
  for (const [x, z] of [[0.2, 0.3], [-0.2, 0.3], [0.2, -0.42], [-0.2, -0.42]]) {
    part(g, 'capsule', dark, [x, 0.28, z], { s: [0.085, 0.2, 0.085] });
    part(g, 'sphere', dark, [x, 0.06, z + 0.04], { s: [0.095, 0.06, 0.12] });
  }
  // 头
  part(g, 'sphere', fur, [0, 1.08, 0.42], { s: 0.35 });
  // 脸颊白毛
  for (const sx of [-1, 1]) {
    part(g, 'sphere', white, [sx * 0.18, 0.98, 0.64], { s: [0.16, 0.13, 0.12] });
    // 大尖耳
    part(g, 'cone', fur, [sx * 0.23, 1.48, 0.36], { s: [0.16, 0.34, 0.1], r: [0, 0, -sx * 0.22] });
    part(g, 'cone', dark, [sx * 0.23, 1.5, 0.4], { s: [0.075, 0.2, 0.06], r: [0, 0, -sx * 0.22] });
  }
  part(g, 'sphere', white, [0, 0.98, 0.72], { s: [0.13, 0.1, 0.12] });
  part(g, 'sphere', dark, [0, 1.0, 0.84], { s: [0.055, 0.045, 0.04] });
  eyes(g, 1.14, 0.7, 0.145, 0.05);
  // 大尾巴
  const tail = group('', [0, 0.72, -0.42]);
  part(tail, 'capsule', fur, [0, 0.12, -0.38], { s: [0.18, 0.36, 0.18], r: [1.15, 0, 0] });
  part(tail, 'sphere', white, [0, 0.5, -0.72], { s: [0.16, 0.2, 0.16] });
  tail.userData.noMerge = true;
  g.add(tail);
  g.userData.anim = (t) => {
    tail.rotation.y = Math.sin(t * 1.7) * 0.3;
  };
  return g;
}

export function makeOwl() {
  const g = group('owl');
  const body = 0xb58a6a;
  const light = 0xfff0d6;
  part(g, 'sphere', body, [0, 0.62, 0], { s: [0.42, 0.5, 0.38] });
  part(g, 'sphere', light, [0, 0.54, 0.26], { s: [0.3, 0.36, 0.18] });
  // 耳羽
  for (const sx of [-1, 1]) {
    part(g, 'cone', body, [sx * 0.26, 1.14, 0.02], { s: [0.12, 0.26, 0.1], r: [0, 0, -sx * 0.35] });
  }
  // 眼睛
  for (const sx of [-1, 1]) {
    part(g, 'sphere', 0xfffaf2, [sx * 0.16, 0.86, 0.32], { s: [0.16, 0.17, 0.1] });
    part(g, 'sphere', 0x3a3028, [sx * 0.16, 0.86, 0.41], { s: 0.085 });
    part(g, 'sphere', 0xffffff, [sx * 0.14, 0.89, 0.48], { s: 0.028 });
    part(g, 'sphere', 0xffb0bf, [sx * 0.3, 0.72, 0.27], { s: [0.06, 0.04, 0.03] });
  }
  part(g, 'cone', 0xffb347, [0, 0.72, 0.4], { s: [0.075, 0.16, 0.075], r: [Math.PI / 2, 0, 0] });
  // 翅膀
  for (const sx of [-1, 1]) {
    part(g, 'sphere', 0x9a7358, [sx * 0.4, 0.6, 0.02], { s: [0.12, 0.3, 0.2], r: [0, 0, sx * 0.25] });
  }
  // 爪
  for (const sx of [-1, 1]) {
    part(g, 'sphere', 0xffb347, [sx * 0.15, 0.1, 0.14], { s: [0.08, 0.05, 0.13] });
  }
  // 树桩底座
  part(g, 'cyl', C.trunkDark, [0, 0.02, 0], { s: [0.46, 0.08, 0.46] });
  return g;
}

export function makeBird() {
  const g = group('bird');
  const blue = 0x5fa8ff;
  const light = 0xd6ecff;
  const orange = 0xffa64d;
  part(g, 'sphere', blue, [0, 0.42, 0], { s: [0.28, 0.28, 0.34] });
  part(g, 'sphere', light, [0, 0.38, 0.16], { s: [0.2, 0.2, 0.2] });
  part(g, 'sphere', blue, [0, 0.72, 0.16], { s: 0.22 });
  // 喙
  part(g, 'cone', orange, [0, 0.7, 0.4], { s: [0.07, 0.16, 0.07], r: [Math.PI / 2, 0, 0] });
  // 眼睛
  for (const sx of [-1, 1]) {
    part(g, 'sphere', 0x2f2a2c, [sx * 0.11, 0.76, 0.32], { s: 0.04 });
    part(g, 'sphere', 0xffffff, [sx * 0.1, 0.775, 0.345], { s: 0.015 });
    // 腮红
    part(g, 'sphere', 0xffb0bf, [sx * 0.17, 0.66, 0.28], { s: [0.055, 0.035, 0.025] });
  }
  // 头顶呆毛
  part(g, 'cone', blue, [0, 0.95, 0.12], { s: [0.05, 0.16, 0.05], r: [-0.3, 0, 0.2] });
  // 翅膀
  const wings = [];
  for (const sx of [-1, 1]) {
    const w = group('', [sx * 0.25, 0.48, 0.02]);
    part(w, 'sphere', 0x4a90e2, [sx * 0.06, 0, 0], { s: [0.1, 0.2, 0.26], r: [0, 0, sx * 0.25] });
    w.userData.noMerge = true;
    g.add(w);
    wings.push(w);
  }
  // 尾羽
  for (const rz of [-0.35, 0, 0.35]) part(g, 'sphere', 0x4a90e2, [Math.sin(rz) * 0.22, 0.46, -0.4], { s: [0.07, 0.09, 0.22], r: [0.5, 0, rz] });
  // 脚
  for (const sx of [-1, 1]) {
    part(g, 'cyl', orange, [sx * 0.1, 0.13, 0.02], { s: [0.025, 0.2, 0.025] });
    part(g, 'box', orange, [sx * 0.1, 0.03, 0.07], { s: [0.1, 0.035, 0.16] });
  }
  g.userData.wings = wings;
  g.userData.anim = (t, dt, grp) => {
    const a = grp.userData.phase ?? 0;
    const hop = Math.max(0, Math.sin(t * 3.4 + a));
    grp.position.y = grp.userData.home.y + hop * 0.16;
    grp.rotation.z = Math.sin(t * 1.7 + a) * 0.06;
    const f = hop * 0.9;
    wings[0].rotation.z = f;
    wings[1].rotation.z = -f;
  };
  return g;
}

export function makeChicken() {
  const g = group('chicken');
  const body = 0xfff6e8;
  part(g, 'sphere', body, [0, 0.5, 0], { s: [0.34, 0.36, 0.4] });
  part(g, 'sphere', body, [0, 0.9, 0.2], { s: 0.25 });
  // 鸡冠
  for (const [x, y] of [[0, 1.2], [0.1, 1.16], [-0.1, 1.16]]) part(g, 'sphere', C.red, [x, y, 0.2], { s: [0.075, 0.09, 0.075] });
  // 喙
  part(g, 'cone', 0xffb347, [0, 0.86, 0.48], { s: [0.075, 0.16, 0.075], r: [Math.PI / 2, 0, 0] });
  // 肉垂
  part(g, 'sphere', C.red, [0, 0.75, 0.42], { s: [0.05, 0.08, 0.05] });
  eyes(g, 0.96, 0.4, 0.13, 0.048);
  // 翅膀
  for (const sx of [-1, 1]) part(g, 'sphere', 0xffe9c8, [sx * 0.34, 0.54, 0.0], { s: [0.09, 0.22, 0.24], r: [0, 0, sx * 0.2] });
  // 尾羽
  for (const [x, y, rz] of [[0, 0.86, 0], [0.12, 0.8, -0.4], [-0.12, 0.8, 0.4]]) part(g, 'sphere', 0xffd9a0, [x, y, -0.38], { s: [0.08, 0.2, 0.06], r: [0.5, 0, rz] });
  // 脚
  for (const sx of [-1, 1]) {
    part(g, 'cyl', 0xffb347, [sx * 0.14, 0.14, 0.02], { s: [0.035, 0.28, 0.035] });
    part(g, 'box', 0xffb347, [sx * 0.14, 0.02, 0.08], { s: [0.14, 0.04, 0.22] });
  }
  g.userData.anim = (t, dt, grp) => {
    // 啄米
    const peck = Math.max(0, Math.sin(t * 3.2));
    grp.rotation.x = peck * 0.18;
  };
  return g;
}

export function makeDuck() {
  const g = group('duck');
  const yellow = 0xffd84d;
  part(g, 'sphere', yellow, [0, 0.38, 0], { s: [0.38, 0.32, 0.48] });
  part(g, 'sphere', 0xfff0b0, [0, 0.34, 0.16], { s: [0.26, 0.2, 0.3] });
  part(g, 'sphere', yellow, [0, 0.72, 0.3], { s: 0.26 });
  // 喙
  part(g, 'sphere', 0xff9a3c, [0, 0.67, 0.56], { s: [0.13, 0.06, 0.16] });
  eyes(g, 0.78, 0.49, 0.13, 0.048);
  // 翅膀
  for (const sx of [-1, 1]) part(g, 'sphere', 0xffe27a, [sx * 0.34, 0.42, -0.02], { s: [0.09, 0.2, 0.28], r: [0, 0, sx * 0.25] });
  // 尾
  part(g, 'cone', yellow, [0, 0.5, -0.48], { s: [0.12, 0.24, 0.1], r: [-0.9, 0, 0] });
  g.userData.anim = (t, dt, grp) => {
    grp.rotation.z = Math.sin(t * 1.5) * 0.06;
    grp.position.y = grp.userData.home.y + Math.sin(t * 1.5 + 0.6) * 0.04;
  };
  return g;
}

export function makeFish() {
  const g = group('fish');
  const body = group('', [0, 0.1, 0]);
  part(body, 'sphere', 0xff8a3c, [0, 0, 0], { s: [0.17, 0.3, 0.44] });
  part(body, 'sphere', 0xfff0d6, [0, -0.08, 0.1], { s: [0.15, 0.18, 0.28] });
  // 尾巴
  part(body, 'cone', 0xff6b3c, [0, 0, -0.52], { s: [0.26, 0.3, 0.06], r: [Math.PI / 2, 0, 0] });
  part(body, 'cone', 0xffb04d, [0, 0.3, -0.02], { s: [0.14, 0.22, 0.05], r: [0, 0, 0] });
  for (const sx of [-1, 1]) {
    part(body, 'sphere', 0xffb04d, [sx * 0.17, 0.02, 0.06], { s: [0.05, 0.14, 0.18], r: [0, 0, sx * 0.5] });
    part(body, 'sphere', 0xffffff, [sx * 0.13, 0.08, 0.3], { s: 0.075 });
    part(body, 'sphere', 0x2f2a2c, [sx * 0.15, 0.08, 0.36], { s: 0.045 });
    part(body, 'sphere', 0xffffff, [sx * 0.14, 0.1, 0.395], { s: 0.015 });
  }
  body.userData.noMerge = true;
  g.add(body);
  g.userData.body = body;
  g.userData.anim = (t, dt, grp) => {
    const h = grp.userData.home;
    const a = grp.userData.phase ?? 0;
    const nx = h.x + Math.sin(t * 0.55 + a) * 1.1;
    const nz = h.z + Math.cos(t * 0.55 + a) * 0.7;
    const dx = Math.cos(t * 0.55 + a) * 1.1;
    const dz = -Math.sin(t * 0.55 + a) * 0.7;
    grp.position.x = nx;
    grp.position.z = nz;
    grp.position.y = h.y + Math.sin(t * 3 + a) * 0.035;
    grp.rotation.y = Math.atan2(dx, dz);
    body.rotation.y = Math.sin(t * 7 + a) * 0.12;
  };
  return g;
}

export function makeFrog() {
  const g = group('frog');
  const green = 0x7bd66a;
  const light = 0xe6f5b0;
  part(g, 'sphere', green, [0, 0.3, -0.05], { s: [0.4, 0.3, 0.42] });
  part(g, 'sphere', light, [0, 0.24, 0.22], { s: [0.3, 0.22, 0.24] });
  // 眼睛
  for (const sx of [-1, 1]) {
    part(g, 'sphere', green, [sx * 0.21, 0.56, 0.14], { s: 0.15 });
    part(g, 'sphere', 0xffffff, [sx * 0.21, 0.58, 0.25], { s: 0.11 });
    part(g, 'sphere', 0x2f2a2c, [sx * 0.21, 0.59, 0.32], { s: 0.06 });
    part(g, 'sphere', 0xffffff, [sx * 0.195, 0.615, 0.36], { s: 0.02 });
    // 后腿
    part(g, 'sphere', green, [sx * 0.38, 0.16, -0.12], { s: [0.16, 0.16, 0.24] });
    part(g, 'sphere', green, [sx * 0.3, 0.08, 0.24], { s: [0.12, 0.08, 0.2] });
  }
  smile(g, 0.36, 0.4, 0.09, 0x4a8a3a);
  part(g, 'sphere', 0xffb0bf, [0.26, 0.38, 0.28], { s: [0.06, 0.04, 0.025] });
  part(g, 'sphere', 0xffb0bf, [-0.26, 0.38, 0.28], { s: [0.06, 0.04, 0.025] });
  return g;
}

export function makeTurtle() {
  const g = group('turtle');
  const shell = 0x6fbf5a;
  const skin = 0x9fdc7a;
  // 壳
  part(g, 'halfSphere', shell, [0, 0.26, -0.05], { s: [0.5, 0.42, 0.56] });
  part(g, 'cyl', 0xe8d29a, [0, 0.26, -0.05], { s: [0.5, 0.1, 0.56] });
  // 壳纹
  for (const [x, y, z, s] of [[0, 0.66, -0.05, 0.13], [0.28, 0.52, 0.08, 0.11], [-0.28, 0.52, 0.08, 0.11], [0.16, 0.56, -0.32, 0.1], [-0.16, 0.56, -0.32, 0.1]]) {
    part(g, 'sphere', 0x4f9a44, [x, y, z], { s: [s, s * 0.4, s] });
  }
  // 头
  part(g, 'sphere', skin, [0, 0.42, 0.6], { s: 0.22 });
  eyes(g, 0.48, 0.76, 0.1, 0.045);
  smile(g, 0.36, 0.78, 0.045);
  // 脚
  for (const [x, z] of [[0.42, 0.28], [-0.42, 0.28], [0.42, -0.34], [-0.42, -0.34]]) {
    part(g, 'sphere', skin, [x, 0.1, z], { s: [0.14, 0.09, 0.2] });
  }
  part(g, 'cone', skin, [0, 0.2, -0.62], { s: [0.08, 0.22, 0.07], r: [-1.9, 0, 0] });
  return g;
}

export function makeButterfly() {
  const g = group('butterfly');
  const b = group('', [0, 0, 0]);
  const wings = [];
  for (const sx of [-1, 1]) {
    const w = group('', [0, 0, 0]);
    part(w, 'sphere', 0xff9ec4, [sx * 0.26, 0.05, 0.12], { s: [0.28, 0.025, 0.22] });
    part(w, 'sphere', 0xffd166, [sx * 0.2, 0.05, -0.14], { s: [0.2, 0.025, 0.16] });
    part(w, 'sphere', 0xffffff, [sx * 0.3, 0.075, 0.14], { s: [0.09, 0.02, 0.07] });
    w.userData.noMerge = true;
    b.add(w);
    wings.push(w);
  }
  part(b, 'capsule', 0x5a4a6a, [0, 0, 0], { s: [0.045, 0.16, 0.045], r: [Math.PI / 2, 0, 0] });
  part(b, 'sphere', 0x5a4a6a, [0, 0.02, 0.18], { s: 0.07 });
  for (const sx of [-1, 1]) part(b, 'cyl', 0x5a4a6a, [sx * 0.05, 0.12, 0.22], { s: [0.012, 0.16, 0.012], r: [0.5, 0, -sx * 0.4] });
  g.add(b);
  g.userData.anim = (t, dt, grp) => {
    const h = grp.userData.home;
    const a = grp.userData.phase ?? 0;
    grp.position.x = h.x + Math.sin(t * 0.8 + a) * 1.4;
    grp.position.z = h.z + Math.sin(t * 1.6 + a) * 0.8;
    grp.position.y = h.y + Math.sin(t * 2.4 + a) * 0.25;
    grp.rotation.y = Math.sin(t * 0.8 + a + 1.57) * 0.8;
    const flap = 0.35 + Math.sin(t * 16 + a) * 0.55;
    wings[0].rotation.z = -flap;
    wings[1].rotation.z = flap;
  };
  return g;
}

export function makeBee() {
  const g = group('bee');
  const b = group('', [0, 0, 0]);
  part(b, 'sphere', 0xffd23e, [0, 0, 0], { s: [0.2, 0.18, 0.24] });
  for (const z of [-0.08, 0.08]) part(b, 'torus', 0x3a3335, [0, 0, z], { s: [0.2, 0.18, 0.1] });
  part(b, 'sphere', 0x3a3335, [0, 0, 0.22], { s: 0.13 });
  part(b, 'sphere', 0xffffff, [0.06, 0.03, 0.32], { s: 0.045 });
  part(b, 'sphere', 0xffffff, [-0.06, 0.03, 0.32], { s: 0.045 });
  part(b, 'sphere', 0x2f2a2c, [0.06, 0.03, 0.35], { s: 0.022 });
  part(b, 'sphere', 0x2f2a2c, [-0.06, 0.03, 0.35], { s: 0.022 });
  const wings = [];
  for (const sx of [-1, 1]) {
    const w = group('', [sx * 0.08, 0.14, 0]);
    part(w, 'sphere', 0xdff6ff, [sx * 0.14, 0.06, 0], { s: [0.16, 0.02, 0.11], opacity: 0.8 });
    w.rotation.z = sx * 0.3;
    w.userData.noMerge = true;
    b.add(w);
    wings.push(w);
  }
  g.add(b);
  g.userData.anim = (t, dt, grp) => {
    const h = grp.userData.home;
    const a = grp.userData.phase ?? 0;
    grp.position.x = h.x + Math.sin(t * 1.3 + a) * 0.7;
    grp.position.z = h.z + Math.cos(t * 1.1 + a) * 0.6;
    grp.position.y = h.y + Math.sin(t * 2.8 + a) * 0.14;
    grp.rotation.y = Math.sin(t * 1.3 + a + 1.57) * 0.6;
    const f = Math.sin(t * 30 + a) * 0.45;
    wings[0].rotation.z = -0.3 - f;
    wings[1].rotation.z = 0.3 + f;
  };
  return g;
}

export function makeSnail() {
  const g = group('snail');
  const body = 0xffd9a0;
  const shell = 0xe89a6a;
  // 身体
  part(g, 'capsule', body, [0, 0.16, 0.12], { s: [0.15, 0.32, 0.12], r: [Math.PI / 2, 0, 0] });
  part(g, 'sphere', body, [0, 0.3, 0.46], { s: [0.16, 0.2, 0.16] });
  // 触角
  for (const sx of [-1, 1]) {
    part(g, 'cyl', body, [sx * 0.08, 0.56, 0.5], { s: [0.025, 0.26, 0.025], r: [0.2, 0, -sx * 0.25] });
    part(g, 'sphere', 0x4a3a3a, [sx * 0.115, 0.7, 0.52], { s: 0.05 });
  }
  // 壳（螺旋）
  part(g, 'sphere', shell, [0, 0.46, -0.08], { s: 0.34 });
  part(g, 'torus', 0xc97a4a, [0, 0.46, 0.2], { s: 0.2 });
  part(g, 'torus', 0xc97a4a, [0, 0.46, 0.22], { s: 0.11 });
  part(g, 'sphere', 0xc97a4a, [0, 0.46, 0.24], { s: 0.055 });
  part(g, 'sphere', 0xfff0c0, [0.16, 0.66, 0.04], { s: 0.07 });
  smile(g, 0.3, 0.58, 0.045);
  return g;
}

export function makeHorse() {
  const g = group('horse');
  const fur = 0xb97a4a;
  const dark = 0x6a452a;
  const light = 0xf5e2c8;
  // 身体
  part(g, 'capsule', fur, [0, 1.0, -0.1], { s: [0.4, 0.56, 0.4], r: [Math.PI / 2, 0, 0] });
  // 腿
  for (const [x, z] of [[0.26, 0.42], [-0.26, 0.42], [0.26, -0.52], [-0.26, -0.52]]) {
    part(g, 'capsule', fur, [x, 0.44, z], { s: [0.115, 0.3, 0.115] });
    part(g, 'cyl', dark, [x, 0.1, z], { s: [0.125, 0.2, 0.125] });
  }
  // 脖子
  part(g, 'capsule', fur, [0, 1.5, 0.5], { s: [0.22, 0.36, 0.22], r: [0.55, 0, 0] });
  // 鬃毛
  for (let i = 0; i < 5; i++) {
    part(g, 'sphere', dark, [0, 1.42 + i * 0.14, 0.32 + i * 0.08], { s: [0.09, 0.15, 0.14] });
  }
  // 头
  part(g, 'capsule', fur, [0, 1.92, 0.86], { s: [0.2, 0.2, 0.2], r: [1.15, 0, 0] });
  part(g, 'sphere', light, [0, 1.78, 1.14], { s: [0.18, 0.16, 0.16] });
  part(g, 'sphere', 0x5a3a2a, [0.07, 1.82, 1.26], { s: [0.035, 0.04, 0.025] });
  part(g, 'sphere', 0x5a3a2a, [-0.07, 1.82, 1.26], { s: [0.035, 0.04, 0.025] });
  // 耳朵
  for (const sx of [-1, 1]) {
    part(g, 'cone', fur, [sx * 0.14, 2.26, 0.66], { s: [0.08, 0.22, 0.07], r: [-0.2, 0, -sx * 0.25] });
  }
  // 眼睛
  for (const sx of [-1, 1]) {
    part(g, 'sphere', 0x2f2a2c, [sx * 0.27, 1.98, 0.9], { s: [0.05, 0.06, 0.04] });
    part(g, 'sphere', 0xffffff, [sx * 0.25, 2.0, 0.93], { s: 0.016 });
  }
  // 尾巴
  const tail = group('', [0, 1.12, -0.72]);
  part(tail, 'capsule', dark, [0, -0.34, -0.18], { s: [0.1, 0.44, 0.1], r: [0.4, 0, 0] });
  part(tail, 'sphere', dark, [0, -0.86, -0.34], { s: 0.14 });
  tail.userData.noMerge = true;
  g.add(tail);
  g.userData.anim = (t) => {
    tail.rotation.x = Math.sin(t * 1.5) * 0.2;
  };
  return g;
}

// ================================================================ 场景装饰
export function makeSun() {
  const g = group('sun');
  part(g, 'sphere', 0xffe27a, [0, 0, 0], { s: 4.2, emissive: 0xffc94d, emissiveIntensity: 0.8 });
  addGlow(g, 0xffe08a, 26, [0, 0, 0], 0.85);
  return g;
}

export function makeCloud() {
  const g = group('cloud');
  const white = 0xffffff;
  const puffs = [[0, 0, 0, 1.5], [1.4, -0.2, 0.1, 1.1], [-1.4, -0.15, 0, 1.2], [0.6, 0.55, 0.05, 1.0], [-0.6, 0.45, -0.05, 0.95], [2.3, -0.4, 0, 0.75], [-2.3, -0.45, 0, 0.7]];
  for (const [x, y, z, s] of puffs) {
    part(g, 'sphere', white, [x, y, z], { s: [s, s * 0.72, s] });
  }
  return g;
}

export function makeRainbow(radius = 16) {
  const g = group('rainbow');
  const cols = [0xff8a8a, 0xffb36b, 0xffe07a, 0x9be08a, 0x7fd0f5, 0xb39ddb];
  for (let i = 0; i < cols.length; i++) {
    const r = radius - i * 0.62;
    const torus = new THREE.TorusGeometry(r, 0.34, 8, 64, Math.PI);
    const m = new THREE.Mesh(torus, mat(cols[i], { opacity: 0.92 }));
    m.position.z = -i * 0.02;
    g.add(m);
  }
  return g;
}

export function makeHills() {
  const g = group('hills');
  const hills = [
    [-50, -8, -60, 23, 13, 0x9fd9a0], [10, -10, -72, 29, 18, 0xa8dcc0], [56, -9, -52, 25, 15, 0x9cd0b8],
    [-72, -9, -12, 23, 12, 0xb3d9c0], [72, -8, 2, 24, 13, 0xa9d4b4], [-46, -9, 58, 26, 15, 0xa2d8ae],
    [24, -9, 68, 28, 17, 0xa8d9b8], [66, -9, 46, 23, 12, 0xb0dcc0], [-20, -10, -78, 26, 16, 0x9cd4b4],
  ];
  for (const [x, y, z, rx, ry, c] of hills) {
    part(g, 'sphere', c, [x, y, z], { s: [rx, ry, rx * 0.8] });
  }
  return g;
}

export function makePlane() {
  const g = group('plane');
  part(g, 'capsule', 0xfffaf0, [0, 0, 0], { s: [0.55, 2.0, 0.55], r: [Math.PI / 2, 0, 0] });
  part(g, 'cone', C.red, [0, 0, 2.4], { s: [0.55, 0.7, 0.55], r: [Math.PI / 2, 0, 0] });
  part(g, 'box', C.red, [0, 0.1, 0], { s: [7.2, 0.14, 1.3] });
  part(g, 'box', C.yellow, [0, 0.5, -2.3], { s: [2.6, 0.12, 0.8] });
  part(g, 'box', C.yellow, [0, 0.55, -2.3], { s: [0.14, 0.9, 0.8] });
  for (const sx of [-1, 1]) {
    part(g, 'cyl', 0x5c6672, [sx * 2.6, -0.35, 0.3], { s: [0.38, 0.5, 0.38], r: [Math.PI / 2, 0, 0] });
    part(g, 'box', 0xfffaf0, [sx * 2.6, -0.35, 0.66], { s: [0.12, 1.3, 0.08] });
  }
  // 小窗
  for (let i = -2; i <= 2; i++) {
    part(g, 'sphere', 0xa5e0fb, [0.52, 0.12, i * 0.62], { s: [0.08, 0.13, 0.16] });
    part(g, 'sphere', 0xa5e0fb, [-0.52, 0.12, i * 0.62], { s: [0.08, 0.13, 0.16] });
  }
  g.userData.anim = (t) => {
    const r = 40;
    const a = t * 0.1;
    g.position.set(Math.cos(a) * r, 21 + Math.sin(t * 0.5) * 1.0, Math.sin(a) * r * 0.8 - 6);
    g.rotation.y = Math.atan2(-Math.sin(a) * r, Math.cos(a) * r * 0.8);
    g.rotation.z = 0.18;
  };
  return g;
}

export function makePondBase(rx = 7, rz = 5) {
  // 池塘边缘（不可点击的装饰）：外圈沙地 + 石头 + 芦苇
  const g = group('pondBase');
  // 沙岸
  const sand = part(g, 'cyl', 0xf0d9a8, [0, 0.04, 0], { s: [1, 0.08, 1] });
  sand.scale.set(rx + 0.9, 0.08, rz + 0.9);
  // 石头围边
  const stones = [
    [0.95, 0.15], [0.72, 0.68], [0.2, 0.96], [-0.36, 0.9], [-0.8, 0.58], [-0.96, 0.1], [-0.74, -0.62], [-0.25, -0.95], [0.34, -0.92], [0.82, -0.55],
  ];
  for (let i = 0; i < stones.length; i++) {
    const [a, b] = stones[i];
    const s = 0.26 + (i % 3) * 0.08;
    part(g, 'dodec', i % 2 ? 0xb8c2cc : 0xa5b0bc, [a * (rx + 0.55), 0.1, b * (rz + 0.55)], { s: [s * 1.3, s, s * 1.15], r: [i * 0.4, i * 0.9, 0.2] });
  }
  // 芦苇
  for (const [x, z] of [[-rx - 0.3, -0.4], [-rx - 0.15, 0.15], [rx + 0.2, 1.2], [rx + 0.35, 1.7], [1.2, -rz - 0.25]]) {
    for (const [dx, dz, h] of [[0, 0, 1.5], [0.16, 0.08, 1.2], [-0.12, 0.1, 1.35]]) {
      part(g, 'cyl', 0x6fae5a, [x + dx, h / 2, z + dz], { s: [0.035, h, 0.035] });
      part(g, 'capsule', 0x8a5a3a, [x + dx, h + 0.1, z + dz], { s: [0.07, 0.16, 0.07] });
    }
  }
  return g;
}

// ================================================================ 扩展区域：游乐场
export function makeSlide() {
  const g = group('slide');
  // 梯子
  for (const sx of [-1, 1]) part(g, 'cyl', 0xffd166, [sx * 0.46, 0.98, -1.25], { s: [0.07, 1.96, 0.07] });
  for (const y of [0.4, 0.82, 1.24, 1.66]) part(g, 'box', 0xff8a5b, [0, y, -1.25], { s: [0.9, 0.08, 0.1] });
  // 平台
  part(g, 'box', 0xffd166, [0, 1.74, -0.75], { s: [1.1, 0.12, 1.05] });
  // 护栏
  for (const sx of [-1, 1]) {
    part(g, 'cyl', 0x5bb8f0, [sx * 0.5, 2.15, -1.22], { s: [0.05, 0.8, 0.05] });
    part(g, 'cyl', 0x5bb8f0, [sx * 0.5, 2.15, -0.28], { s: [0.05, 0.8, 0.05] });
    part(g, 'box', 0x5bb8f0, [sx * 0.5, 2.52, -0.75], { s: [0.1, 0.1, 1.0] });
  }
  part(g, 'box', 0x5bb8f0, [0, 2.52, -1.22], { s: [1.1, 0.1, 0.1] });
  // 滑道
  const chute = group('', [0, 1.02, 1.0]);
  chute.rotation.x = 0.5;
  part(chute, 'box', 0x6cb8ff, [0, 0, 0], { s: [0.86, 0.1, 2.85] });
  part(chute, 'box', 0xffffff, [0, 0.065, 0], { s: [0.66, 0.05, 2.78] });
  for (const sx of [-1, 1]) part(chute, 'box', 0xff6b6b, [sx * 0.45, 0.2, 0], { s: [0.08, 0.34, 2.85] });
  g.add(chute);
  // 缓冲垫
  part(g, 'box', 0xffd166, [0, 0.06, 2.44], { s: [1.2, 0.12, 0.72] });
  return g;
}

export function makeSwing() {
  const g = group('swing');
  const frame = 0xffd166;
  // A 字架
  for (const sx of [-1, 1]) {
    part(g, 'cyl', frame, [sx * 1.45, 1.22, 0.34], { s: [0.08, 2.5, 0.08], r: [-0.27, 0, 0] });
    part(g, 'cyl', frame, [sx * 1.45, 1.22, -0.34], { s: [0.08, 2.5, 0.08], r: [0.27, 0, 0] });
  }
  // 顶梁
  part(g, 'cyl', 0xff8a5b, [0, 2.44, 0], { s: [0.09, 3.3, 0.09], r: [0, 0, Math.PI / 2] });
  // 摆动的秋千
  const sw = group('', [0, 2.42, 0]);
  for (const sx of [-1, 1]) part(sw, 'cyl', 0xfffaf0, [sx * 0.32, -0.92, 0], { s: [0.025, 1.84, 0.025] });
  part(sw, 'box', 0xff6b6b, [0, -1.84, 0], { s: [0.78, 0.09, 0.32] });
  part(sw, 'box', 0xffd166, [0, -1.83, 0.17], { s: [0.78, 0.1, 0.02] });
  sw.userData.noMerge = true;
  g.add(sw);
  g.userData.anim = (t) => { sw.rotation.x = Math.sin(t * 1.7) * 0.38; };
  return g;
}

export function makeSeesaw() {
  const g = group('seesaw');
  part(g, 'box', 0x5bb8f0, [0, 0.2, 0], { s: [0.5, 0.4, 0.8] });
  part(g, 'cyl', 0xffd166, [0, 0.46, 0], { s: [0.1, 0.9, 0.1], r: [Math.PI / 2, 0, 0] });
  const board = group('', [0, 0.5, 0]);
  board.rotation.z = 0.07;
  part(board, 'box', 0xff8a5b, [0, 0.05, 0], { s: [3.6, 0.12, 0.44] });
  part(board, 'box', 0xffd166, [0, 0.115, 0], { s: [1.2, 0.03, 0.3] });
  for (const sx of [-1, 1]) {
    part(board, 'box', 0xfffaf0, [sx * 1.45, 0.16, 0], { s: [0.5, 0.08, 0.44] });
    part(board, 'cyl', 0x5bb8f0, [sx * 1.25, 0.34, 0], { s: [0.045, 0.5, 0.045] });
    part(board, 'cyl', 0x5bb8f0, [sx * 1.25, 0.58, 0], { s: [0.05, 0.5, 0.05], r: [Math.PI / 2, 0, 0] });
  }
  board.userData.noMerge = true;
  g.add(board);
  g.userData.anim = (t) => { board.rotation.z = 0.07 + Math.sin(t * 1.4) * 0.09; };
  return g;
}

export function makeSandcastle() {
  const g = group('sandcastle');
  const sand = 0xf2d28e;
  const sandDark = 0xe3bd74;
  part(g, 'cyl', sand, [0, 0.45, 0], { s: [0.46, 0.9, 0.46] });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.4;
    part(g, 'box', sand, [Math.cos(a) * 0.36, 0.95, Math.sin(a) * 0.36], { s: [0.2, 0.18, 0.2] });
  }
  part(g, 'cone', 0xffb347, [0, 1.28, 0], { s: [0.42, 0.5, 0.42] });
  part(g, 'cyl', C.woodDark, [0, 1.68, 0], { s: [0.025, 0.42, 0.025] });
  part(g, 'cone', C.red, [0.15, 1.8, 0], { s: [0.11, 0.26, 0.03], r: [0, 0, -Math.PI / 2] });
  for (const sx of [-1, 1]) {
    part(g, 'cyl', sandDark, [sx * 0.62, 0.32, 0.08], { s: [0.26, 0.64, 0.26] });
    part(g, 'cone', 0xffb347, [sx * 0.62, 0.74, 0.08], { s: [0.3, 0.3, 0.3] });
  }
  part(g, 'box', sandDark, [0, 0.18, 0.28], { s: [1.1, 0.36, 0.24] });
  part(g, 'box', sand, [0, 0.42, 0.3], { s: [1.2, 0.1, 0.3] });
  part(g, 'sphere', 0x8a6a3a, [0, 0.62, 0.45], { s: [0.09, 0.13, 0.04] });
  part(g, 'sphere', 0xffb3d1, [0.5, 0.05, 0.62], { s: [0.12, 0.06, 0.1] });
  part(g, 'sphere', 0xfffaf0, [-0.52, 0.05, 0.56], { s: [0.1, 0.05, 0.09] });
  return g;
}

export function makeXylophone() {
  const g = group('xylophone');
  for (const sx of [-1, 1]) {
    part(g, 'cyl', C.wood, [sx * 0.5, 0.36, 0.28], { s: [0.05, 0.78, 0.05], r: [0.35, 0, 0] });
    part(g, 'cyl', C.wood, [sx * 0.5, 0.36, -0.28], { s: [0.05, 0.78, 0.05], r: [-0.35, 0, 0] });
  }
  part(g, 'box', C.woodDark, [0, 0.62, 0], { s: [1.15, 0.08, 0.14] });
  const cols = [0xff6b6b, 0xffa64d, 0xffd166, 0x7dd87d, 0x5bc8f0, 0x6c8cff, 0xb39ddb, 0xff8fc0];
  for (let i = 0; i < 8; i++) {
    const len = 0.98 - i * 0.075;
    const z = -0.455 + i * 0.13;
    part(g, 'box', cols[i], [0, 0.71, z], { s: [len, 0.055, 0.115] });
    part(g, 'sphere', 0xfffaf0, [len / 2 - 0.08, 0.745, z], { s: [0.025, 0.02, 0.025] });
    part(g, 'sphere', 0xfffaf0, [-len / 2 + 0.08, 0.745, z], { s: [0.025, 0.02, 0.025] });
  }
  for (const [x, z, ry] of [[0.35, 0.52, 0.5], [-0.3, 0.56, -0.4]]) {
    const stick = group('', [x, 0.1, z]);
    stick.rotation.y = ry;
    part(stick, 'cyl', C.wood, [0, 0, 0], { s: [0.025, 0.62, 0.025], r: [0, 0, Math.PI / 2] });
    part(stick, 'sphere', C.red, [0.33, 0, 0], { s: 0.07 });
    g.add(stick);
  }
  return g;
}

// ================================================================ 扩展区域：露营区
export function makeTent() {
  const g = group('tent');
  part(g, 'cone4', 0xff9a52, [0, 1.05, 0], { s: [1.95, 2.1, 1.7], r: [0, Math.PI / 4, 0] });
  part(g, 'box', 0xe07a3a, [0, 0.05, 0], { s: [2.55, 0.1, 2.25] });
  // 门帘（贴合前斜面）
  const door = group('', [0, 0.64, 0.93]);
  door.rotation.x = -0.52;
  part(door, 'cone4', 0x7a3f28, [0, 0, 0], { s: [0.62, 1.15, 0.08], r: [0, Math.PI / 4, 0] });
  part(door, 'cone4', 0xffd166, [-0.3, -0.08, 0.07], { s: [0.28, 0.85, 0.06], r: [0, Math.PI / 4, 0.35] });
  g.add(door);
  part(g, 'cyl', C.woodDark, [0, 2.2, 0], { s: [0.03, 0.42, 0.03] });
  part(g, 'cone', C.blue, [0.16, 2.32, 0], { s: [0.12, 0.28, 0.03], r: [0, 0, -Math.PI / 2] });
  for (const [x, z] of [[1.35, 1.15], [-1.35, 1.15], [1.35, -1.15], [-1.35, -1.15]]) {
    part(g, 'cyl', C.woodDark, [x, 0.12, z], { s: [0.035, 0.3, 0.035], r: [0.3, 0, x > 0 ? -0.3 : 0.3] });
  }
  return g;
}

export function makeCampfire() {
  const g = group('campfire');
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    part(g, 'dodec', i % 2 ? 0xb8c2cc : 0xa2adb8, [Math.cos(a) * 0.62, 0.11, Math.sin(a) * 0.62], { s: [0.22, 0.17, 0.2], r: [i * 0.5, i * 0.9, 0.2] });
  }
  for (const [x, ry, rz] of [[0, 0.4, 1.1], [0.1, 2.3, 1.2], [-0.08, 4.2, 1.0], [0.04, 5.2, 0.9]]) {
    part(g, 'cyl', 0x8a5a3a, [x, 0.16, 0], { s: [0.075, 0.95, 0.075], r: [rz, ry, 0] });
  }
  part(g, 'cyl', 0x6a4228, [0, 0.1, 0], { s: [0.3, 0.14, 0.3] });
  // 火焰（发光材质不参与合并）
  const flames = group('', [0, 0.22, 0]);
  part(flames, 'cone', 0xff7b3a, [0, 0.42, 0], { s: [0.3, 0.85, 0.3], emissive: 0xff5a1a, emissiveIntensity: 0.95 });
  part(flames, 'cone', 0xffa63a, [0.14, 0.3, 0.06], { s: [0.2, 0.6, 0.2], emissive: 0xff7b1a, emissiveIntensity: 0.95, r: [0, 0, -0.25] });
  part(flames, 'cone', 0xffd166, [-0.12, 0.28, -0.05], { s: [0.18, 0.55, 0.18], emissive: 0xffa63a, emissiveIntensity: 0.95, r: [0, 0, 0.22] });
  part(flames, 'cone', 0xfff3c4, [0, 0.24, 0.02], { s: [0.12, 0.42, 0.12], emissive: 0xffe08a, emissiveIntensity: 1 });
  g.add(flames);
  const glow = addGlow(g, 0xffa64d, 2.6, [0, 0.6, 0], 0.8);
  g.userData.anim = (t) => {
    flames.scale.y = 1 + Math.sin(t * 9) * 0.12;
    flames.scale.x = 1 + Math.sin(t * 7 + 1) * 0.06;
    flames.scale.z = 1 + Math.sin(t * 8 + 2) * 0.06;
    flames.rotation.y = t * 1.2;
    glow.material.opacity = 0.72 + Math.sin(t * 8) * 0.1;
  };
  return g;
}

export function makeGuitar() {
  const g = group('guitar');
  const body = group('', [0, 0, 0]);
  body.rotation.z = 0.12;
  part(body, 'sphere', 0xf0a04a, [0, 0.42, 0], { s: [0.42, 0.36, 0.15] });
  part(body, 'sphere', 0xf0a04a, [0, 0.84, 0], { s: [0.33, 0.29, 0.14] });
  part(body, 'sphere', 0xffd9a0, [0, 0.42, 0.12], { s: [0.22, 0.18, 0.04] });
  part(body, 'cyl', 0x5a3a2a, [0, 0.66, 0.15], { s: [0.11, 0.03, 0.11], r: [Math.PI / 2, 0, 0] });
  part(body, 'box', 0x5a3a2a, [0, 0.3, 0.15], { s: [0.22, 0.07, 0.04] });
  part(body, 'box', 0x7a4a2a, [0, 1.42, 0.02], { s: [0.12, 1.1, 0.08] });
  for (const x of [-0.03, 0, 0.03]) part(body, 'box', 0xfffaf0, [x, 1.42, 0.07], { s: [0.012, 1.0, 0.012] });
  for (let i = 0; i < 5; i++) part(body, 'box', 0xfffaf0, [0, 1.0 + i * 0.2, 0.065], { s: [0.13, 0.018, 0.02] });
  part(body, 'box', 0x5a3a2a, [0, 2.1, 0.02], { s: [0.17, 0.3, 0.09] });
  for (const [x, y] of [[0.11, 2.02], [-0.11, 2.02], [0.11, 2.16], [-0.11, 2.16]]) part(body, 'sphere', 0xffd166, [x, y, 0.06], { s: 0.035 });
  g.add(body);
  return g;
}

export function makeBackpack() {
  const g = group('backpack');
  part(g, 'sphere', 0x5b9de0, [0, 0.44, 0], { s: [0.36, 0.44, 0.28] });
  part(g, 'sphere', 0x8fc4f5, [0, 0.32, 0.24], { s: [0.25, 0.2, 0.1] });
  part(g, 'sphere', 0x3f7fc4, [0, 0.74, 0], { s: [0.3, 0.18, 0.22] });
  part(g, 'torusThin', 0x3f7fc4, [0, 0.92, 0], { s: 0.14, r: [Math.PI / 2, 0, 0] });
  part(g, 'box', 0xffd166, [0, 0.5, 0.32], { s: [0.1, 0.12, 0.04] });
  part(g, 'sphere', 0xff6b6b, [0, 0.56, 0.345], { s: 0.04 });
  for (const sx of [-1, 1]) part(g, 'torusThin', 0x3f7fc4, [sx * 0.2, 0.48, -0.26], { s: [0.16, 0.24, 0.1], r: [0.2, 0, 0] });
  return g;
}

export function makeLantern() {
  const g = group('lantern');
  part(g, 'cyl', 0x5c6672, [0, 0.05, 0], { s: [0.22, 0.1, 0.22] });
  part(g, 'cyl', 0xffe9a8, [0, 0.3, 0], { s: [0.16, 0.4, 0.16], emissive: 0xffd97a, emissiveIntensity: 0.95 });
  part(g, 'cyl', 0x5c6672, [0, 0.53, 0], { s: [0.21, 0.07, 0.21] });
  part(g, 'cone', 0x5c6672, [0, 0.65, 0], { s: [0.24, 0.18, 0.24] });
  part(g, 'torusThin', 0x5c6672, [0, 0.85, 0], { s: 0.15 });
  addGlow(g, 0xffd97a, 1.7, [0, 0.32, 0], 0.7);
  return g;
}

export function makeCamera() {
  const g = group('camera');
  part(g, 'box', 0x4a4f5a, [0, 0.28, 0], { s: [0.64, 0.44, 0.32] });
  part(g, 'box', 0x8a93a3, [0, 0.52, 0], { s: [0.66, 0.08, 0.34] });
  part(g, 'cyl', 0x8a93a3, [0, 0.28, 0.22], { s: [0.18, 0.18, 0.18], r: [Math.PI / 2, 0, 0] });
  part(g, 'sphere', 0x8fd8ff, [0, 0.28, 0.32], { s: [0.1, 0.1, 0.05], emissive: 0x5bb8f0, emissiveIntensity: 0.4 });
  part(g, 'sphere', 0xff6b6b, [0.2, 0.6, -0.04], { s: 0.055 });
  part(g, 'box', 0xfffaf0, [-0.22, 0.34, 0.17], { s: [0.14, 0.08, 0.03], emissive: 0xfff3c4, emissiveIntensity: 0.7 });
  part(g, 'sphere', 0x3a3f4a, [0.3, 0.38, 0], { s: [0.05, 0.12, 0.14] });
  part(g, 'torusThin', 0x3a3f4a, [0, 0.34, -0.05], { s: [0.5, 0.42, 0.2], r: [0.3, 0, 0] });
  return g;
}

export function makeLog() {
  const g = group('log');
  const bark = 0x9a6a45;
  const len = 1.7;
  part(g, 'cyl', bark, [0, 0.33, 0], { s: [0.33, len, 0.33], r: [0, 0, Math.PI / 2] });
  for (const sx of [-1, 1]) {
    part(g, 'cyl', 0xf0d2a0, [sx * (len / 2 + 0.005), 0.33, 0], { s: [0.3, 0.03, 0.3], r: [0, 0, Math.PI / 2] });
    part(g, 'cyl', 0xd9b07a, [sx * (len / 2 + 0.015), 0.33, 0], { s: [0.2, 0.02, 0.2], r: [0, 0, Math.PI / 2] });
    part(g, 'cyl', 0xb98a55, [sx * (len / 2 + 0.022), 0.33, 0], { s: [0.09, 0.02, 0.09], r: [0, 0, Math.PI / 2] });
  }
  part(g, 'cyl', bark, [0.35, 0.62, 0.12], { s: [0.06, 0.42, 0.06], r: [0.3, 0, -0.5] });
  part(g, 'sphere', C.leaf2, [0.48, 0.82, 0.18], { s: [0.16, 0.06, 0.1], r: [0, 0, 0.4] });
  for (const [x, z] of [[-0.45, 0.3], [0.1, -0.3], [0.5, 0.28]]) part(g, 'box', 0x855a3a, [x, 0.33, z], { s: [0.34, 0.04, 0.05] });
  return g;
}

// ================================================================ 扩展区域：小镇
let shopSignTex = null;
function getShopSignTexture() {
  if (shopSignTex) return shopSignTex;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  const x = 6, y = 6, w = 500, h = 148, r = 44;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fillStyle = '#ff7b6b';
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#fff6ea';
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 104px "Arial Rounded MT Bold", "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SHOP', 256, 86);
  shopSignTex = new THREE.CanvasTexture(c);
  shopSignTex.colorSpace = THREE.SRGBColorSpace;
  shopSignTex.anisotropy = 4;
  return shopSignTex;
}

export function makeShop() {
  const g = group('shop');
  part(g, 'box', 0xe6d2b4, [0, 0.1, 0], { s: [4.7, 0.2, 3.5] });
  part(g, 'box', 0xfff4e4, [0, 1.45, 0], { s: [4.3, 2.5, 3.1] });
  part(g, 'box', 0xff7b6b, [0, 2.82, 0], { s: [4.7, 0.26, 3.5] });
  part(g, 'box', 0xe85f52, [0, 2.98, 0], { s: [4.3, 0.1, 3.1] });
  // 红白条纹遮阳棚
  const awn = group('', [0, 2.28, 1.95]);
  awn.rotation.x = 0.42;
  for (let i = 0; i < 9; i++) {
    const x = -1.84 + i * 0.46;
    part(awn, 'box', i % 2 ? 0xffffff : 0xff6b6b, [x, 0, 0], { s: [0.46, 0.07, 1.25] });
    part(awn, 'sphere', i % 2 ? 0xffffff : 0xff6b6b, [x, -0.12, 0.62], { s: [0.23, 0.16, 0.06] });
  }
  g.add(awn);
  // 橱窗与商品
  part(g, 'box', 0xffffff, [-1.05, 1.25, 1.57], { s: [1.5, 1.25, 0.08] });
  part(g, 'box', 0xa5e0fb, [-1.05, 1.25, 1.6], { s: [1.32, 1.07, 0.08] });
  part(g, 'box', 0xffffff, [-1.05, 1.25, 1.64], { s: [0.07, 1.07, 0.06] });
  part(g, 'sphere', 0xffd166, [-1.45, 0.9, 1.66], { s: 0.14 });
  part(g, 'sphere', 0xff8fb5, [-1.1, 0.86, 1.66], { s: 0.14 });
  part(g, 'box', 0x6cb8ff, [-0.75, 0.88, 1.66], { s: [0.22, 0.26, 0.08] });
  part(g, 'sphere', 0xff9a52, [-0.72, 1.12, 1.66], { s: 0.1 });
  part(g, 'box', 0xd9a05e, [-1.05, 1.42, 1.66], { s: [0.9, 0.14, 0.06] });
  // 门
  part(g, 'box', 0x8f5f3d, [1.15, 0.98, 1.57], { s: [0.95, 1.76, 0.1] });
  part(g, 'box', 0xffffff, [1.15, 1.86, 1.57], { s: [1.15, 0.12, 0.12] });
  part(g, 'sphere', 0xffd166, [1.5, 0.98, 1.65], { s: 0.06 });
  part(g, 'box', 0xa5e0fb, [1.15, 1.38, 1.62], { s: [0.5, 0.44, 0.04] });
  part(g, 'box', 0xdcc8ab, [1.15, 0.07, 1.95], { s: [1.3, 0.14, 0.6] });
  // 招牌（带贴图，不参与合并）
  const signMat = new THREE.MeshLambertMaterial({ map: getShopSignTexture(), emissive: 0x331111, emissiveIntensity: 0.12 });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.66, 0.1), signMat);
  sign.position.set(0, 3.34, 1.4);
  g.add(sign);
  for (const sx of [-0.8, 0.8]) part(g, 'box', 0x8f5f3d, [sx, 3.3, 1.36], { s: [0.08, 0.66, 0.08] });
  // 屋顶花盆
  part(g, 'cyl', 0xd59a63, [1.5, 3.06, 0.9], { s: [0.24, 0.26, 0.24] });
  part(g, 'sphere', C.leaf1, [1.5, 3.3, 0.9], { s: 0.22 });
  part(g, 'sphere', 0xff8fb5, [1.55, 3.46, 0.92], { s: 0.09 });
  return g;
}

export function makeFountain() {
  const g = group('fountain');
  part(g, 'cyl', 0xe8eef5, [0, 0.3, 0], { s: [1.65, 0.6, 1.65] });
  part(g, 'torus', 0xd2dbe6, [0, 0.6, 0], { s: 1.62, r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', 0x9be4fb, [0, 0.63, 0], { s: [1.42, 0.06, 1.42] });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.2;
    part(g, 'sphere', 0xc2ccd6, [Math.cos(a) * 1.66, 0.34, Math.sin(a) * 1.66], { s: [0.16, 0.14, 0.16] });
  }
  part(g, 'cyl', 0xe8eef5, [0, 0.95, 0], { s: [0.24, 0.8, 0.24] });
  part(g, 'cyl', 0xe8eef5, [0, 1.38, 0], { s: [0.62, 0.14, 0.62] });
  part(g, 'cyl', 0x9be4fb, [0, 1.46, 0], { s: [0.52, 0.04, 0.52] });
  part(g, 'cyl', 0xe8eef5, [0, 1.62, 0], { s: [0.14, 0.36, 0.14] });
  // 水柱（半透明，不合并）
  const jetMat = new THREE.MeshLambertMaterial({ color: 0xbdeeff, transparent: true, opacity: 0.8, emissive: 0x9be4fb, emissiveIntensity: 0.35 });
  const jet = group('', [0, 1.7, 0]);
  const jm = (k, x, y, z, s) => {
    const m = new THREE.Mesh(geo(k), jetMat);
    m.position.set(x, y, z);
    if (typeof s === 'number') m.scale.setScalar(s);
    else m.scale.set(s[0], s[1], s[2]);
    jet.add(m);
    return m;
  };
  jm('cyl', 0, 0.35, 0, [0.07, 0.7, 0.07]);
  jm('sphere', 0, 0.78, 0, 0.16);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    jm('sphere', Math.cos(a) * 0.58, -0.22, Math.sin(a) * 0.58, [0.1, 0.14, 0.1]);
    jm('sphere', Math.cos(a) * 0.82, -0.55, Math.sin(a) * 0.82, [0.085, 0.11, 0.085]);
    jm('sphere', Math.cos(a) * 1.02, -0.84, Math.sin(a) * 1.02, [0.08, 0.09, 0.08]);
  }
  g.add(jet);
  g.userData.anim = (t) => {
    jet.scale.y = 1 + Math.sin(t * 5) * 0.06;
    jet.rotation.y = t * 0.6;
  };
  return g;
}

export function makeBusStop() {
  const g = group('busstop');
  part(g, 'box', 0xff8a5b, [0, 2.32, -0.2], { s: [2.9, 0.12, 1.3] });
  part(g, 'box', 0xffd166, [0, 2.42, -0.2], { s: [3.0, 0.06, 1.4] });
  for (const sx of [-1, 1]) {
    part(g, 'cyl', 0xfffaf0, [sx * 1.25, 1.16, -0.62], { s: [0.06, 2.32, 0.06] });
    part(g, 'cyl', 0xfffaf0, [sx * 1.25, 1.16, 0.2], { s: [0.06, 2.32, 0.06] });
  }
  // 候车长椅
  part(g, 'box', C.wood, [0, 0.55, -0.3], { s: [1.9, 0.1, 0.46] });
  for (const sx of [-1, 1]) part(g, 'box', 0x8f5f3d, [sx * 0.8, 0.27, -0.3], { s: [0.1, 0.54, 0.4] });
  part(g, 'box', 0xdc9f66, [0, 0.92, -0.52], { s: [1.9, 0.42, 0.08] });
  // 站牌
  part(g, 'cyl', 0x8a93a3, [1.65, 1.35, 0.35], { s: [0.06, 2.7, 0.06] });
  part(g, 'cyl', 0x8a93a3, [1.65, 0.06, 0.35], { s: [0.22, 0.12, 0.22] });
  part(g, 'cyl', 0x4a90e2, [1.65, 2.5, 0.39], { s: [0.42, 0.1, 0.42], r: [Math.PI / 2, 0, 0] });
  part(g, 'torus', 0xffffff, [1.65, 2.5, 0.45], { s: 0.42 });
  part(g, 'box', 0xffffff, [1.65, 2.48, 0.46], { s: [0.42, 0.26, 0.03] });
  part(g, 'box', 0xa5e0fb, [1.65, 2.52, 0.48], { s: [0.34, 0.12, 0.02] });
  part(g, 'sphere', 0x3a3f4a, [1.54, 2.37, 0.47], { s: [0.06, 0.06, 0.03] });
  part(g, 'sphere', 0x3a3f4a, [1.76, 2.37, 0.47], { s: [0.06, 0.06, 0.03] });
  part(g, 'box', 0xffd166, [1.65, 2.98, 0.35], { s: [0.7, 0.2, 0.08] });
  return g;
}

export function makeTrafficLight() {
  const g = group('trafficlight');
  part(g, 'cyl', 0x5c6672, [0, 0.08, 0], { s: [0.24, 0.16, 0.24] });
  part(g, 'cyl', 0x6f7b88, [0, 1.35, 0], { s: [0.07, 2.7, 0.07] });
  part(g, 'box', 0x3a3f4a, [0, 2.42, 0.02], { s: [0.44, 1.16, 0.36] });
  part(g, 'box', 0x2f3440, [0, 2.42, 0.22], { s: [0.36, 1.08, 0.06] });
  part(g, 'sphere', 0xff5a5a, [0, 2.78, 0.2], { s: [0.14, 0.14, 0.1], emissive: 0xff3030, emissiveIntensity: 0.95 });
  part(g, 'sphere', 0xffd166, [0, 2.42, 0.2], { s: [0.14, 0.14, 0.1], emissive: 0x806010, emissiveIntensity: 0.5 });
  part(g, 'sphere', 0x5fdc8a, [0, 2.06, 0.2], { s: [0.14, 0.14, 0.1], emissive: 0x1a6030, emissiveIntensity: 0.5 });
  part(g, 'box', 0x3a3f4a, [0, 1.25, 0.06], { s: [0.24, 0.4, 0.12] });
  part(g, 'sphere', 0xff5a5a, [0, 1.34, 0.13], { s: [0.07, 0.07, 0.04], emissive: 0xff3030, emissiveIntensity: 0.8 });
  part(g, 'sphere', 0x5fdc8a, [0, 1.16, 0.13], { s: [0.07, 0.07, 0.04], emissive: 0x1a6030, emissiveIntensity: 0.4 });
  part(g, 'sphere', 0x6f7b88, [0, 3.06, 0], { s: 0.09 });
  return g;
}

export function makeSign() {
  const g = group('sign');
  part(g, 'cyl', C.woodDark, [0, 1.1, 0], { s: [0.07, 2.2, 0.07] });
  part(g, 'sphere', C.woodDark, [0, 2.24, 0], { s: 0.1 });
  part(g, 'box', 0xd9c9b0, [0, 0.06, 0], { s: [0.5, 0.12, 0.5] });
  const boards = [
    [0.38, 1.95, 0.2, 0xffd166, 1.0, 1],
    [-0.34, 1.58, -0.45, 0xff8fb5, 0.92, -1],
    [0.3, 1.22, 0.3, 0x8fd8ff, 0.86, 1],
  ];
  for (const [x, y, ry, col, w, dir] of boards) {
    const b = group('', [x, y, 0]);
    b.rotation.y = ry;
    part(b, 'box', col, [0, 0, 0], { s: [w, 0.26, 0.07] });
    part(b, 'cone', col, [dir * (w / 2 + 0.08), 0, 0], { s: [0.16, 0.2, 0.05], r: [0, 0, (-dir * Math.PI) / 2] });
    part(b, 'box', 0xffffff, [-dir * 0.1, 0.02, 0.04], { s: [w * 0.52, 0.05, 0.02] });
    part(b, 'box', 0xffffff, [-dir * 0.16, -0.07, 0.04], { s: [w * 0.4, 0.04, 0.02] });
    g.add(b);
  }
  return g;
}

export function makePiano() {
  const g = group('piano');
  const black = 0x3a3335;
  part(g, 'box', black, [0, 0.75, 0], { s: [1.7, 1.3, 0.62] });
  part(g, 'box', 0x2f2a2c, [0, 1.44, 0], { s: [1.76, 0.1, 0.7] });
  part(g, 'box', 0x2f2a2c, [0, 0.12, 0], { s: [1.74, 0.16, 0.66] });
  // 键盘与黑键
  part(g, 'box', 0xfffaf2, [0, 0.84, 0.42], { s: [1.42, 0.09, 0.3] });
  for (const x of [-0.5, -0.38, -0.13, 0.13, 0.26, 0.5]) part(g, 'box', 0x2f2a2c, [x, 0.9, 0.46], { s: [0.07, 0.07, 0.17] });
  // 谱架与乐谱
  const stand = group('', [0, 1.22, 0.36]);
  stand.rotation.x = -0.28;
  part(stand, 'box', 0xfff1d6, [0, 0, 0], { s: [0.82, 0.52, 0.06] });
  part(stand, 'box', 0xfffaf2, [0, 0.02, 0.045], { s: [0.66, 0.36, 0.03] });
  for (const [x, dy] of [[-0.2, -0.02], [-0.05, 0.04], [0.1, -0.01], [0.24, 0.03]]) part(stand, 'sphere', 0x4a3f7a, [x, 0.02 + dy, 0.065], { s: 0.025 });
  g.add(stand);
  // 琴腿
  for (const sx of [-1, 1]) {
    part(g, 'box', black, [sx * 0.7, 0.25, 0.2], { s: [0.12, 0.5, 0.12] });
    part(g, 'box', black, [sx * 0.7, 0.25, -0.2], { s: [0.12, 0.5, 0.12] });
  }
  // 琴凳
  part(g, 'box', 0xff8a6b, [0, 0.52, 1.05], { s: [0.95, 0.14, 0.46] });
  part(g, 'box', 0xffd9c8, [0, 0.6, 1.05], { s: [0.86, 0.06, 0.38] });
  for (const [x, z] of [[-0.38, 0.88], [0.38, 0.88], [-0.38, 1.22], [0.38, 1.22]]) part(g, 'box', 0x8f5f3d, [x, 0.25, z], { s: [0.09, 0.5, 0.09] });
  // 顶部小装饰
  part(g, 'cyl', 0xffd166, [-0.55, 1.58, 0], { s: [0.12, 0.18, 0.12] });
  part(g, 'sphere', 0xff8fb5, [-0.55, 1.74, 0], { s: 0.13 });
  part(g, 'box', 0x8fd8ff, [0.5, 1.62, 0], { s: [0.32, 0.26, 0.06] });
  return g;
}

// ================================================================ 扩展区域：运动场
let netTex = null;
function getNetTexture() {
  if (netTex) return netTex;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 64, 64);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 64; i += 16) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 64); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(64, i); ctx.stroke();
  }
  netTex = new THREE.CanvasTexture(c);
  netTex.wrapS = netTex.wrapT = THREE.RepeatWrapping;
  netTex.colorSpace = THREE.SRGBColorSpace;
  return netTex;
}

export function makeGoal() {
  const g = group('goal');
  const white = 0xffffff;
  const w = 1.5;
  const h = 1.65;
  const d = 1.1;
  for (const sx of [-1, 1]) {
    part(g, 'cyl', white, [sx * w, h / 2, 0], { s: [0.07, h, 0.07] });
    part(g, 'cyl', white, [sx * w, 0.85, -d / 2], { s: [0.05, 1.95, 0.05], r: [0.6, 0, 0] });
  }
  part(g, 'cyl', white, [0, h, 0], { s: [0.07, w * 2 + 0.14, 0.07], r: [0, 0, Math.PI / 2] });
  part(g, 'cyl', white, [0, 0.05, -d], { s: [0.05, w * 2, 0.05], r: [0, 0, Math.PI / 2] });
  // 球网
  const netMat = new THREE.MeshBasicMaterial({ map: getNetTexture(), transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w * 2, h), netMat);
  back.position.set(0, h / 2 + 0.05, -d);
  g.add(back);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(w * 2, d), netMat);
  top.rotation.x = -Math.PI / 2;
  top.position.set(0, h, -d / 2);
  g.add(top);
  for (const sx of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.PlaneGeometry(d, h), netMat);
    side.rotation.y = Math.PI / 2;
    side.position.set(sx * w, h / 2 + 0.05, -d / 2);
    g.add(side);
  }
  return g;
}

export function makeHoop() {
  const g = group('hoop');
  part(g, 'cyl', 0x8a93a3, [0, 0.1, 0], { s: [0.36, 0.2, 0.36] });
  part(g, 'cyl', 0x6f7b88, [0, 1.5, 0], { s: [0.085, 3.0, 0.085] });
  part(g, 'box', 0xfffaf2, [0, 2.95, 0.14], { s: [1.32, 0.92, 0.08] });
  part(g, 'box', 0xff6b6b, [0, 3.02, 0.19], { s: [0.62, 0.44, 0.03] });
  part(g, 'box', 0xfffaf2, [0, 3.02, 0.2], { s: [0.52, 0.34, 0.03] });
  part(g, 'torus', 0xff7b3a, [0, 2.52, 0.52], { s: 0.3, r: [Math.PI / 2, 0, 0] });
  part(g, 'box', 0xff7b3a, [0, 2.52, 0.24], { s: [0.1, 0.06, 0.28] });
  const netMat = new THREE.MeshBasicMaterial({ map: getNetTexture(), transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false });
  const net = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.2, 0.42, 10, 1, true), netMat);
  net.position.set(0, 2.3, 0.52);
  g.add(net);
  return g;
}

export function makeSkateboard() {
  const g = group('skateboard');
  part(g, 'box', 0xff6b6b, [0, 0.24, 0], { s: [0.52, 0.08, 1.3] });
  part(g, 'box', 0xffd166, [0, 0.245, 0], { s: [0.3, 0.085, 1.1] });
  for (const sz of [-1, 1]) {
    part(g, 'box', 0xff6b6b, [0, 0.3, sz * 0.74], { s: [0.46, 0.07, 0.26], r: [-0.45, 0, 0] });
    part(g, 'box', 0x8a93a3, [0, 0.15, sz * 0.42], { s: [0.46, 0.06, 0.12] });
    for (const sx of [-1, 1]) {
      part(g, 'cyl', 0xfffaf2, [sx * 0.27, 0.11, sz * 0.42], { s: [0.11, 0.1, 0.11], r: [0, 0, Math.PI / 2] });
      part(g, 'cyl', 0x8a93a3, [sx * 0.3, 0.11, sz * 0.42], { s: [0.05, 0.1, 0.05], r: [0, 0, Math.PI / 2] });
    }
  }
  return g;
}

export function makeScooter() {
  const g = group('scooter');
  part(g, 'box', 0x6cb8ff, [0, 0.24, -0.12], { s: [0.3, 0.08, 1.12] });
  part(g, 'box', 0xffd166, [0, 0.29, -0.12], { s: [0.2, 0.02, 0.9] });
  part(g, 'cyl', 0x3a3f4a, [0, 0.17, 0.62], { s: [0.17, 0.11, 0.17], r: [0, 0, Math.PI / 2] });
  part(g, 'cyl', 0xdfe6ee, [0, 0.17, 0.62], { s: [0.08, 0.12, 0.08], r: [0, 0, Math.PI / 2] });
  part(g, 'cyl', 0x3a3f4a, [0, 0.14, -0.74], { s: [0.14, 0.1, 0.14], r: [0, 0, Math.PI / 2] });
  part(g, 'cyl', 0xdfe6ee, [0, 0.14, -0.74], { s: [0.065, 0.11, 0.065], r: [0, 0, Math.PI / 2] });
  part(g, 'cyl', 0xdfe6ee, [0, 0.92, 0.52], { s: [0.05, 1.36, 0.05], r: [-0.16, 0, 0] });
  part(g, 'cyl', 0xff6b6b, [0, 1.6, 0.42], { s: [0.045, 0.62, 0.045], r: [0, 0, Math.PI / 2] });
  for (const sx of [-1, 1]) part(g, 'cyl', 0x3a3f4a, [sx * 0.31, 1.6, 0.42], { s: [0.06, 0.14, 0.06], r: [0, 0, Math.PI / 2] });
  part(g, 'cyl', 0xdfe6ee, [0, 0.38, 0.57], { s: [0.045, 0.46, 0.045], r: [-0.16, 0, 0] });
  part(g, 'sphere', 0xff6b6b, [0, 0.29, -0.74], { s: [0.13, 0.07, 0.24] });
  return g;
}

export function makeTrophy() {
  const g = group('trophy');
  part(g, 'box', 0x5a3a2a, [0, 0.09, 0], { s: [0.56, 0.18, 0.56] });
  part(g, 'box', 0x3a2a22, [0, 0.23, 0], { s: [0.4, 0.12, 0.4] });
  part(g, 'box', 0xffd166, [0, 0.09, 0.285], { s: [0.3, 0.09, 0.02] });
  part(g, 'cyl', 0xffc94d, [0, 0.4, 0], { s: [0.09, 0.24, 0.09] });
  part(g, 'cone', 0xffc94d, [0, 0.8, 0], { s: [0.36, 0.56, 0.36], r: [Math.PI, 0, 0] });
  part(g, 'torus', 0xffd166, [0, 1.06, 0], { s: 0.36, r: [Math.PI / 2, 0, 0] });
  for (const sx of [-1, 1]) part(g, 'torusThin', 0xffc94d, [sx * 0.38, 0.82, 0], { s: 0.16 });
  part(g, 'sphere', 0xffe08a, [0, 1.12, 0], { s: 0.09 });
  return g;
}

// ================================================================ 扩展区域：农场 / 森林 / 池塘新增
export function makeTractor() {
  const g = group('tractor');
  const green = 0x5fbf5a;
  for (const sx of [-1, 1]) {
    part(g, 'cyl', 0x3a3f4a, [sx * 0.62, 0.56, -0.38], { s: [0.56, 0.34, 0.56], r: [0, 0, Math.PI / 2] });
    part(g, 'cyl', 0xffd166, [sx * 0.65, 0.56, -0.38], { s: [0.28, 0.36, 0.28], r: [0, 0, Math.PI / 2] });
    part(g, 'cyl', 0x3a3f4a, [sx * 0.52, 0.32, 0.74], { s: [0.32, 0.24, 0.32], r: [0, 0, Math.PI / 2] });
    part(g, 'cyl', 0xffd166, [sx * 0.55, 0.32, 0.74], { s: [0.15, 0.26, 0.15], r: [0, 0, Math.PI / 2] });
  }
  part(g, 'box', green, [0, 0.8, 0.12], { s: [1.0, 0.56, 1.7] });
  part(g, 'box', green, [0, 0.95, 0.66], { s: [0.82, 0.5, 0.78] });
  part(g, 'box', 0x3a3f4a, [0, 0.92, 1.07], { s: [0.7, 0.36, 0.06] });
  for (const sx of [-1, 1]) part(g, 'sphere', 0xffe9a8, [sx * 0.26, 0.92, 1.08], { s: 0.09, emissive: 0xffe08a, emissiveIntensity: 0.7 });
  part(g, 'box', green, [0, 1.45, -0.36], { s: [0.92, 0.78, 0.74] });
  part(g, 'box', 0xa5e0fb, [0, 1.52, -0.36], { s: [0.96, 0.42, 0.5] });
  part(g, 'box', 0xff8a5b, [0, 1.9, -0.36], { s: [1.04, 0.1, 0.86] });
  part(g, 'cyl', 0x3a3f4a, [0.36, 1.36, 0.62], { s: [0.05, 0.8, 0.05] });
  part(g, 'cyl', 0x3a3f4a, [0.36, 1.78, 0.62], { s: [0.08, 0.1, 0.08] });
  part(g, 'box', 0x3a3f4a, [0, 1.18, -0.2], { s: [0.5, 0.14, 0.4] });
  part(g, 'box', 0x3a3f4a, [0, 1.38, -0.42], { s: [0.5, 0.36, 0.1] });
  part(g, 'torus', 0x3a3f4a, [0, 1.34, 0.08], { s: 0.18, r: [0.5, 0, 0] });
  return g;
}

export function makeHay() {
  const g = group('hay');
  part(g, 'sphere', 0xf2c94c, [0, 0.52, 0], { s: [0.78, 0.62, 0.78] });
  part(g, 'sphere', 0xf7d566, [0.12, 1.04, 0.05], { s: [0.52, 0.44, 0.52] });
  part(g, 'sphere', 0xe8b93a, [-0.5, 0.3, 0.35], { s: [0.3, 0.24, 0.3] });
  const straw = [[0.3, 1.4, 0.1, 0.5], [-0.25, 1.38, -0.15, -0.5], [0.05, 1.45, 0.2, 0.2], [0.55, 0.5, 0.45, 1.1], [-0.6, 0.4, -0.3, -1.0]];
  for (const [x, y, z, rz] of straw) part(g, 'cyl', 0xffe08a, [x, y, z], { s: [0.025, 0.42, 0.025], r: [0.3, 0, rz] });
  part(g, 'cyl', C.wood, [-0.7, 0.8, 0.3], { s: [0.045, 1.7, 0.045], r: [0.15, 0, 0.25] });
  for (const dx of [-0.12, 0, 0.12]) part(g, 'cyl', 0x8a93a3, [-0.95 + dx, 1.55, 0.5], { s: [0.03, 0.5, 0.03], r: [0.15, 0, 0.25] });
  return g;
}

export function makeSquirrel() {
  const g = group('squirrel');
  const fur = 0xd98a4a;
  const light = 0xffe4c0;
  part(g, 'sphere', fur, [0, 0.34, 0], { s: [0.25, 0.3, 0.26] });
  part(g, 'sphere', light, [0, 0.32, 0.16], { s: [0.17, 0.21, 0.13] });
  part(g, 'sphere', fur, [0, 0.7, 0.08], { s: 0.23 });
  for (const sx of [-1, 1]) {
    part(g, 'sphere', fur, [sx * 0.14, 0.9, 0.05], { s: [0.08, 0.11, 0.07] });
    part(g, 'sphere', light, [sx * 0.14, 0.9, 0.09], { s: [0.04, 0.06, 0.03] });
  }
  eyes(g, 0.74, 0.27, 0.1, 0.04);
  part(g, 'sphere', 0x4a3020, [0, 0.66, 0.3], { s: [0.04, 0.03, 0.03] });
  smile(g, 0.6, 0.27, 0.045);
  for (const sx of [-1, 1]) {
    part(g, 'sphere', 0xffb0bf, [sx * 0.15, 0.66, 0.2], { s: [0.045, 0.03, 0.02] });
    part(g, 'sphere', fur, [sx * 0.14, 0.42, 0.2], { s: 0.08 });
    part(g, 'sphere', light, [sx * 0.14, 0.07, 0.2], { s: [0.11, 0.07, 0.17] });
  }
  const tail = group('', [0, 0.38, -0.22]);
  part(tail, 'sphere', fur, [0, 0.1, -0.12], { s: 0.22 });
  part(tail, 'sphere', fur, [0, 0.42, -0.2], { s: 0.25 });
  part(tail, 'sphere', 0xe8a45e, [0, 0.74, -0.1], { s: 0.2 });
  part(tail, 'sphere', light, [0, 0.92, 0.02], { s: [0.13, 0.15, 0.13] });
  tail.userData.noMerge = true;
  g.add(tail);
  g.userData.anim = (t) => { tail.rotation.x = Math.sin(t * 2.2) * 0.12; tail.rotation.z = Math.sin(t * 1.6) * 0.08; };
  return g;
}

export function makeDeer() {
  const g = group('deer');
  const fur = 0xd9a066;
  const light = 0xffe9cc;
  const dark = 0x8a5a3a;
  part(g, 'capsule', fur, [0, 0.86, -0.05], { s: [0.27, 0.36, 0.25], r: [Math.PI / 2, 0, 0] });
  part(g, 'sphere', light, [0, 0.74, 0.12], { s: [0.2, 0.18, 0.3] });
  for (const [x, z] of [[0.17, 0.3], [-0.17, 0.3], [0.17, -0.42], [-0.17, -0.42]]) {
    part(g, 'capsule', fur, [x, 0.36, z], { s: [0.065, 0.26, 0.065] });
    part(g, 'cyl', dark, [x, 0.06, z], { s: [0.07, 0.12, 0.07] });
  }
  part(g, 'capsule', fur, [0, 1.3, 0.38], { s: [0.13, 0.28, 0.13], r: [0.35, 0, 0] });
  part(g, 'sphere', fur, [0, 1.66, 0.56], { s: 0.25 });
  part(g, 'sphere', light, [0, 1.58, 0.78], { s: [0.13, 0.11, 0.14] });
  part(g, 'sphere', 0x4a3020, [0, 1.6, 0.92], { s: [0.06, 0.045, 0.04] });
  eyes(g, 1.72, 0.74, 0.11, 0.045);
  for (const sx of [-1, 1]) {
    part(g, 'sphere', 0xffb0bf, [sx * 0.17, 1.6, 0.68], { s: [0.05, 0.035, 0.02] });
    part(g, 'sphere', fur, [sx * 0.24, 1.82, 0.5], { s: [0.14, 0.08, 0.07], r: [0, 0, -sx * 0.5] });
    part(g, 'sphere', 0xffd0d8, [sx * 0.24, 1.82, 0.55], { s: [0.08, 0.04, 0.03], r: [0, 0, -sx * 0.5] });
    const antler = group('', [sx * 0.11, 1.88, 0.56]);
    part(antler, 'cyl', 0xc9a06a, [0, 0.2, 0], { s: [0.03, 0.44, 0.03], r: [0, 0, -sx * 0.25] });
    part(antler, 'cyl', 0xc9a06a, [sx * 0.1, 0.3, 0.02], { s: [0.025, 0.26, 0.025], r: [0, 0, -sx * 0.8] });
    part(antler, 'cyl', 0xc9a06a, [sx * 0.04, 0.42, -0.04], { s: [0.025, 0.24, 0.025], r: [0.5, 0, -sx * 0.4] });
    g.add(antler);
  }
  for (const [x, y, z] of [[0.12, 1.08, 0.12], [-0.14, 1.06, 0.02], [0.05, 1.08, -0.2], [-0.1, 1.04, -0.32], [0.18, 1.02, -0.12]]) {
    part(g, 'sphere', 0xfff3e0, [x, y, z], { s: [0.06, 0.045, 0.06] });
  }
  part(g, 'sphere', light, [0, 0.98, -0.58], { s: 0.1 });
  return g;
}

export function makeHedgehog() {
  const g = group('hedgehog');
  const fur = 0xd9a066;
  const light = 0xffe4c4;
  const spike = 0x6a4a35;
  part(g, 'sphere', fur, [0, 0.28, -0.02], { s: [0.42, 0.32, 0.46] });
  part(g, 'sphere', light, [0, 0.24, 0.3], { s: [0.22, 0.19, 0.22] });
  part(g, 'sphere', 0x3a2a22, [0, 0.24, 0.5], { s: [0.06, 0.05, 0.05] });
  eyes(g, 0.32, 0.42, 0.1, 0.04);
  for (const sx of [-1, 1]) {
    part(g, 'sphere', fur, [sx * 0.13, 0.11, 0.12], { s: [0.09, 0.07, 0.13] });
    part(g, 'sphere', fur, [sx * 0.18, 0.11, -0.28], { s: [0.09, 0.07, 0.13] });
    part(g, 'sphere', 0xffb0bf, [sx * 0.15, 0.3, 0.36], { s: [0.045, 0.03, 0.02] });
  }
  const spikes = [
    [0, 0.62, -0.05, 0, 0], [0.2, 0.56, 0.1, 0.5, 0.2], [-0.2, 0.56, 0.1, -0.5, 0.2],
    [0.3, 0.46, -0.15, 0.9, 0], [-0.3, 0.46, -0.15, -0.9, 0], [0.12, 0.56, -0.28, 0.3, -0.6],
    [-0.12, 0.56, -0.28, -0.3, -0.6], [0.34, 0.38, 0.1, 1.1, 0.3], [-0.34, 0.38, 0.1, -1.1, 0.3],
    [0.2, 0.48, -0.34, 0.5, -0.8], [-0.2, 0.48, -0.34, -0.5, -0.8], [0, 0.5, -0.42, 0, -1.0],
    [0.36, 0.34, -0.22, 1.2, -0.3], [-0.36, 0.34, -0.22, -1.2, -0.3], [0.1, 0.4, 0.3, 0.3, 0.6],
    [-0.1, 0.4, 0.3, -0.3, 0.6], [0.28, 0.42, 0.26, 0.8, 0.4], [-0.28, 0.42, 0.26, -0.8, 0.4],
    [0, 0.56, 0.2, 0, 0.4], [0.16, 0.6, -0.18, 0.35, -0.3], [-0.16, 0.6, -0.18, -0.35, -0.3],
  ];
  for (const [x, y, z, rz, rx] of spikes) part(g, 'cone', spike, [x, y, z], { s: [0.075, 0.22, 0.075], r: [rx, 0, -rz] });
  return g;
}

export function makeSwan() {
  const g = group('swan');
  const white = 0xfffaf4;
  const cream = 0xffeedd;
  part(g, 'sphere', white, [0, 0.32, -0.05], { s: [0.4, 0.32, 0.56] });
  part(g, 'sphere', cream, [0, 0.26, 0.2], { s: [0.3, 0.22, 0.36] });
  for (const sx of [-1, 1]) part(g, 'sphere', white, [sx * 0.34, 0.44, -0.1], { s: [0.12, 0.22, 0.4], r: [0.15, sx * 0.2, sx * 0.2] });
  part(g, 'sphere', white, [0, 0.44, -0.52], { s: [0.16, 0.14, 0.24], r: [-0.6, 0, 0] });
  for (const [x, y, z, s] of [[0, 0.58, 0.32, 0.13], [0, 0.8, 0.4, 0.115], [0, 1.02, 0.42, 0.1], [0, 1.22, 0.36, 0.095]]) part(g, 'sphere', white, [x, y, z], { s });
  part(g, 'sphere', white, [0, 1.32, 0.36], { s: [0.14, 0.13, 0.15] });
  part(g, 'cone', 0xff9a3c, [0, 1.28, 0.56], { s: [0.075, 0.2, 0.065], r: [Math.PI / 2, 0, 0] });
  part(g, 'sphere', 0x3a3335, [0, 1.37, 0.47], { s: [0.07, 0.055, 0.06] });
  for (const sx of [-1, 1]) {
    part(g, 'sphere', 0x2f2a2c, [sx * 0.08, 1.36, 0.46], { s: 0.035 });
    part(g, 'sphere', 0xffffff, [sx * 0.07, 1.375, 0.485], { s: 0.013 });
  }
  g.userData.anim = (t, dt, grp) => {
    grp.position.y = grp.userData.home.y + Math.sin(t * 1.4 + 1) * 0.03;
    grp.rotation.z = Math.sin(t * 1.1) * 0.04;
  };
  return g;
}

// ================================================================ 扩展区域：食物 / 玩具 / 交通新增
export function makeSandwich() {
  const g = group('sandwich');
  const r = [0, 0.52, 0];
  part(g, 'tri', 0xf0c27a, [0, 0.08, 0], { s: [0.62, 0.09, 0.62], r });
  part(g, 'tri', 0x6fcf6a, [0, 0.16, 0], { s: [0.66, 0.06, 0.66], r });
  part(g, 'tri', 0xff7b6b, [0, 0.21, 0], { s: [0.56, 0.05, 0.56], r });
  part(g, 'tri', 0xffd166, [0, 0.26, 0], { s: [0.6, 0.05, 0.6], r });
  part(g, 'tri', 0xf0c27a, [0, 0.34, 0], { s: [0.62, 0.09, 0.62], r });
  for (const [x, z] of [[-0.1, 0.05], [0.08, 0.1], [0.02, -0.12], [-0.16, -0.1]]) part(g, 'sphere', 0xfff3d6, [x, 0.39, z], { s: [0.03, 0.018, 0.045] });
  return g;
}

export function makeJuice() {
  const g = group('juice');
  part(g, 'box', 0xffa64d, [0, 0.28, 0], { s: [0.36, 0.56, 0.36] });
  part(g, 'box', 0xfffaf0, [0, 0.58, 0], { s: [0.38, 0.06, 0.38] });
  part(g, 'box', 0xfffaf0, [0, 0.66, 0], { s: [0.24, 0.1, 0.24] });
  part(g, 'cyl', 0xff6b6b, [0.08, 0.86, 0.02], { s: [0.03, 0.42, 0.03], r: [0, 0, -0.25] });
  part(g, 'cyl', 0xffffff, [0, 0.3, 0.185], { s: [0.15, 0.02, 0.15], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', 0xff8a3a, [0, 0.3, 0.195], { s: [0.11, 0.02, 0.11], r: [Math.PI / 2, 0, 0] });
  part(g, 'sphere', 0x6fcf6a, [0.06, 0.39, 0.2], { s: [0.05, 0.025, 0.02], r: [0, 0, 0.4] });
  return g;
}

export function makeCheese() {
  const g = group('cheese');
  const y = 0xffd166;
  const hole = 0xe0a93a;
  part(g, 'tri', y, [0, 0.16, 0], { s: [0.52, 0.32, 0.52], r: [0, 0.3, 0] });
  for (const [x, yy, z, s] of [[-0.12, 0.33, 0.06, 0.07], [0.14, 0.33, 0.0, 0.055], [0.0, 0.33, -0.16, 0.06], [0.2, 0.14, 0.2, 0.06], [-0.2, 0.14, 0.12, 0.055]]) {
    part(g, 'sphere', hole, [x, yy, z], { s: [s, s * 0.4, s] });
  }
  return g;
}

export function makeRobot() {
  const g = group('robot');
  const metal = 0x9fb8d0;
  const blue = 0x6cb8ff;
  for (const sx of [-1, 1]) {
    part(g, 'capsule', 0x4a7fc4, [sx * 0.17, 0.34, 0], { s: [0.085, 0.16, 0.085] });
    part(g, 'box', 0x4a7fc4, [sx * 0.17, 0.07, 0.04], { s: [0.24, 0.12, 0.34] });
  }
  part(g, 'box', blue, [0, 0.98, 0], { s: [0.68, 0.62, 0.46] });
  part(g, 'box', 0xfffaf2, [0, 1.0, 0.24], { s: [0.38, 0.3, 0.04] });
  part(g, 'sphere', C.red, [-0.09, 1.04, 0.27], { s: 0.055 });
  part(g, 'sphere', C.yellow, [0.02, 1.04, 0.27], { s: 0.055 });
  part(g, 'sphere', 0x5fdc8a, [0.13, 1.04, 0.27], { s: 0.055 });
  part(g, 'box', 0x4a7fc4, [0, 0.86, 0.25], { s: [0.26, 0.05, 0.03] });
  for (const sx of [-1, 1]) {
    part(g, 'capsule', metal, [sx * 0.45, 1.0, 0], { s: [0.075, 0.2, 0.075], r: [0, 0, -sx * 0.25] });
    part(g, 'sphere', C.red, [sx * 0.52, 0.68, 0], { s: 0.1 });
    part(g, 'box', 0xffd166, [sx * 0.6, 0.62, 0], { s: [0.12, 0.08, 0.16] });
  }
  part(g, 'box', metal, [0, 1.58, 0], { s: [0.54, 0.44, 0.42] });
  part(g, 'sphere', 0x9be4fb, [0.14, 1.62, 0.22], { s: [0.085, 0.085, 0.04], emissive: 0x6fd0f0, emissiveIntensity: 0.8 });
  part(g, 'sphere', 0x9be4fb, [-0.14, 1.62, 0.22], { s: [0.085, 0.085, 0.04], emissive: 0x6fd0f0, emissiveIntensity: 0.8 });
  for (const x of [-0.1, 0, 0.1]) part(g, 'box', 0x3a3f4a, [x, 1.45, 0.22], { s: [0.06, 0.05, 0.03] });
  for (const sx of [-1, 1]) part(g, 'sphere', C.red, [sx * 0.3, 1.58, 0], { s: [0.06, 0.09, 0.09] });
  part(g, 'cyl', 0x6f7b88, [0, 1.92, 0], { s: [0.03, 0.26, 0.03] });
  part(g, 'sphere', C.red, [0, 2.08, 0], { s: 0.07 });
  return g;
}

export function makePuzzle() {
  const g = group('puzzle');
  const cols = [0xff6b6b, 0xffd166, 0x6cb8ff, 0x7dd87d];
  const pos = [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]];
  pos.forEach(([x, z], i) => {
    const piece = group('', [x, 0, z]);
    piece.rotation.y = (i - 1.5) * 0.12;
    part(piece, 'box', cols[i], [0, 0.06, 0], { s: [0.52, 0.1, 0.52] });
    part(piece, 'sphere', cols[i], [0.28, 0.06, 0], { s: [0.1, 0.09, 0.13] });
    part(piece, 'sphere', cols[i], [0, 0.06, -0.28], { s: [0.13, 0.09, 0.1] });
    part(piece, 'sphere', 0xfffaf0, [0, 0.115, 0], { s: [0.12, 0.02, 0.12] });
    g.add(piece);
  });
  return g;
}

export function makeRocket() {
  const g = group('rocket');
  for (let i = 0; i < 3; i++) {
    const fin = group('', [0, 0, 0]);
    fin.rotation.y = (i / 3) * TAU + 0.5;
    part(fin, 'box', C.red, [0.4, 0.42, 0], { s: [0.34, 0.6, 0.1], r: [0, 0, -0.25] });
    part(fin, 'cone', C.red, [0.6, 0.14, 0], { s: [0.16, 0.28, 0.08], r: [0, 0, -Math.PI / 2] });
    g.add(fin);
  }
  part(g, 'cyl', 0xfffaf2, [0, 0.95, 0], { s: [0.32, 1.3, 0.32] });
  part(g, 'cyl', 0x8fd8ff, [0, 0.5, 0], { s: [0.325, 0.16, 0.325] });
  part(g, 'cone', C.red, [0, 1.9, 0], { s: [0.32, 0.62, 0.32] });
  part(g, 'torus', 0x8a93a3, [0, 1.2, 0.3], { s: 0.17 });
  part(g, 'sphere', 0x8fd8ff, [0, 1.2, 0.3], { s: [0.16, 0.16, 0.06], emissive: 0x4aa8e0, emissiveIntensity: 0.4 });
  part(g, 'cyl', 0x8a93a3, [0, 0.26, 0], { s: [0.22, 0.16, 0.22] });
  part(g, 'cone', 0xffb347, [0, 0.08, 0], { s: [0.2, 0.3, 0.2], r: [Math.PI, 0, 0], emissive: 0xff8a3a, emissiveIntensity: 0.8 });
  return g;
}

export function makeTruck() {
  const g = group('truck');
  part(g, 'box', 0x3a3f4a, [0, 0.42, 0], { s: [1.36, 0.2, 3.2] });
  part(g, 'box', 0x5b9de0, [0, 1.2, -0.55], { s: [1.5, 1.3, 2.0] });
  part(g, 'box', 0x4a86c8, [0, 1.88, -0.55], { s: [1.56, 0.12, 2.06] });
  for (const sx of [-1, 1]) part(g, 'box', 0x4a86c8, [sx * 0.76, 1.2, -0.55], { s: [0.04, 1.0, 0.08] });
  part(g, 'box', 0xff8a5b, [0, 0.95, 1.15], { s: [1.32, 1.0, 1.0] });
  part(g, 'box', 0xffa47a, [0, 1.52, 1.05], { s: [1.34, 0.12, 0.9] });
  part(g, 'box', 0xa5e0fb, [0, 1.2, 1.62], { s: [1.14, 0.44, 0.06] });
  part(g, 'box', 0xffffff, [0, 0.66, 1.66], { s: [0.6, 0.18, 0.06] });
  for (const sx of [-1, 1]) part(g, 'sphere', 0xffe9a8, [sx * 0.46, 0.86, 1.64], { s: 0.1, emissive: 0xffe08a, emissiveIntensity: 0.7 });
  for (const sx of [-1, 1]) {
    for (const sz of [1.1, -0.9, -1.3]) {
      part(g, 'cyl', 0x3a3f4a, [sx * 0.7, 0.36, sz], { s: [0.36, 0.24, 0.36], r: [0, 0, Math.PI / 2] });
      part(g, 'cyl', 0xdfe6ee, [sx * 0.73, 0.36, sz], { s: [0.18, 0.24, 0.18], r: [0, 0, Math.PI / 2] });
    }
  }
  return g;
}
