// 室内扩展家具与生活用品低模（79 个新词）：全部底部 y=0（挂墙/悬挂类以中心为原点，由布局 y 决定高度）、正面朝 +Z
import { group, part, C, TAU } from '../core.js';

// ============================================================ 主卧（5）
export function makeDressingTable() {
  const g = group('dressingtable');
  const wood = 0xd9a56b, dark = 0xa8723f, light = 0xf3e3c8;
  part(g, 'box', wood, [0, 0.62, 0], { s: [1.1, 0.36, 0.5] });
  part(g, 'box', dark, [0, 0.82, 0], { s: [1.16, 0.06, 0.54] });
  for (const x of [-0.34, 0.34]) {
    part(g, 'box', light, [x, 0.62, 0.26], { s: [0.56, 0.24, 0.04] });
    part(g, 'sphere', 0xffd166, [x, 0.62, 0.3], { s: 0.045 });
  }
  for (const x of [-0.5, 0.5]) for (const z of [-0.2, 0.2]) part(g, 'box', dark, [x, 0.22, z], { s: [0.08, 0.44, 0.08] });
  // 台面镜子
  part(g, 'box', 0xc98f5a, [0, 1.22, -0.2], { s: [0.72, 0.74, 0.06] });
  part(g, 'box', 0xcdeeff, [0, 1.22, -0.16], { s: [0.6, 0.62, 0.03], emissive: 0x9fd8ff, emissiveIntensity: 0.35 });
  part(g, 'box', 0xffffff, [-0.16, 1.36, -0.13], { s: [0.07, 0.34, 0.01], r: [0, 0, 0.5] });
  // 小抽屉与香水瓶
  part(g, 'box', dark, [0, 0.42, 0.26], { s: [0.9, 0.22, 0.04] });
  part(g, 'sphere', 0xffd166, [0, 0.42, 0.3], { s: 0.04 });
  return g;
}

export function makeStool() {
  const g = group('stool');
  part(g, 'cyl', 0xffb8c8, [0, 0.42, 0], { s: [0.24, 0.1, 0.24] });
  part(g, 'cyl', 0xff9ec4, [0, 0.46, 0], { s: [0.2, 0.03, 0.2] });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU;
    part(g, 'cyl', 0xc98f5a, [Math.cos(a) * 0.16, 0.2, Math.sin(a) * 0.16], { s: [0.035, 0.4, 0.035], r: [Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16] });
  }
  return g;
}

export function makeCurtain() {
  const g = group('curtain');
  // 向两侧拉开的窗帘：中间露出窗户，方便分别点读“窗帘 / 窗户”（B2）
  part(g, 'cyl', 0xc98f5a, [0, 0.86, 0], { s: [0.03, 1.94, 0.03], r: [0, 0, Math.PI / 2] });
  for (const x of [-0.96, 0.96]) part(g, 'sphere', 0xffd166, [x, 0.86, 0], { s: 0.06 });
  for (const sx of [-1, 1]) {
    // 每侧 3 幅布帘，覆盖 |x| 0.40 ~ 0.96，中间留出 0.8m 窗口
    for (let i = 0; i < 3; i++) {
      part(g, 'box', i % 2 ? 0xffb3d1 : 0xffd9e6, [sx * (0.5 + i * 0.19), -0.02 + (i % 2) * 0.03, 0.02], { s: [0.2, 1.64, 0.05] });
    }
    part(g, 'box', 0xff8fb5, [sx * 0.66, 0.1, 0.04], { s: [0.5, 0.1, 0.07] });
  }
  part(g, 'box', 0xfff1f6, [0, 0.84, 0.04], { s: [1.9, 0.09, 0.04] });
  return g;
}

export function makePajamas() {
  const g = group('pajamas');
  part(g, 'box', 0x9dc0ea, [0, 0.04, 0], { s: [0.42, 0.08, 0.32] });
  part(g, 'box', 0xcfe3f7, [0, 0.12, 0], { s: [0.38, 0.08, 0.28] });
  part(g, 'box', 0xfff1d6, [0, 0.19, 0], { s: [0.16, 0.06, 0.26] });
  part(g, 'sphere', 0xffd166, [0.06, 0.22, 0.06], { s: 0.03 });
  part(g, 'sphere', 0xffd166, [-0.06, 0.22, 0.06], { s: 0.03 });
  return g;
}

export function makeHanger() {
  const g = group('hanger');
  part(g, 'torusThin', 0xc98f5a, [0, 0.3, 0], { s: 0.1, r: [0, 0, 0] });
  part(g, 'cyl', 0xc98f5a, [0, 0.22, 0], { s: [0.018, 0.14, 0.018] });
  part(g, 'box', 0xc98f5a, [0.22, 0.12, 0], { s: [0.5, 0.04, 0.04], r: [0, 0, 0.42] });
  part(g, 'box', 0xc98f5a, [-0.22, 0.12, 0], { s: [0.5, 0.04, 0.04], r: [0, 0, -0.42] });
  part(g, 'box', 0xc98f5a, [0, 0.22, 0], { s: [0.1, 0.04, 0.04] });
  part(g, 'box', 0x6cb8ff, [0, -0.12, 0], { s: [0.42, 0.42, 0.05] });
  for (const sx of [-1, 1]) part(g, 'box', 0x6cb8ff, [sx * 0.27, -0.05, 0], { s: [0.14, 0.26, 0.05], r: [0, 0, -sx * 0.35] });
  return g;
}

// ============================================================ 儿童房（6）
export function makeBunkBed() {
  const g = group('bunkbed');
  const wood = 0xc98f5a, dark = 0xa8723f, mat1 = 0xffc6dd, mat2 = 0x9dc0ea, white = 0xfffaf0;
  for (const x of [-0.78, 0.78]) for (const z of [-0.98, 0.98]) part(g, 'box', wood, [x, 0.9, z], { s: [0.12, 1.8, 0.12] });
  // 下铺
  part(g, 'box', dark, [0, 0.3, 0], { s: [1.56, 0.14, 1.96] });
  part(g, 'box', white, [0, 0.42, 0], { s: [1.46, 0.14, 1.86] });
  part(g, 'box', mat1, [0, 0.47, 0.28], { s: [1.48, 0.1, 1.2] });
  part(g, 'box', 0xfff1d6, [0, 0.51, -0.72], { s: [0.62, 0.12, 0.32] });
  // 上铺
  part(g, 'box', dark, [0, 1.06, 0], { s: [1.56, 0.12, 1.96] });
  part(g, 'box', white, [0, 1.16, 0], { s: [1.46, 0.1, 1.86] });
  part(g, 'box', mat2, [0, 1.2, 0.28], { s: [1.48, 0.08, 1.2] });
  part(g, 'box', 0xfff1d6, [0, 1.24, -0.72], { s: [0.62, 0.1, 0.32] });
  // 护栏
  for (const z of [-0.6, 0, 0.6]) part(g, 'box', wood, [0.78, 1.5, z], { s: [0.08, 0.5, 0.08] });
  part(g, 'box', wood, [0.78, 1.7, 0], { s: [0.09, 0.08, 1.9] });
  part(g, 'box', wood, [0, 1.7, -0.98], { s: [1.56, 0.08, 0.08] });
  // 梯子
  for (const z of [-0.18, 0.18]) part(g, 'box', dark, [-0.92, 0.72, z], { s: [0.07, 1.44, 0.07] });
  for (const y of [0.35, 0.7, 1.05]) part(g, 'box', wood, [-0.92, y, 0], { s: [0.07, 0.06, 0.4] });
  // 小旗装饰
  part(g, 'box', 0xffd166, [0.78, 1.82, 0.94], { s: [0.03, 0.3, 0.03] });
  part(g, 'box', 0xff6b6b, [0.9, 1.9, 0.94], { s: [0.22, 0.14, 0.03] });
  return g;
}

export function makeToyBox() {
  const g = group('toybox');
  const wood = 0xffb066, dark = 0xe08a3a, light = 0xffd9a8;
  part(g, 'box', dark, [0, 0.24, 0], { s: [0.9, 0.48, 0.55] });
  part(g, 'box', wood, [0, 0.26, 0], { s: [0.86, 0.42, 0.51] });
  part(g, 'box', light, [0, 0.02, 0], { s: [0.92, 0.06, 0.57] });
  // 打开的盖子
  part(g, 'box', wood, [0, 0.6, -0.3], { s: [0.9, 0.1, 0.5], r: [-0.9, 0, 0] });
  // 露出的玩具
  part(g, 'sphere', 0xff6b6b, [-0.2, 0.52, 0.04], { s: 0.16 });
  part(g, 'box', 0x6cb8ff, [0.16, 0.5, 0.02], { s: [0.2, 0.2, 0.2], r: [0, 0.4, 0.2] });
  part(g, 'box', 0xffd166, [0.02, 0.52, -0.14], { s: [0.18, 0.18, 0.18], r: [0.2, 0.3, 0] });
  part(g, 'sphere', 0x7dd87d, [0.3, 0.5, -0.08], { s: 0.11 });
  part(g, 'box', 0xfff1d6, [0, 0.34, 0.26], { s: [0.24, 0.14, 0.03] });
  part(g, 'sphere', 0xff8fb5, [0, 0.34, 0.29], { s: 0.05 });
  return g;
}

export function makeNightLight() {
  const g = group('nightlight');
  part(g, 'cyl', 0xfff1d6, [0, 0.04, 0], { s: [0.14, 0.08, 0.14] });
  part(g, 'cyl', 0xffe9c0, [0, 0.16, 0], { s: [0.08, 0.18, 0.08] });
  part(g, 'halfSphere', 0xffd166, [0, 0.24, 0], { s: [0.18, 0.16, 0.18], emissive: 0xffd97a, emissiveIntensity: 0.85 });
  for (const [x, z] of [[0.08, 0.06], [-0.07, 0.08], [0.02, -0.09]]) part(g, 'sphere', 0xfff6d6, [x, 0.3, z], { s: 0.035 });
  return g;
}

export function makeRockingHorse() {
  const g = group('rockinghorse');
  const wood = 0xd9a56b, dark = 0xa8723f, body = 0xffc6a0, mane = 0xff8fb5;
  // 摇杆
  for (const z of [-0.26, 0.26]) {
    part(g, 'torus', wood, [0, 0.16, z], { s: [0.46, 0.3, 0.3], r: [0, 0, 0], });
  }
  part(g, 'box', wood, [0, 0.14, -0.26], { s: [0.86, 0.07, 0.08] });
  part(g, 'box', wood, [0, 0.14, 0.26], { s: [0.86, 0.07, 0.08] });
  for (const x of [-0.26, 0.26]) for (const z of [-0.2, 0.2]) part(g, 'cyl', dark, [x, 0.42, z], { s: [0.045, 0.5, 0.045] });
  // 马身与头
  part(g, 'box', body, [0, 0.72, 0], { s: [0.36, 0.34, 0.74] });
  part(g, 'box', body, [0, 1.02, 0.34], { s: [0.26, 0.46, 0.28], r: [0.35, 0, 0] });
  part(g, 'box', body, [0, 1.22, 0.52], { s: [0.24, 0.26, 0.4] });
  for (const sx of [-1, 1]) {
    part(g, 'cone', body, [sx * 0.09, 1.38, 0.46], { s: [0.06, 0.14, 0.06] });
    part(g, 'sphere', 0x2f2a2c, [sx * 0.1, 1.26, 0.68], { s: 0.04 });
  }
  for (let i = 0; i < 4; i++) part(g, 'sphere', mane, [0, 1.3 - i * 0.12, 0.36 - i * 0.04], { s: [0.08, 0.1, 0.14] });
  part(g, 'box', 0xff8fb5, [0, 0.94, 0], { s: [0.38, 0.08, 0.36] });
  part(g, 'sphere', mane, [0, 0.82, -0.42], { s: [0.1, 0.18, 0.14] });
  return g;
}

export function makePiggyBank() {
  const g = group('piggybank');
  const pink = 0xffb3c8, deep = 0xff8fb0;
  part(g, 'sphere', pink, [0, 0.2, 0], { s: [0.24, 0.2, 0.3] });
  part(g, 'cyl', deep, [0, 0.2, 0.27], { s: [0.09, 0.06, 0.09], r: [Math.PI / 2, 0, 0] });
  for (const sx of [-1, 1]) {
    part(g, 'cone', deep, [sx * 0.14, 0.36, 0.08], { s: [0.07, 0.12, 0.05], r: [0, 0, -sx * 0.4] });
    part(g, 'sphere', 0x2f2a2c, [sx * 0.11, 0.28, 0.22], { s: 0.03 });
    part(g, 'cyl', deep, [sx * 0.12, 0.05, 0.14], { s: [0.05, 0.1, 0.05] });
    part(g, 'cyl', deep, [sx * 0.12, 0.05, -0.14], { s: [0.05, 0.1, 0.05] });
  }
  part(g, 'box', 0x8a5a3a, [0, 0.4, 0], { s: [0.12, 0.02, 0.03] });
  part(g, 'cyl', 0xffd166, [0, 0.45, 0.02], { s: [0.06, 0.025, 0.06] });
  part(g, 'cyl', 0xffd166, [0.02, 0.48, 0.02], { s: [0.055, 0.02, 0.055] });
  return g;
}

export function makeEasel() {
  const g = group('easel');
  const wood = 0xc98f5a, dark = 0xa8723f, white = 0xfffaf0;
  for (const sx of [-1, 1]) part(g, 'box', wood, [sx * 0.3, 0.62, 0.12], { s: [0.07, 1.24, 0.07], r: [0.22, 0, sx * 0.12] });
  part(g, 'box', dark, [0, 0.6, -0.32], { s: [0.07, 1.2, 0.07], r: [-0.28, 0, 0] });
  part(g, 'box', white, [0, 0.86, 0.02], { s: [0.64, 0.7, 0.04], r: [0.12, 0, 0] });
  part(g, 'box', 0x8fd8ff, [0, 0.94, 0.06], { s: [0.5, 0.26, 0.02], r: [0.12, 0, 0] });
  part(g, 'sphere', 0xffd166, [0.16, 1.06, 0.08], { s: 0.08 });
  part(g, 'cone', 0x7dd87d, [-0.14, 0.86, 0.1], { s: [0.12, 0.2, 0.05], r: [0.12, 0, 0] });
  part(g, 'box', wood, [0, 0.5, 0.14], { s: [0.78, 0.07, 0.14] });
  part(g, 'cyl', 0xff6b6b, [0.2, 0.58, 0.16], { s: [0.025, 0.2, 0.025] });
  part(g, 'cyl', 0x6cb8ff, [0.28, 0.58, 0.16], { s: [0.025, 0.2, 0.025] });
  part(g, 'sphere', 0xffd166, [-0.2, 0.57, 0.16], { s: [0.14, 0.07, 0.12] });
  return g;
}

// ============================================================ 厨房（9）
export function makeOven() {
  const g = group('oven');
  part(g, 'box', 0xe9eef2, [0, 0.24, 0], { s: [0.62, 0.44, 0.42] });
  part(g, 'box', 0x3a3f4a, [0, 0.24, 0.215], { s: [0.48, 0.3, 0.03] });
  part(g, 'box', 0xffb066, [0, 0.24, 0.235], { s: [0.4, 0.22, 0.02], emissive: 0xff9a4a, emissiveIntensity: 0.45 });
  part(g, 'box', 0x9fb2bf, [0, 0.41, 0.24], { s: [0.5, 0.04, 0.05] });
  for (const x of [-0.2, -0.07, 0.06]) part(g, 'cyl', 0x3a3f4a, [x, 0.47, 0.22], { s: [0.03, 0.03, 0.03], r: [Math.PI / 2, 0, 0] });
  part(g, 'box', 0xffd166, [0.2, 0.47, 0.22], { s: [0.07, 0.03, 0.03] });
  return g;
}

export function makeDishwasher() {
  const g = group('dishwasher');
  part(g, 'box', 0xeef4f7, [0, 0.4, 0], { s: [0.66, 0.8, 0.55] });
  part(g, 'box', 0xcfd8de, [0, 0.4, 0.28], { s: [0.6, 0.7, 0.03] });
  part(g, 'box', 0x9fb2bf, [0, 0.66, 0.3], { s: [0.46, 0.05, 0.04] });
  for (const x of [-0.18, -0.06, 0.06]) part(g, 'sphere', 0x6cc4ff, [x, 0.78, 0.3], { s: 0.025 });
  part(g, 'box', 0x3a3f4a, [0.2, 0.78, 0.3], { s: [0.07, 0.03, 0.03] });
  part(g, 'box', 0xd5dde3, [0, 0.82, 0], { s: [0.7, 0.05, 0.58] });
  return g;
}

export function makeRiceCooker() {
  const g = group('ricecooker');
  part(g, 'cyl', 0xfffaf2, [0, 0.14, 0], { s: [0.2, 0.26, 0.2] });
  part(g, 'cyl', 0xffd166, [0, 0.28, 0], { s: [0.21, 0.05, 0.21] });
  part(g, 'sphere', 0xfffaf2, [0, 0.32, 0], { s: [0.17, 0.07, 0.17] });
  part(g, 'box', 0xff6b6b, [0, 0.36, 0.02], { s: [0.08, 0.03, 0.08] });
  part(g, 'box', 0x4a4f5c, [0.18, 0.2, 0], { s: [0.05, 0.08, 0.1] });
  part(g, 'box', 0x3a3f4a, [0, 0.16, 0.2], { s: [0.16, 0.08, 0.02] });
  part(g, 'sphere', 0x7dd87d, [0.04, 0.17, 0.215], { s: 0.02 });
  return g;
}

export function makeBlender() {
  const g = group('blender');
  part(g, 'cyl', 0x4a4f5c, [0, 0.08, 0], { s: [0.16, 0.16, 0.16] });
  part(g, 'cyl', 0x8f9aa8, [0, 0.2, 0], { s: [0.13, 0.1, 0.13] });
  part(g, 'cyl', 0x9fdcff, [0, 0.38, 0], { s: [0.14, 0.28, 0.14], emissive: 0x6cc4ff, emissiveIntensity: 0.3 });
  part(g, 'cyl', 0xff8fb5, [0, 0.28, 0], { s: [0.13, 0.1, 0.13] });
  part(g, 'cyl', 0x4a4f5c, [0, 0.54, 0], { s: [0.15, 0.04, 0.15] });
  part(g, 'sphere', 0x4a4f5c, [0, 0.58, 0], { s: 0.05 });
  part(g, 'box', 0x4a4f5c, [0.17, 0.36, 0], { s: [0.06, 0.18, 0.05] });
  part(g, 'cyl', 0x3a3f4a, [0, 0.08, 0.16], { s: [0.03, 0.03, 0.03], r: [Math.PI / 2, 0, 0] });
  return g;
}

export function makeCuttingBoard() {
  const g = group('cuttingboard');
  part(g, 'box', 0xd9a56b, [0, 0.025, 0], { s: [0.5, 0.05, 0.34] });
  part(g, 'box', 0xc98f5a, [0.3, 0.025, 0], { s: [0.14, 0.045, 0.12] });
  part(g, 'sphere', 0xff7a45, [0.02, 0.07, 0.06], { s: [0.16, 0.05, 0.06] });
  part(g, 'sphere', 0xff9a4a, [-0.1, 0.07, -0.04], { s: [0.12, 0.045, 0.06] });
  part(g, 'sphere', 0x7dd87d, [-0.2, 0.065, 0.08], { s: [0.06, 0.035, 0.08] });
  return g;
}

export function makeLadle() {
  const g = group('ladle');
  part(g, 'cyl', 0xdfe6ec, [0.14, 0.03, 0], { s: [0.022, 0.5, 0.022], r: [0, 0, Math.PI / 2 - 0.12] });
  part(g, 'sphere', 0xdfe6ec, [-0.13, 0.06, 0], { s: [0.11, 0.06, 0.12] });
  part(g, 'sphere', 0xc9d2da, [-0.13, 0.07, 0], { s: [0.09, 0.045, 0.1] });
  part(g, 'sphere', 0xffb066, [-0.13, 0.075, 0], { s: [0.07, 0.03, 0.08] });
  part(g, 'torus', 0xdfe6ec, [0.38, 0.035, 0], { s: 0.05, r: [Math.PI / 2, 0, 0] });
  return g;
}

export function makeApron() {
  const g = group('apron');
  const cloth = 0xfff4e0, stripe = 0xff8fb5, deep = 0xf27ba6;
  // 挂脖带与系带
  part(g, 'torusThin', 0xfff4e0, [0, 0.42, 0], { s: [0.24, 0.2, 0.1], r: [0.2, 0, 0] });
  part(g, 'box', cloth, [0, 0.14, 0], { s: [0.36, 0.42, 0.05] });
  part(g, 'box', cloth, [0, -0.22, 0], { s: [0.6, 0.5, 0.06] });
  part(g, 'box', stripe, [0, -0.1, 0.035], { s: [0.58, 0.07, 0.02] });
  part(g, 'box', deep, [0, -0.26, 0.035], { s: [0.28, 0.2, 0.03] });
  part(g, 'box', stripe, [0, -0.38, 0.04], { s: [0.58, 0.06, 0.02] });
  for (const sx of [-1, 1]) {
    part(g, 'box', cloth, [sx * 0.36, -0.06, 0], { s: [0.16, 0.06, 0.04], r: [0, 0, sx * 0.3] });
  }
  part(g, 'sphere', 0xffd166, [0.16, -0.26, 0.06], { s: 0.035 });
  part(g, 'sphere', 0xffd166, [-0.16, -0.26, 0.06], { s: 0.035 });
  return g;
}

export function makeToaster() {
  const g = group('toaster');
  part(g, 'box', 0xe9eef2, [0, 0.12, 0], { s: [0.34, 0.24, 0.22] });
  part(g, 'box', 0xcfd8de, [0, 0.25, 0], { s: [0.32, 0.03, 0.2] });
  for (const x of [-0.08, 0.08]) {
    part(g, 'box', 0x3a3f4a, [x, 0.25, 0], { s: [0.1, 0.02, 0.14] });
    part(g, 'box', 0xf0c06a, [x, 0.31, 0], { s: [0.08, 0.14, 0.1] });
    part(g, 'box', 0xffd166, [x, 0.34, 0], { s: [0.06, 0.06, 0.1] });
  }
  part(g, 'box', 0x9fb2bf, [0.19, 0.16, 0.04], { s: [0.05, 0.04, 0.1] });
  part(g, 'sphere', 0xff6b6b, [0.16, 0.07, 0.115], { s: 0.025 });
  part(g, 'cyl', 0x8f9aa8, [0.24, 0.1, 0.06], { s: [0.035, 0.06, 0.035], r: [0, 0, 0.4] });
  return g;
}

export function makeKitchenIsland() {
  const g = group('kitchenisland');
  const body = 0xf3e3c8, top = 0xd9a56b, dark = 0xa8723f;
  part(g, 'box', body, [0, 0.42, 0], { s: [1.72, 0.74, 0.72] });
  part(g, 'box', top, [0, 0.83, 0], { s: [1.82, 0.1, 0.82] });
  part(g, 'box', 0xfaf0e0, [0, 0.89, 0], { s: [1.74, 0.03, 0.74] });
  for (const x of [-0.56, 0, 0.56]) {
    part(g, 'box', 0xfff6e0, [x, 0.42, 0.37], { s: [0.5, 0.58, 0.04] });
    part(g, 'box', 0x9fb2bf, [x, 0.56, 0.4], { s: [0.24, 0.04, 0.04] });
  }
  for (const x of [-0.8, 0.8]) for (const z of [-0.3, 0.3]) part(g, 'box', dark, [x, 0.04, z], { s: [0.1, 0.08, 0.1] });
  // 侧面开放格与毛巾
  part(g, 'box', dark, [-0.87, 0.42, 0], { s: [0.04, 0.5, 0.5] });
  part(g, 'box', 0xffb3c8, [-0.9, 0.5, 0.12], { s: [0.05, 0.26, 0.14] });
  return g;
}

// ============================================================ 洗衣房（8）
export function makeDryer() {
  const g = group('dryer');
  part(g, 'box', 0xeef4f7, [0, 0.48, 0], { s: [0.72, 0.94, 0.7] });
  part(g, 'box', 0xd5dde3, [0, 0.94, 0], { s: [0.76, 0.06, 0.74] });
  part(g, 'cyl', 0x9fb2bf, [0, 0.46, 0.355], { s: [0.26, 0.06, 0.26], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', 0xffe2b0, [0, 0.46, 0.38], { s: [0.2, 0.03, 0.2], r: [Math.PI / 2, 0, 0], emissive: 0xffd97a, emissiveIntensity: 0.35 });
  part(g, 'box', 0x9fb2bf, [0, 0.82, 0.36], { s: [0.56, 0.12, 0.03] });
  part(g, 'cyl', 0x6cc4ff, [0.2, 0.82, 0.375], { s: [0.035, 0.03, 0.035] });
  part(g, 'sphere', 0x7dd87d, [-0.2, 0.82, 0.375], { s: 0.03 });
  return g;
}

export function makeLaundryBasket() {
  const g = group('laundrybasket');
  part(g, 'cyl', 0xd9b382, [0, 0.24, 0], { s: [0.34, 0.46, 0.34] });
  part(g, 'cyl', 0xc49a6a, [0, 0.47, 0], { s: [0.36, 0.06, 0.36] });
  for (const y of [0.1, 0.22, 0.34]) part(g, 'torus', 0xb9895a, [0, y, 0], { s: [0.34, 0.34, 0.34], r: [Math.PI / 2, 0, 0] });
  part(g, 'sphere', 0x9dc0ea, [-0.12, 0.5, 0.06], { s: [0.2, 0.12, 0.18] });
  part(g, 'sphere', 0xffc6dd, [0.12, 0.5, -0.04], { s: [0.18, 0.1, 0.16] });
  part(g, 'sphere', 0xfff1d6, [0.02, 0.54, 0.12], { s: [0.14, 0.08, 0.12] });
  for (const sx of [-1, 1]) part(g, 'torus', 0xb9895a, [sx * 0.3, 0.5, 0], { s: 0.12, r: [0, Math.PI / 2, 0] });
  return g;
}

export function makeDetergent() {
  const g = group('detergent');
  part(g, 'box', 0x6cb8ff, [0, 0.16, 0], { s: [0.2, 0.32, 0.14] });
  part(g, 'box', 0x4a90e2, [0, 0.33, 0], { s: [0.2, 0.05, 0.14] });
  part(g, 'cyl', 0xfffaf2, [0.04, 0.39, 0], { s: [0.05, 0.08, 0.05] });
  part(g, 'box', 0x4a90e2, [-0.12, 0.24, 0], { s: [0.05, 0.14, 0.06] });
  part(g, 'box', 0xfffaf2, [0, 0.17, 0.075], { s: [0.15, 0.14, 0.02] });
  part(g, 'sphere', 0xffd166, [0, 0.2, 0.09], { s: 0.035 });
  part(g, 'sphere', 0xff8fb5, [-0.04, 0.13, 0.09], { s: 0.022 });
  part(g, 'sphere', 0x7dd87d, [0.045, 0.13, 0.09], { s: 0.022 });
  return g;
}

export function makeIron() {
  const g = group('iron');
  part(g, 'box', 0x8fd8ff, [0, 0.08, 0.02], { s: [0.34, 0.1, 0.18] });
  part(g, 'sphere', 0x8fd8ff, [-0.16, 0.08, 0.02], { s: [0.1, 0.06, 0.09] });
  part(g, 'box', 0xdfe6ec, [0, 0.02, 0.02], { s: [0.36, 0.03, 0.16] });
  part(g, 'torus', 0x4a4f5c, [0.02, 0.18, 0.02], { s: [0.14, 0.1, 0.14], r: [0, 0, 0] });
  part(g, 'box', 0x4a4f5c, [0.14, 0.14, 0.02], { s: [0.1, 0.06, 0.08] });
  part(g, 'sphere', 0xff6b6b, [0.1, 0.19, 0.02], { s: 0.03 });
  part(g, 'cyl', 0xdfe6ec, [-0.02, 0.2, 0.02], { s: [0.07, 0.03, 0.07] });
  return g;
}

export function makeIroningBoard() {
  const g = group('ironingboard');
  const top = 0xf3e3c8, frame = 0x9fb2bf, cloth = 0xffc6dd;
  part(g, 'box', top, [0, 0.76, 0], { s: [1.2, 0.06, 0.42] });
  part(g, 'sphere', top, [0.6, 0.76, 0], { s: [0.14, 0.05, 0.21] });
  part(g, 'box', cloth, [0.1, 0.8, 0.02], { s: [0.56, 0.03, 0.36] });
  part(g, 'box', cloth, [0.34, 0.74, 0.22], { s: [0.34, 0.16, 0.04] });
  for (const sx of [-1, 1]) {
    part(g, 'box', frame, [sx * 0.42, 0.38, 0.12], { s: [0.05, 0.78, 0.05], r: [0.3, 0, 0] });
    part(g, 'box', frame, [sx * 0.42, 0.38, -0.12], { s: [0.05, 0.78, 0.05], r: [-0.3, 0, 0] });
  }
  part(g, 'box', frame, [0, 0.3, 0], { s: [0.9, 0.05, 0.05] });
  part(g, 'box', frame, [-0.2, 0.72, 0], { s: [0.5, 0.04, 0.3] });
  return g;
}

export function makeMop() {
  const g = group('mop');
  part(g, 'cyl', 0xd9a56b, [0, 0.72, 0], { s: [0.03, 1.44, 0.03] });
  part(g, 'cyl', 0x6cb8ff, [0, 1.44, 0], { s: [0.045, 0.14, 0.045] });
  part(g, 'cyl', 0xdfe6ec, [0, 0.24, 0], { s: [0.12, 0.14, 0.12] });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    part(g, 'cyl', 0xe6ecf2, [Math.cos(a) * 0.1, 0.1, Math.sin(a) * 0.1], { s: [0.05, 0.22, 0.05], r: [Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4] });
  }
  part(g, 'box', 0xffd166, [0.04, 0.36, 0], { s: [0.1, 0.06, 0.05] });
  return g;
}

export function makeVacuumCleaner() {
  const g = group('vacuumcleaner');
  const body = 0xff8a5b, dark = 0x4a4f5c, grey = 0x9fb2bf;
  part(g, 'box', body, [0, 0.18, 0], { s: [0.42, 0.34, 0.34] });
  part(g, 'sphere', body, [0, 0.3, 0.02], { s: [0.22, 0.14, 0.2] });
  for (const sx of [-1, 1]) part(g, 'cyl', dark, [sx * 0.22, 0.09, -0.1], { s: [0.1, 0.06, 0.1], r: [0, 0, Math.PI / 2] });
  part(g, 'cyl', dark, [0, 0.36, 0.14], { s: [0.05, 0.12, 0.05] });
  part(g, 'cyl', grey, [0, 0.62, 0.18], { s: [0.035, 0.62, 0.035], r: [0.25, 0, 0] });
  part(g, 'cyl', grey, [0, 0.94, 0.26], { s: [0.03, 0.5, 0.03], r: [1.2, 0, 0] });
  part(g, 'box', dark, [0, 0.06, 0.44], { s: [0.34, 0.06, 0.16] });
  part(g, 'cyl', 0xffd166, [0, 0.24, 0.18], { s: [0.05, 0.03, 0.05], r: [Math.PI / 2, 0, 0] });
  return g;
}

export function makeDryingRack() {
  const g = group('dryingrack');
  const frame = 0x9fb2bf;
  for (const x of [-0.55, 0.55]) {
    part(g, 'box', frame, [x, 0.55, 0.16], { s: [0.05, 1.1, 0.05], r: [0.22, 0, 0] });
    part(g, 'box', frame, [x, 0.55, -0.16], { s: [0.05, 1.1, 0.05], r: [-0.22, 0, 0] });
  }
  for (const y of [0.36, 0.72, 1.08]) {
    for (const z of [-0.14, 0.14]) part(g, 'cyl', frame, [0, y, z], { s: [0.025, 1.1, 0.025], r: [0, 0, Math.PI / 2] });
  }
  // 晾着的衣服
  part(g, 'box', 0x9dc0ea, [-0.24, 0.9, 0.14], { s: [0.34, 0.42, 0.04] });
  part(g, 'box', 0xffc6dd, [0.2, 0.88, -0.14], { s: [0.3, 0.36, 0.04] });
  part(g, 'box', 0xfff1d6, [0.3, 0.54, 0.14], { s: [0.28, 0.3, 0.04] });
  part(g, 'box', 0x7dd87d, [-0.3, 0.5, -0.14], { s: [0.22, 0.26, 0.04] });
  return g;
}

// ============================================================ 客厅（7）
export function makeFloorLamp() {
  const g = group('floorlamp');
  part(g, 'cyl', 0x8f5f3d, [0, 0.04, 0], { s: [0.3, 0.08, 0.3] });
  part(g, 'cyl', 0xbfc9d2, [0, 0.86, 0], { s: [0.04, 1.66, 0.04] });
  part(g, 'cyl', 0x8f5f3d, [0, 0.3, 0], { s: [0.07, 0.1, 0.07] });
  part(g, 'cone', 0xfff0c8, [0, 1.82, 0], { s: [0.4, 0.46, 0.4], emissive: 0xffd97a, emissiveIntensity: 0.55 });
  part(g, 'sphere', 0xfff6d6, [0, 1.66, 0], { s: 0.13, emissive: 0xffe9a8, emissiveIntensity: 0.9 });
  part(g, 'torusThin', 0xffd166, [0, 1.6, 0], { s: 0.4, r: [Math.PI / 2, 0, 0] });
  return g;
}

export function makeSpeaker() {
  const g = group('speaker');
  part(g, 'box', 0x4a4f5c, [0, 0.34, 0], { s: [0.32, 0.68, 0.28] });
  part(g, 'box', 0x3a3f4a, [0, 0.34, 0.145], { s: [0.26, 0.6, 0.02] });
  part(g, 'cyl', 0x8f9aa8, [0, 0.46, 0.16], { s: [0.1, 0.03, 0.1], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', 0x8f9aa8, [0, 0.2, 0.16], { s: [0.065, 0.03, 0.065], r: [Math.PI / 2, 0, 0] });
  part(g, 'sphere', 0x6cc4ff, [0, 0.62, 0.16], { s: 0.025, emissive: 0x6cc4ff, emissiveIntensity: 0.7 });
  for (const x of [-0.12, 0.12]) for (const z of [-0.1, 0.1]) part(g, 'box', 0x3a3f4a, [x, 0.03, z], { s: [0.06, 0.06, 0.06] });
  return g;
}

export function makeVase() {
  const g = group('vase');
  part(g, 'sphere', 0x8fd8ff, [0, 0.2, 0], { s: [0.16, 0.2, 0.16] });
  part(g, 'cyl', 0x8fd8ff, [0, 0.4, 0], { s: [0.08, 0.14, 0.08] });
  part(g, 'cyl', 0x5bb8f0, [0, 0.47, 0], { s: [0.1, 0.04, 0.1] });
  part(g, 'cyl', 0x4caf6e, [0, 0.64, 0], { s: [0.02, 0.34, 0.02] });
  part(g, 'sphere', 0xff8fb5, [0.06, 0.84, 0.02], { s: [0.11, 0.1, 0.11] });
  part(g, 'sphere', 0xffd166, [-0.06, 0.78, 0.04], { s: [0.08, 0.08, 0.08] });
  part(g, 'sphere', 0xfff1d6, [0.02, 0.72, -0.06], { s: [0.07, 0.07, 0.07] });
  return g;
}

export function makeCushion() {
  const g = group('cushion');
  part(g, 'sphere', 0xffb066, [0, 0.12, 0], { s: [0.3, 0.13, 0.3] });
  part(g, 'sphere', 0xffd9a8, [0, 0.13, 0], { s: [0.24, 0.11, 0.24] });
  part(g, 'sphere', 0xff8fb5, [0, 0.22, 0], { s: 0.06 });
  for (const [x, z] of [[0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]]) part(g, 'sphere', 0xff8fb5, [x, 0.15, z], { s: 0.045 });
  return g;
}

export function makeFishTank() {
  const g = group('fishtank');
  const wood = 0xc98f5a, dark = 0xa8723f;
  // 底柜
  part(g, 'box', wood, [0, 0.28, 0], { s: [1.0, 0.56, 0.4] });
  part(g, 'box', dark, [0, 0.58, 0], { s: [1.06, 0.06, 0.44] });
  part(g, 'box', 0xf3e3c8, [0, 0.28, 0.21], { s: [0.86, 0.4, 0.03] });
  part(g, 'sphere', 0xffd166, [0, 0.28, 0.24], { s: 0.045 });
  // 鱼缸
  part(g, 'box', 0xbfe9ff, [0, 0.9, 0], { s: [1.0, 0.6, 0.4], emissive: 0x8fd8ff, emissiveIntensity: 0.35 });
  part(g, 'box', 0x8fd8ff, [0, 0.82, 0], { s: [0.94, 0.44, 0.34] });
  part(g, 'box', 0xf2ddb0, [0, 0.62, 0], { s: [0.94, 0.08, 0.34] });
  for (const [x, y, z, c] of [[-0.2, 0.86, 0.06, 0xff8a4a], [0.22, 0.94, -0.04, 0xffd166], [0.02, 0.78, 0.08, 0xff6b9a]]) {
    part(g, 'sphere', c, [x, y, z], { s: [0.1, 0.07, 0.06] });
    part(g, 'cone', c, [x - 0.12, y, z], { s: [0.07, 0.1, 0.05], r: [0, 0, Math.PI / 2] });
  }
  for (const [x, h] of [[-0.36, 0.26], [0.36, 0.22], [0.14, 0.18]]) part(g, 'sphere', 0x57bb63, [x, 0.66 + h / 2, -0.08], { s: [0.07, h, 0.06] });
  for (const [x, y] of [[-0.1, 0.98], [0.3, 0.8], [-0.3, 0.74]]) part(g, 'sphere', 0xffffff, [x, y, 0.1], { s: 0.03 });
  part(g, 'box', 0x4a4f5c, [0, 1.2, 0], { s: [1.04, 0.05, 0.44] });
  part(g, 'box', 0x3a3f4a, [0, 0.7, 0], { s: [1.04, 0.06, 0.44] });
  return g;
}

export function makeRobotVacuum() {
  const g = group('robotvacuum');
  part(g, 'cyl', 0x4a4f5c, [0, 0.06, 0], { s: [0.24, 0.1, 0.24] });
  part(g, 'cyl', 0x3a3f4a, [0, 0.11, 0], { s: [0.21, 0.03, 0.21] });
  part(g, 'cyl', 0x6cc4ff, [0, 0.125, 0], { s: [0.13, 0.02, 0.13], emissive: 0x6cc4ff, emissiveIntensity: 0.7 });
  part(g, 'sphere', 0xffd166, [0, 0.135, 0.12], { s: 0.025 });
  part(g, 'box', 0x8f9aa8, [0, 0.07, 0.22], { s: [0.2, 0.05, 0.06] });
  for (const sx of [-1, 1]) part(g, 'cyl', 0x2f333c, [sx * 0.24, 0.04, 0], { s: [0.04, 0.02, 0.08], r: [Math.PI / 2, 0, 0] });
  return g;
}

export function makePhotoFrame() {
  const g = group('photoframe');
  part(g, 'box', 0xfff1d6, [0, 0, 0], { s: [0.46, 0.56, 0.06] });
  part(g, 'box', 0xd9a56b, [0, 0, 0.01], { s: [0.4, 0.5, 0.07] });
  part(g, 'box', 0x8fd8ff, [0, 0.08, 0.05], { s: [0.32, 0.24, 0.02] });
  // 一家三口简笔
  for (const [x, y, s, c] of [[-0.08, 0.06, 0.06, 0xffdcc2], [0.08, 0.06, 0.055, 0xf6c39c], [0, 0.12, 0.05, 0xffdcc2]]) {
    part(g, 'sphere', c, [x, y, 0.07], { s });
  }
  for (const [x, y, w, c] of [[-0.08, -0.05, 0.12, 0xff8fb5], [0.08, -0.05, 0.11, 0x6cb8ff], [0, -0.06, 0.07, 0xffd166]]) {
    part(g, 'box', c, [x, y, 0.065], { s: [w, 0.14, 0.02] });
  }
  part(g, 'sphere', 0xffd166, [0, 0.19, 0.06], { s: 0.03 });
  return g;
}

// ============================================================ 餐厅（6）
export function makeSideboard() {
  const g = group('sideboard');
  const wood = 0xd9a56b, dark = 0xa8723f, light = 0xf3e3c8;
  part(g, 'box', wood, [0, 0.44, 0], { s: [1.1, 0.76, 0.42] });
  part(g, 'box', dark, [0, 0.85, 0], { s: [1.16, 0.06, 0.46] });
  for (const x of [-0.27, 0.27]) {
    part(g, 'box', light, [x, 0.52, 0.22], { s: [0.48, 0.46, 0.03] });
    part(g, 'sphere', 0xffd166, [x + (x < 0 ? 0.16 : -0.16), 0.52, 0.25], { s: 0.04 });
    part(g, 'box', light, [x, 0.17, 0.22], { s: [0.48, 0.2, 0.03] });
    part(g, 'sphere', 0xffd166, [x, 0.17, 0.25], { s: 0.035 });
  }
  for (const x of [-0.48, 0.48]) for (const z of [-0.16, 0.16]) part(g, 'box', dark, [x, 0.04, z], { s: [0.08, 0.08, 0.08] });
  // 台面果篮装饰
  part(g, 'torus', 0xb9895a, [0, 0.9, 0], { s: [0.22, 0.16, 0.22], r: [Math.PI / 2, 0, 0] });
  part(g, 'sphere', 0xff6b6b, [-0.1, 0.94, 0], { s: 0.09 });
  part(g, 'sphere', 0xffd166, [0.08, 0.94, 0.04], { s: 0.09 });
  part(g, 'sphere', 0x7dd87d, [0, 0.94, -0.08], { s: 0.08 });
  return g;
}

export function makeTablecloth() {
  const g = group('tablecloth');
  part(g, 'cyl', 0xfff1d6, [0, 0.02, 0], { s: [0.7, 0.04, 0.7] });
  part(g, 'cyl', 0xffe6e6, [0, -0.06, 0], { s: [0.68, 0.14, 0.68] });
  part(g, 'torusThin', 0xff9ec4, [0, 0.04, 0], { s: [0.64, 0.64, 0.1], r: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    part(g, 'sphere', i % 2 ? 0xff9ec4 : 0xffd166, [Math.cos(a) * 0.69, -0.02, Math.sin(a) * 0.69], { s: [0.05, 0.05, 0.05] });
  }
  return g;
}

export function makePlacemat() {
  const g = group('placemat');
  part(g, 'box', 0xffd9a8, [0, 0.012, 0], { s: [0.46, 0.024, 0.32] });
  part(g, 'box', 0xfff1d6, [0, 0.018, 0], { s: [0.4, 0.02, 0.26] });
  for (let i = 0; i < 4; i++) part(g, 'box', 0xff9ec4, [-0.15 + i * 0.1, 0.03, 0.11], { s: [0.04, 0.012, 0.04] });
  return g;
}

export function makeFruitPlate() {
  const g = group('fruitplate');
  part(g, 'cyl', 0xffffff, [0, 0.03, 0], { s: [0.3, 0.05, 0.3] });
  part(g, 'cyl', 0xffe6f0, [0, 0.055, 0], { s: [0.22, 0.02, 0.22] });
  part(g, 'sphere', 0xff6b6b, [-0.09, 0.14, 0.04], { s: [0.1, 0.1, 0.1] });
  part(g, 'sphere', 0xffa64d, [0.1, 0.13, 0.04], { s: [0.095, 0.095, 0.095] });
  part(g, 'sphere', 0xffd166, [0.0, 0.13, -0.1], { s: [0.09, 0.09, 0.09] });
  part(g, 'sphere', 0xff8fb5, [0.06, 0.2, -0.02], { s: [0.07, 0.07, 0.07] });
  part(g, 'sphere', 0x7dd87d, [-0.06, 0.2, -0.03], { s: [0.06, 0.05, 0.06] });
  return g;
}

export function makeCandle() {
  const g = group('candle');
  part(g, 'cyl', 0xffd166, [0, 0.03, 0], { s: [0.12, 0.06, 0.12] });
  part(g, 'cyl', 0xf5b93c, [0, 0.1, 0], { s: [0.06, 0.12, 0.06] });
  part(g, 'cyl', 0xfffaf2, [0, 0.26, 0], { s: [0.045, 0.26, 0.045] });
  part(g, 'cyl', 0xffe6b8, [0, 0.4, 0], { s: [0.05, 0.03, 0.05] });
  part(g, 'sphere', 0xffd166, [0, 0.46, 0], { s: [0.045, 0.08, 0.045], emissive: 0xffb84a, emissiveIntensity: 0.9 });
  part(g, 'sphere', 0xfff6d6, [0, 0.45, 0], { s: [0.025, 0.045, 0.025], emissive: 0xffe9a8, emissiveIntensity: 1 });
  return g;
}

export function makeHighChair() {
  const g = group('highchair');
  const wood = 0xd9a56b, dark = 0xa8723f, seat = 0xffc6dd, tray = 0xfff1d6;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(g, 'box', wood, [sx * 0.22, 0.32, sz * 0.2], { s: [0.07, 0.64, 0.07] });
  for (const x of [-0.22, 0.22]) part(g, 'box', dark, [x, 0.14, 0], { s: [0.06, 0.06, 0.42] });
  part(g, 'box', wood, [0, 0.66, 0], { s: [0.52, 0.08, 0.48] });
  part(g, 'box', seat, [0, 0.73, 0], { s: [0.44, 0.08, 0.4] });
  part(g, 'box', wood, [0, 0.92, -0.22], { s: [0.52, 0.4, 0.08] });
  part(g, 'box', seat, [0, 0.9, -0.17], { s: [0.4, 0.24, 0.04] });
  // 餐盘
  part(g, 'box', tray, [0, 0.8, 0.24], { s: [0.62, 0.06, 0.32] });
  part(g, 'cyl', 0xff8fb5, [0, 0.84, 0.26], { s: [0.1, 0.02, 0.1] });
  part(g, 'sphere', 0xffd166, [-0.16, 0.86, 0.24], { s: 0.04 });
  part(g, 'box', 0x8fd8ff, [0.16, 0.86, 0.22], { s: [0.08, 0.1, 0.08] });
  part(g, 'torus', 0xdfe6ec, [0.16, 0.94, 0.22], { s: 0.06, r: [Math.PI / 2, 0, 0] });
  return g;
}

// ============================================================ 卫生间（3 个新词；其余挂在衣帽间）
export function makeShower() {
  const g = group('shower');
  const frame = 0xbfc9d2, glass = 0xcdeeff, base = 0xeef4f7;
  part(g, 'box', base, [0, 0.06, 0], { s: [0.9, 0.12, 0.9] });
  part(g, 'box', 0xdfe9ee, [0, 0.13, 0], { s: [0.78, 0.03, 0.78] });
  // 背板与侧板（用半透明浅蓝表现玻璃）
  part(g, 'box', glass, [0, 1.1, -0.43], { s: [0.86, 1.9, 0.04], emissive: 0x9fd8ff, emissiveIntensity: 0.25 });
  part(g, 'box', glass, [-0.43, 1.1, 0], { s: [0.04, 1.9, 0.86], emissive: 0x9fd8ff, emissiveIntensity: 0.25 });
  part(g, 'box', glass, [0.43, 1.1, 0.2], { s: [0.04, 1.9, 0.46], emissive: 0x9fd8ff, emissiveIntensity: 0.25 });
  for (const sx of [-1, 1]) for (const z of [-0.43, 0.43]) part(g, 'box', frame, [sx * 0.44, 1.1, z], { s: [0.05, 2.0, 0.05] });
  part(g, 'box', frame, [0, 2.08, -0.43], { s: [0.94, 0.06, 0.06] });
  part(g, 'box', frame, [0, 2.08, 0.43], { s: [0.94, 0.06, 0.06] });
  // 花洒
  part(g, 'cyl', frame, [-0.3, 1.2, -0.38], { s: [0.035, 1.6, 0.035] });
  part(g, 'cyl', frame, [-0.16, 1.98, -0.2], { s: [0.035, 0.44, 0.035], r: [0.9, 0, 1.1] });
  part(g, 'cyl', 0x8fd8ff, [-0.02, 2.04, 0.02], { s: [0.13, 0.06, 0.13] });
  for (const [x, z] of [[0.02, 0.14], [-0.1, 0.12], [0.08, 0.0], [-0.04, -0.04]]) part(g, 'sphere', 0x8fd8ff, [x, 1.86, z], { s: [0.03, 0.12, 0.03] });
  part(g, 'cyl', 0xffd166, [0.24, 1.2, -0.38], { s: [0.05, 0.12, 0.05], r: [Math.PI / 2, 0, 0] });
  part(g, 'box', 0xff8fb5, [-0.3, 1.1, -0.36], { s: [0.1, 0.2, 0.08] });
  part(g, 'box', 0x7dd87d, [0.24, 1.0, -0.36], { s: [0.1, 0.2, 0.08] });
  return g;
}

export function makeBathMat() {
  const g = group('bathmat');
  part(g, 'box', 0x9dc0ea, [0, 0.025, 0], { s: [0.7, 0.05, 0.44] });
  part(g, 'box', 0xcfe3f7, [0, 0.055, 0], { s: [0.6, 0.02, 0.34] });
  for (const x of [-0.24, 0.24]) for (const z of [-0.12, 0.12]) part(g, 'sphere', 0xffffff, [x, 0.07, z], { s: [0.08, 0.02, 0.06] });
  for (const z of [-0.2, 0.2]) for (const x of [-0.3, 0, 0.3]) part(g, 'sphere', 0x6cb8ff, [x, 0.03, z], { s: [0.04, 0.03, 0.04] });
  return g;
}

export function makeShowerCurtain() {
  const g = group('showercurtain');
  part(g, 'cyl', 0xbfc9d2, [0, 0.86, 0], { s: [0.025, 1.26, 0.025], r: [0, 0, Math.PI / 2] });
  for (const x of [-0.64, 0.64]) part(g, 'sphere', 0xffd166, [x, 0.86, 0], { s: 0.05 });
  for (let i = 0; i < 6; i++) {
    const x = -0.5 + i * 0.2;
    part(g, 'box', i % 2 ? 0xbfe9ff : 0xe6f6ff, [x, 0, 0], { s: [0.2, 1.56, 0.04] });
  }
  for (const [x, y] of [[-0.36, 0.4], [0.16, 0.12], [0.42, -0.24], [-0.12, -0.32], [0.3, 0.5]]) {
    part(g, 'torusThin', 0xffffff, [x, y, 0.035], { s: 0.1, r: [Math.PI / 2, 0, 0] });
  }
  part(g, 'box', 0x8fd8ff, [0, 0.82, 0.03], { s: [1.3, 0.08, 0.05] });
  return g;
}

// ============================================================ 书房（9）
export function makePrinter() {
  const g = group('printer');
  part(g, 'box', 0x4a4f5c, [0, 0.14, 0], { s: [0.54, 0.28, 0.44] });
  part(g, 'box', 0xeef4f7, [0, 0.3, 0], { s: [0.5, 0.06, 0.4] });
  part(g, 'box', 0xfffaf2, [0, 0.34, 0.02], { s: [0.4, 0.03, 0.3] });
  part(g, 'box', 0xfffaf2, [0, 0.18, 0.28], { s: [0.36, 0.02, 0.16], r: [0.3, 0, 0] });
  part(g, 'box', 0x3a3f4a, [0, 0.2, 0.225], { s: [0.3, 0.04, 0.02] });
  part(g, 'sphere', 0x7dd87d, [0.2, 0.3, 0.19], { s: 0.025 });
  part(g, 'sphere', 0xff6b6b, [0.14, 0.3, 0.19], { s: 0.025 });
  return g;
}

export function makeNotebook() {
  const g = group('notebook');
  part(g, 'box', 0x6cb8ff, [0, 0.02, 0], { s: [0.3, 0.04, 0.22] });
  part(g, 'box', 0xfffaf2, [0.01, 0.042, 0], { s: [0.27, 0.01, 0.2] });
  for (let i = 0; i < 5; i++) part(g, 'torusThin', 0xdfe6ec, [-0.145, 0.03, -0.08 + i * 0.04], { s: 0.03, r: [0, 0, Math.PI / 2] });
  part(g, 'box', 0xffd166, [0.06, 0.05, 0.02], { s: [0.12, 0.012, 0.02] });
  return g;
}

export function makePen() {
  const g = group('pen');
  part(g, 'cyl', 0x4a90e2, [0, 0.025, 0], { s: [0.028, 0.28, 0.028], r: [Math.PI / 2, 0, 0] });
  part(g, 'cone', 0xdfe6ec, [0, 0.025, -0.17], { s: [0.028, 0.08, 0.028], r: [-Math.PI / 2, 0, 0] });
  part(g, 'cyl', 0x3a3f4a, [0, 0.025, 0.12], { s: [0.03, 0.06, 0.03], r: [Math.PI / 2, 0, 0] });
  part(g, 'box', 0xdfe6ec, [0, 0.055, 0.06], { s: [0.02, 0.02, 0.12] });
  return g;
}

export function makePencil() {
  const g = group('pencil');
  part(g, 'cyl', 0xffd166, [0, 0.035, 0], { s: [0.03, 0.3, 0.03], r: [Math.PI / 2, 0, 0] });
  part(g, 'cone', 0xf0c08a, [0, 0.035, -0.19], { s: [0.03, 0.08, 0.03], r: [-Math.PI / 2, 0, 0] });
  part(g, 'sphere', 0x3a3335, [0, 0.035, -0.235], { s: 0.015 });
  part(g, 'cyl', 0xff8fb5, [0, 0.035, 0.17], { s: [0.032, 0.05, 0.032], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', 0xdfe6ec, [0, 0.035, 0.135], { s: [0.033, 0.03, 0.033], r: [Math.PI / 2, 0, 0] });
  return g;
}

export function makeEraser() {
  const g = group('eraser');
  part(g, 'box', 0xffb3c8, [0, 0.03, 0], { s: [0.18, 0.06, 0.1] });
  part(g, 'box', 0x6cb8ff, [0.03, 0.035, 0], { s: [0.1, 0.065, 0.1] });
  part(g, 'box', 0xfffaf2, [-0.055, 0.032, 0], { s: [0.05, 0.06, 0.1] });
  return g;
}

export function makeRuler() {
  const g = group('ruler');
  part(g, 'box', 0x8fd8ff, [0, 0.02, 0], { s: [0.5, 0.04, 0.1] });
  for (let i = 0; i < 9; i++) part(g, 'box', 0x3a3f4a, [-0.2 + i * 0.05, 0.042, -0.02], { s: [0.012, 0.01, 0.04] });
  part(g, 'sphere', 0xffd166, [-0.22, 0.04, 0.03], { s: 0.025 });
  return g;
}

export function makeScissors() {
  const g = group('scissors');
  part(g, 'box', 0xdfe6ec, [0, 0.03, -0.1], { s: [0.06, 0.03, 0.34], r: [0, 0.22, 0] });
  part(g, 'box', 0xdfe6ec, [0, 0.03, -0.1], { s: [0.06, 0.03, 0.34], r: [0, -0.22, 0] });
  part(g, 'sphere', 0xffd166, [0, 0.035, 0.02], { s: 0.035 });
  for (const sx of [-1, 1]) part(g, 'torus', 0xff6b6b, [sx * 0.1, 0.04, 0.16], { s: [0.1, 0.08, 0.08], r: [Math.PI / 2, 0, 0] });
  return g;
}

export function makeGlue() {
  const g = group('glue');
  part(g, 'cyl', 0xfffaf2, [0, 0.12, 0], { s: [0.09, 0.24, 0.09] });
  part(g, 'cyl', 0x6cb8ff, [0, 0.12, 0], { s: [0.095, 0.1, 0.095] });
  part(g, 'cyl', 0xffd166, [0, 0.27, 0], { s: [0.06, 0.06, 0.06] });
  part(g, 'cyl', 0xffffff, [0, 0.32, 0], { s: [0.035, 0.05, 0.035] });
  part(g, 'box', 0xfffaf2, [0, 0.12, 0.09], { s: [0.1, 0.08, 0.02] });
  return g;
}

export function makeStapler() {
  const g = group('stapler');
  part(g, 'box', 0xff8a5b, [0, 0.06, 0.02], { s: [0.14, 0.06, 0.34], r: [-0.18, 0, 0] });
  part(g, 'box', 0x4a4f5c, [0, 0.03, 0.02], { s: [0.12, 0.04, 0.32] });
  part(g, 'cyl', 0x4a4f5c, [0, 0.07, 0.17], { s: [0.03, 0.16, 0.03], r: [0, 0, Math.PI / 2] });
  part(g, 'box', 0xdfe6ec, [0, 0.03, -0.16], { s: [0.12, 0.02, 0.06] });
  return g;
}

// ============================================================ 玄关（5）
export function makeShoeBench() {
  const g = group('shoebench');
  const wood = 0xd9a56b, dark = 0xa8723f, cushion = 0xffc6dd;
  part(g, 'box', wood, [0, 0.38, 0], { s: [1.0, 0.08, 0.4] });
  part(g, 'box', cushion, [0, 0.46, 0], { s: [0.94, 0.08, 0.36] });
  for (const x of [-0.42, 0.42]) for (const z of [-0.14, 0.14]) part(g, 'box', dark, [x, 0.19, z], { s: [0.08, 0.38, 0.08] });
  part(g, 'box', wood, [0, 0.16, 0], { s: [0.92, 0.05, 0.34] });
  // 下层的小鞋子
  for (const sx of [-1, 1]) {
    part(g, 'box', 0x6cb8ff, [sx * 0.22, 0.23, 0.02], { s: [0.16, 0.1, 0.3] });
    part(g, 'sphere', 0xfffaf2, [sx * 0.22, 0.24, 0.17], { s: [0.08, 0.07, 0.08] });
  }
  return g;
}

export function makeRaincoat() {
  const g = group('raincoat');
  const yellow = 0xffd166, deep = 0xf5b93c;
  part(g, 'torusThin', 0xf5b93c, [0, 0.48, 0], { s: [0.16, 0.14, 0.1] });
  part(g, 'cone', yellow, [0, 0.3, 0], { s: [0.3, 0.5, 0.26] });
  part(g, 'box', yellow, [0, -0.1, 0], { s: [0.56, 0.74, 0.14] });
  part(g, 'box', deep, [0, -0.1, 0.08], { s: [0.06, 0.72, 0.04] });
  for (const y of [0.1, -0.12, -0.34]) part(g, 'sphere', 0xfffaf2, [0, y, 0.11], { s: 0.035 });
  for (const sx of [-1, 1]) part(g, 'box', yellow, [sx * 0.36, 0.06, 0], { s: [0.16, 0.5, 0.12], r: [0, 0, -sx * 0.3] });
  part(g, 'box', deep, [0, -0.2, 0.1], { s: [0.2, 0.12, 0.02] });
  return g;
}

export function makeHandbag() {
  const g = group('handbag');
  const body = 0xff8fb5, deep = 0xf27ba6, gold = 0xffd166;
  part(g, 'box', body, [0, 0.18, 0], { s: [0.36, 0.3, 0.16] });
  part(g, 'box', deep, [0, 0.32, 0], { s: [0.38, 0.06, 0.18] });
  part(g, 'box', deep, [0, 0.2, 0.09], { s: [0.2, 0.16, 0.03] });
  part(g, 'sphere', gold, [0, 0.22, 0.11], { s: 0.035 });
  for (const sx of [-1, 1]) part(g, 'torus', 0xc98f5a, [sx * 0.1, 0.44, 0], { s: [0.1, 0.12, 0.1], r: [0, 0, 0] });
  part(g, 'box', 0xc98f5a, [0, 0.56, 0], { s: [0.2, 0.04, 0.05] });
  part(g, 'sphere', 0xffd166, [0.14, 0.28, 0.06], { s: 0.025 });
  return g;
}

export function makePackage() {
  const g = group('package');
  const card = 0xd9a56b, tape = 0xf3e3c8, label = 0xfffaf2;
  part(g, 'box', card, [0, 0.2, 0], { s: [0.5, 0.4, 0.4] });
  part(g, 'box', tape, [0, 0.4, 0], { s: [0.52, 0.02, 0.12] });
  part(g, 'box', tape, [0, 0.2, 0.2], { s: [0.12, 0.4, 0.02] });
  part(g, 'box', label, [0.12, 0.22, 0.205], { s: [0.16, 0.12, 0.02] });
  part(g, 'box', 0xff6b6b, [-0.13, 0.3, 0.205], { s: [0.1, 0.06, 0.02] });
  part(g, 'box', 0x4a4f5c, [0.1, 0.24, 0.215], { s: [0.08, 0.015, 0.01] });
  part(g, 'box', 0x4a4f5c, [0.1, 0.2, 0.215], { s: [0.1, 0.015, 0.01] });
  return g;
}

export function makeMask() {
  const g = group('mask');
  part(g, 'halfSphere', 0xbfe9ff, [0, 0.04, 0], { s: [0.16, 0.12, 0.08], r: [Math.PI / 2, 0, 0], emissive: 0x9fd8ff, emissiveIntensity: 0.2 });
  part(g, 'box', 0xffffff, [0, 0.03, 0.08], { s: [0.26, 0.14, 0.03] });
  for (const sx of [-1, 1]) {
    part(g, 'torusThin', 0xffffff, [sx * 0.2, 0.05, 0], { s: [0.09, 0.06, 0.06], r: [0, 0, 0] });
    part(g, 'box', 0xbfe9ff, [sx * 0.08, 0.03, 0.095], { s: [0.05, 0.1, 0.02] });
  }
  part(g, 'box', 0xbfe9ff, [0, 0.03, 0.095], { s: [0.1, 0.02, 0.02] });
  return g;
}

// ============================================================ 阳台（7）
export function makeRockingChair() {
  const g = group('rockingchair');
  const wood = 0xd9a56b, dark = 0xa8723f, cushion = 0xffc6dd;
  for (const sx of [-1, 1]) {
    part(g, 'torus', dark, [0, 0.18, sx * 0.26], { s: [0.48, 0.3, 0.3] });
  }
  part(g, 'box', wood, [0, 0.18, -0.26], { s: [0.9, 0.07, 0.07] });
  part(g, 'box', wood, [0, 0.18, 0.26], { s: [0.9, 0.07, 0.07] });
  part(g, 'box', wood, [0, 0.5, 0], { s: [0.62, 0.1, 0.58] });
  part(g, 'box', cushion, [0, 0.57, 0.02], { s: [0.54, 0.08, 0.5] });
  part(g, 'box', wood, [0, 0.92, -0.3], { s: [0.62, 0.78, 0.1], r: [-0.16, 0, 0] });
  for (const x of [-0.12, 0, 0.12]) part(g, 'box', dark, [x, 0.95, -0.25], { s: [0.07, 0.6, 0.04], r: [-0.16, 0, 0] });
  for (const sx of [-1, 1]) {
    part(g, 'box', dark, [sx * 0.3, 0.36, 0.24], { s: [0.08, 0.36, 0.08] });
    part(g, 'box', wood, [sx * 0.34, 0.7, 0.02], { s: [0.09, 0.06, 0.6] });
    part(g, 'box', wood, [sx * 0.34, 0.58, 0.28], { s: [0.08, 0.28, 0.08] });
  }
  return g;
}

export function makeTelescope() {
  const g = group('telescope');
  const brass = 0xe0b04a, dark = 0x8a6a2a, leg = 0xa8723f;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5;
    part(g, 'cyl', leg, [Math.cos(a) * 0.16, 0.34, Math.sin(a) * 0.16], { s: [0.035, 0.72, 0.035], r: [Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22] });
  }
  part(g, 'cyl', 0x6f7b88, [0, 0.7, 0], { s: [0.09, 0.12, 0.09] });
  part(g, 'cyl', brass, [0.04, 1.02, 0], { s: [0.09, 0.8, 0.09], r: [0, 0, -0.55] });
  part(g, 'cyl', dark, [0.3, 1.24, 0], { s: [0.11, 0.24, 0.11], r: [0, 0, -0.55] });
  part(g, 'cyl', 0x9fdcff, [0.4, 1.3, 0], { s: [0.1, 0.03, 0.1], r: [0, 0, -0.55], emissive: 0x6cc4ff, emissiveIntensity: 0.4 });
  part(g, 'cyl', dark, [-0.26, 0.82, 0], { s: [0.06, 0.2, 0.06], r: [0, 0, -0.55] });
  part(g, 'sphere', 0xffd166, [0.06, 0.86, 0], { s: 0.05 });
  return g;
}

export function makeHammock() {
  const g = group('hammock');
  const frame = 0xd9a56b, dark = 0xa8723f, cloth = 0xffb066, stripe = 0xfff1d6;
  for (const sx of [-1, 1]) {
    part(g, 'torus', dark, [sx * 0.82, 0.14, 0], { s: [0.24, 0.34, 0.3], r: [0, 0, 0] });
    part(g, 'cyl', frame, [sx * 0.82, 0.62, 0], { s: [0.045, 1.2, 0.045] });
    part(g, 'sphere', 0xffd166, [sx * 0.82, 1.24, 0], { s: 0.06 });
    part(g, 'cyl', frame, [sx * 0.82, 1.12, 0.12], { s: [0.03, 0.3, 0.03], r: [0.6, 0, 0] });
  }
  part(g, 'box', cloth, [0, 0.72, 0], { s: [1.3, 0.08, 0.56], r: [0, 0, 0] });
  part(g, 'box', cloth, [0, 0.86, 0.22], { s: [1.3, 0.06, 0.2], r: [-0.6, 0, 0] });
  part(g, 'box', cloth, [0, 0.86, -0.22], { s: [1.3, 0.06, 0.2], r: [0.6, 0, 0] });
  for (const x of [-0.36, 0, 0.36]) part(g, 'box', stripe, [x, 0.72, 0], { s: [0.12, 0.085, 0.57] });
  part(g, 'box', 0xffc6dd, [0.2, 0.8, 0.05], { s: [0.3, 0.1, 0.3], r: [0, 0.4, 0] });
  return g;
}

export function makeWindChime() {
  const g = group('windchime');
  part(g, 'cyl', 0xc98f5a, [0, 0.42, 0], { s: [0.16, 0.04, 0.16] });
  part(g, 'torusThin', 0xc98f5a, [0, 0.44, 0], { s: 0.16, r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', 0xfff7ea, [0, 0.62, 0], { s: [0.012, 0.4, 0.012] });
  part(g, 'sphere', 0xffd166, [0, 0.82, 0], { s: 0.04 });
  const cols = [0xffd166, 0x8fd8ff, 0xff9ec4, 0x7dd87d, 0xb39ddb];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    const x = Math.cos(a) * 0.12, z = Math.sin(a) * 0.12;
    part(g, 'cyl', 0xfff7ea, [x, 0.26, z], { s: [0.008, 0.3, 0.008] });
    part(g, 'cyl', cols[i], [x, -0.02 - (i % 2) * 0.06, z], { s: [0.03, 0.26, 0.03] });
  }
  part(g, 'sphere', 0xff8fb5, [0, -0.34, 0], { s: 0.05 });
  part(g, 'box', 0xfff1d6, [0, -0.44, 0], { s: [0.1, 0.12, 0.02] });
  return g;
}

export function makeBirdcage() {
  const g = group('birdcage');
  const gold = 0xe0b04a, dark = 0xb98a3a, blue = 0x6cb8ff;
  part(g, 'cyl', dark, [0, 0.06, 0], { s: [0.28, 0.12, 0.28] });
  part(g, 'torus', gold, [0, 0.16, 0], { s: 0.28, r: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    part(g, 'cyl', gold, [Math.cos(a) * 0.26, 0.46, Math.sin(a) * 0.26], { s: [0.015, 0.6, 0.015] });
  }
  for (const y of [0.34, 0.6]) part(g, 'torus', gold, [0, y, 0], { s: [0.26, 0.26, 0.1], r: [Math.PI / 2, 0, 0] });
  part(g, 'halfSphere', dark, [0, 0.76, 0], { s: [0.28, 0.22, 0.28] });
  part(g, 'torus', gold, [0, 0.98, 0], { s: 0.1, r: [0, 0, 0] });
  part(g, 'sphere', 0xffd166, [0, 1.08, 0], { s: 0.05 });
  part(g, 'cyl', gold, [0, 0.44, 0.12], { s: [0.015, 0.5, 0.015], r: [Math.PI / 2, 0, 0] });
  // 小鸟
  part(g, 'sphere', blue, [0.02, 0.46, 0.02], { s: [0.1, 0.09, 0.12] });
  part(g, 'sphere', blue, [0.02, 0.55, 0.1], { s: 0.07 });
  part(g, 'cone', 0xffa64d, [0.02, 0.54, 0.18], { s: [0.03, 0.07, 0.03], r: [Math.PI / 2, 0, 0] });
  part(g, 'sphere', 0x2f2a2c, [0.05, 0.57, 0.15], { s: 0.02 });
  part(g, 'sphere', 0xffd166, [0.02, 0.4, -0.02], { s: 0.03 });
  return g;
}

export function makeFlowerStand() {
  const g = group('flowerstand');
  const wood = 0xc98f5a, dark = 0xa8723f;
  for (const x of [-0.45, 0.45]) {
    part(g, 'box', dark, [x, 0.48, 0.14], { s: [0.06, 0.96, 0.06], r: [-0.12, 0, 0] });
    part(g, 'box', dark, [x, 0.48, -0.14], { s: [0.06, 0.96, 0.06], r: [0.12, 0, 0] });
  }
  const tiers = [[0.3, 0.95], [0.62, 0.8], [0.94, 0.64]];
  const cols = [0xff8fb5, 0xffd166, 0xff6b6b];
  tiers.forEach(([y, w], i) => {
    part(g, 'box', wood, [0, y, 0], { s: [w, 0.06, 0.4] });
    part(g, 'box', dark, [0, y - 0.03, 0], { s: [w - 0.06, 0.04, 0.34] });
    const px = i === 0 ? -0.28 : i === 1 ? 0.22 : 0;
    part(g, 'cyl', 0xe07a5f, [px, y + 0.13, 0], { s: [0.12, 0.2, 0.12] });
    part(g, 'cyl', 0xf2a488, [px, y + 0.24, 0], { s: [0.14, 0.04, 0.14] });
    part(g, 'cyl', 0x4caf6e, [px, y + 0.38, 0], { s: [0.02, 0.3, 0.02] });
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU;
      part(g, 'sphere', cols[i], [px + Math.cos(a) * 0.09, y + 0.56, Math.sin(a) * 0.09], { s: 0.07 });
    }
    part(g, 'sphere', 0xfff0b3, [px, y + 0.58, 0], { s: 0.055 });
    if (i < 2) {
      const qx = i === 0 ? 0.22 : -0.24;
      part(g, 'sphere', 0x57bb63, [qx, y + 0.14, 0], { s: [0.13, 0.12, 0.13] });
      part(g, 'sphere', 0x7dd87d, [qx + 0.08, y + 0.22, 0.04], { s: 0.08 });
    }
  });
  return g;
}

export function makeCatBed() {
  const g = group('catbed');
  const pink = 0xffb3c8, deep = 0xff8fb0, cat = 0xffd9a8;
  part(g, 'cyl', deep, [0, 0.08, 0], { s: [0.34, 0.16, 0.34] });
  part(g, 'torus', pink, [0, 0.16, 0], { s: [0.32, 0.32, 0.24], r: [Math.PI / 2, 0, 0] });
  part(g, 'sphere', 0xfff1d6, [0, 0.16, 0], { s: [0.28, 0.1, 0.28] });
  // 睡觉的小猫
  part(g, 'sphere', cat, [0.02, 0.24, 0], { s: [0.22, 0.14, 0.26] });
  part(g, 'sphere', cat, [-0.12, 0.26, 0.18], { s: [0.12, 0.12, 0.12] });
  for (const sx of [-1, 1]) part(g, 'cone', cat, [-0.12 + sx * 0.08, 0.36, 0.16], { s: [0.04, 0.09, 0.04] });
  part(g, 'sphere', 0x3a3335, [-0.12, 0.28, 0.28], { s: 0.025 });
  part(g, 'smile', 0x8a5a3a, [-0.12, 0.25, 0.29], { s: 0.03, r: [0, 0, Math.PI] });
  part(g, 'sphere', deep, [0.16, 0.22, 0.2], { s: 0.06 });
  part(g, 'sphere', deep, [0.22, 0.26, 0.14], { s: 0.06 });
  return g;
}

// ============================================================ 衣帽间（14：10 衣物 + 梳子/吹风机/浴袍/体重秤）
export function makeClothes() {
  const g = group('clothes');
  part(g, 'box', 0x9dc0ea, [0, 0.04, 0], { s: [0.44, 0.08, 0.34] });
  part(g, 'box', 0xffc6dd, [0.02, 0.12, 0], { s: [0.4, 0.08, 0.3] });
  part(g, 'box', 0xfff1d6, [0, 0.2, 0], { s: [0.38, 0.08, 0.28] });
  part(g, 'box', 0x7dd87d, [-0.02, 0.28, 0], { s: [0.36, 0.08, 0.26] });
  for (const [x, z] of [[-0.12, 0.06], [0.1, -0.04]]) part(g, 'sphere', 0xffd166, [x, 0.14, z], { s: 0.025 });
  return g;
}

export function makeDress() {
  const g = group('dress');
  const pink = 0xff8fb5, light = 0xffc6dd;
  part(g, 'torusThin', 0xc98f5a, [0, 0.44, 0], { s: [0.1, 0.08, 0.1] });
  part(g, 'cyl', 0xc98f5a, [0, 0.38, 0], { s: [0.018, 0.12, 0.018] });
  for (const sx of [-1, 1]) part(g, 'box', pink, [sx * 0.1, 0.24, 0], { s: [0.08, 0.2, 0.04], r: [0, 0, -sx * 0.5] });
  part(g, 'box', pink, [0, 0.16, 0], { s: [0.32, 0.34, 0.08] });
  part(g, 'cone', pink, [0, -0.16, 0], { s: [0.38, 0.6, 0.26] });
  part(g, 'box', light, [0, 0.02, 0.05], { s: [0.34, 0.08, 0.04] });
  part(g, 'box', light, [0, -0.3, 0.1], { s: [0.52, 0.07, 0.06] });
  part(g, 'sphere', 0xffd166, [0, 0.2, 0.05], { s: 0.035 });
  return g;
}

export function makeShirt() {
  const g = group('shirt');
  const blue = 0x6cb8ff, deep = 0x4a90e2, white = 0xfffaf2;
  part(g, 'torusThin', 0xc98f5a, [0, 0.4, 0], { s: [0.08, 0.06, 0.08] });
  part(g, 'box', blue, [0, 0.08, 0], { s: [0.44, 0.56, 0.07] });
  for (const sx of [-1, 1]) part(g, 'box', blue, [sx * 0.28, 0.24, 0], { s: [0.18, 0.26, 0.07], r: [0, 0, -sx * 0.5] });
  for (const sx of [-1, 1]) part(g, 'box', deep, [sx * 0.09, 0.34, 0.045], { s: [0.12, 0.1, 0.03], r: [0, 0, sx * 0.4] });
  part(g, 'box', deep, [0, 0.2, 0.045], { s: [0.06, 0.36, 0.02] });
  for (const y of [0.1, -0.02, -0.14]) part(g, 'sphere', white, [0, y, 0.05], { s: 0.022 });
  part(g, 'box', white, [0.1, 0.14, 0.045], { s: [0.1, 0.09, 0.02] });
  return g;
}

export function makePants() {
  const g = group('pants');
  const denim = 0x4a6fb5, dark = 0x35548f;
  part(g, 'torusThin', 0xc98f5a, [0, 0.4, 0], { s: [0.09, 0.06, 0.09] });
  part(g, 'box', denim, [0, 0.2, 0], { s: [0.4, 0.16, 0.07] });
  for (const sx of [-1, 1]) {
    part(g, 'box', denim, [sx * 0.12, -0.12, 0], { s: [0.17, 0.5, 0.07] });
    part(g, 'box', dark, [sx * 0.12, -0.36, 0.01], { s: [0.175, 0.05, 0.075] });
  }
  part(g, 'box', dark, [0, 0.28, 0.04], { s: [0.42, 0.04, 0.03] });
  part(g, 'sphere', 0xffd166, [0, 0.28, 0.06], { s: 0.03 });
  return g;
}

export function makeCoat() {
  const g = group('coat');
  const wool = 0xd98a5a, dark = 0xb56b3f, gold = 0xffd166;
  part(g, 'torusThin', 0xc98f5a, [0, 0.56, 0], { s: [0.11, 0.08, 0.1] });
  part(g, 'box', wool, [0, 0.1, 0], { s: [0.5, 0.82, 0.09] });
  for (const sx of [-1, 1]) {
    part(g, 'box', wool, [sx * 0.34, 0.2, 0], { s: [0.18, 0.62, 0.09], r: [0, 0, -sx * 0.12] });
    part(g, 'box', dark, [sx * 0.38, 0.44, 0], { s: [0.19, 0.08, 0.1] });
    part(g, 'box', dark, [sx * 0.1, 0.44, 0.055], { s: [0.14, 0.1, 0.03], r: [0, 0, sx * 0.4] });
  }
  part(g, 'box', dark, [0, 0.1, 0.055], { s: [0.06, 0.8, 0.02] });
  for (const y of [0.28, 0.06, -0.16]) part(g, 'sphere', gold, [0.06, y, 0.06], { s: 0.03 });
  part(g, 'box', dark, [0.2, -0.02, 0.06], { s: [0.16, 0.1, 0.02] });
  part(g, 'box', wool, [0, -0.34, 0], { s: [0.5, 0.06, 0.1] });
  return g;
}

export function makeScarf() {
  const g = group('scarf');
  const c1 = 0xff6b6b, c2 = 0xfff1d6, c3 = 0x7dd87d;
  part(g, 'torus', c1, [0, 0.34, 0], { s: [0.2, 0.2, 0.2], r: [Math.PI / 2, 0, 0] });
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      part(g, 'box', [c1, c2, c3, c2, c1][i], [sx * 0.08, 0.16 - i * 0.14, 0.02], { s: [0.16, 0.14, 0.05] });
    }
    for (let k = 0; k < 3; k++) part(g, 'cyl', c1, [sx * 0.08 + (k - 1) * 0.05, -0.56, 0.02], { s: [0.012, 0.1, 0.012] });
  }
  return g;
}

export function makeGloves() {
  const g = group('gloves');
  for (const sx of [-1, 1]) {
    const x = sx * 0.14;
    part(g, 'sphere', sx < 0 ? 0xff8fb5 : 0xffb3c8, [x, 0.05, 0], { s: [0.1, 0.05, 0.14] });
    part(g, 'sphere', sx < 0 ? 0xff8fb5 : 0xffb3c8, [x + sx * 0.08, 0.05, 0.08], { s: [0.04, 0.04, 0.06], r: [0, sx * 0.6, 0] });
    part(g, 'cyl', 0xfff1d6, [x, 0.05, -0.15], { s: [0.08, 0.08, 0.08], r: [Math.PI / 2, 0, 0] });
    for (let k = 0; k < 3; k++) part(g, 'sphere', sx < 0 ? 0xff8fb5 : 0xffb3c8, [x + (k - 1) * 0.05, 0.05, 0.14], { s: [0.03, 0.035, 0.07] });
  }
  return g;
}

export function makeSocks() {
  const g = group('socks');
  for (const sx of [-1, 1]) {
    const x = sx * 0.1;
    part(g, 'box', sx < 0 ? 0x6cb8ff : 0x8fd8ff, [x, 0.04, -0.04], { s: [0.14, 0.07, 0.3] });
    part(g, 'box', sx < 0 ? 0x6cb8ff : 0x8fd8ff, [x + sx * 0.06, 0.04, 0.1], { s: [0.22, 0.07, 0.14], r: [0, sx * 0.3, 0] });
    part(g, 'box', 0xfffaf2, [x, 0.04, -0.15], { s: [0.145, 0.075, 0.06] });
    part(g, 'box', 0xffd166, [x, 0.078, -0.08], { s: [0.145, 0.012, 0.03] });
  }
  return g;
}

export function makeSuitcase() {
  const g = group('suitcase');
  const body = 0x5fb8a0, deep = 0x3f9682, grey = 0x9fb2bf;
  part(g, 'box', body, [0, 0.44, 0], { s: [0.6, 0.76, 0.34] });
  for (const x of [-0.18, 0, 0.18]) part(g, 'box', deep, [x, 0.44, 0.175], { s: [0.06, 0.68, 0.02] });
  part(g, 'box', deep, [0, 0.82, 0], { s: [0.62, 0.06, 0.36] });
  part(g, 'box', grey, [0, 0.86, 0], { s: [0.3, 0.03, 0.06] });
  part(g, 'torus', grey, [0, 0.98, 0], { s: [0.14, 0.1, 0.1], r: [Math.PI / 2, 0, 0] });
  for (const x of [-0.2, 0.2]) part(g, 'cyl', 0x3a3335, [x, 0.06, 0.06], { s: [0.06, 0.06, 0.06], r: [0, 0, Math.PI / 2] });
  part(g, 'sphere', 0xffd166, [0.18, 0.62, 0.18], { s: 0.07 });
  part(g, 'sphere', 0xff6b6b, [-0.18, 0.3, 0.18], { s: 0.06 });
  part(g, 'box', 0xfffaf2, [0.1, 0.24, 0.18], { s: [0.16, 0.1, 0.02] });
  return g;
}

export function makeJewelryBox() {
  const g = group('jewelrybox');
  const wood = 0xd98aa8, dark = 0xb56a88, gold = 0xffd166;
  part(g, 'box', wood, [0, 0.1, 0], { s: [0.32, 0.2, 0.22] });
  part(g, 'box', dark, [0, 0.21, 0], { s: [0.34, 0.04, 0.24] });
  part(g, 'box', wood, [0, 0.34, -0.11], { s: [0.32, 0.2, 0.04], r: [-0.5, 0, 0] });
  part(g, 'box', 0xfff1d6, [0, 0.21, 0], { s: [0.26, 0.02, 0.16] });
  part(g, 'torusThin', gold, [0, 0.24, 0], { s: [0.08, 0.06, 0.06], r: [Math.PI / 2, 0, 0] });
  part(g, 'sphere', 0xff6b9a, [0, 0.25, 0.07], { s: 0.04 });
  part(g, 'sphere', 0x6cb8ff, [0.08, 0.24, 0.02], { s: 0.03 });
  part(g, 'sphere', gold, [0, 0.12, 0.12], { s: 0.035 });
  return g;
}

export function makeComb() {
  const g = group('comb');
  part(g, 'box', 0xffb3c8, [0, 0.02, 0], { s: [0.28, 0.035, 0.07] });
  for (let i = 0; i < 9; i++) part(g, 'box', 0xff8fb0, [-0.12 + i * 0.03, 0.02, 0.06], { s: [0.018, 0.035, 0.07] });
  part(g, 'sphere', 0xfff1d6, [-0.15, 0.025, 0], { s: 0.03 });
  return g;
}

export function makeHairDryer() {
  const g = group('hairdryer');
  const body = 0xff8a5b, dark = 0x4a4f5c, grey = 0x9fb2bf;
  part(g, 'cyl', body, [0, 0.1, 0], { s: [0.11, 0.36, 0.11], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', body, [0, 0.08, -0.16], { s: [0.12, 0.1, 0.12], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', grey, [0, 0.1, 0.22], { s: [0.085, 0.1, 0.085], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', dark, [0, 0.1, 0.28], { s: [0.095, 0.04, 0.095], r: [Math.PI / 2, 0, 0] });
  part(g, 'box', body, [0, 0.0, -0.1], { s: [0.08, 0.16, 0.1] });
  part(g, 'box', dark, [0, -0.08, -0.08], { s: [0.09, 0.06, 0.12] });
  part(g, 'sphere', 0xffd166, [0.1, 0.16, -0.08], { s: 0.025 });
  return g;
}

export function makeScale() {
  const g = group('scale');
  part(g, 'box', 0xeef4f7, [0, 0.04, 0], { s: [0.4, 0.08, 0.38] });
  part(g, 'box', 0xd5dde3, [0, 0.08, 0], { s: [0.34, 0.02, 0.32] });
  part(g, 'cyl', 0xbfc9d2, [0, 0.09, 0.02], { s: [0.11, 0.02, 0.11] });
  part(g, 'cyl', 0xffffff, [0, 0.1, 0.02], { s: [0.09, 0.015, 0.09] });
  part(g, 'box', 0xff6b6b, [0.02, 0.112, 0.04], { s: [0.012, 0.008, 0.06] });
  part(g, 'sphere', 0xffd166, [0, 0.11, 0.02], { s: 0.015 });
  for (const [x, z] of [[-0.14, -0.13], [0.14, -0.13], [-0.14, 0.13], [0.14, 0.13]]) part(g, 'box', 0x9fb2bf, [x, 0.005, z], { s: [0.06, 0.015, 0.06] });
  return g;
}

export function makeBathrobe() {
  const g = group('bathrobe');
  const cloth = 0xfffaf2, stripe = 0xffd9e6, belt = 0xff8fb5;
  part(g, 'torusThin', 0xffd9e6, [0, 0.58, 0], { s: [0.12, 0.1, 0.1] });
  part(g, 'box', cloth, [0, 0.12, 0], { s: [0.56, 0.86, 0.12] });
  for (const sx of [-1, 1]) {
    part(g, 'box', cloth, [sx * 0.36, 0.22, 0], { s: [0.18, 0.64, 0.12], r: [0, 0, -sx * 0.12] });
    part(g, 'box', stripe, [sx * 0.4, 0.5, 0.0], { s: [0.19, 0.07, 0.13] });
    part(g, 'box', stripe, [sx * 0.1, 0.44, 0.065], { s: [0.16, 0.12, 0.03], r: [0, 0, sx * 0.5] });
  }
  part(g, 'box', belt, [0, -0.08, 0.07], { s: [0.58, 0.07, 0.04] });
  part(g, 'box', belt, [0.12, -0.22, 0.08], { s: [0.07, 0.24, 0.03], r: [0, 0, 0.12] });
  part(g, 'box', belt, [-0.06, -0.2, 0.08], { s: [0.07, 0.2, 0.03], r: [0, 0, -0.2] });
  part(g, 'box', stripe, [0.2, -0.3, 0.065], { s: [0.16, 0.12, 0.02] });
  return g;
}
