// 商店（童话杂货铺）新模型：低模、底面 y=0、面向 +Z
import { group, part, TAU } from '../core.js';

export function makeCandyJar() {
  const g = group('candyjar');
  part(g, 'cyl', 0xfff6e0, [0, 0.22, 0], { s: [0.28, 0.44, 0.28] });
  part(g, 'cyl', 0xffd166, [0, 0.47, 0], { s: [0.3, 0.06, 0.3] });
  const cols = [0xff6b6b, 0x6cb8ff, 0xffd166, 0x7dd87d, 0xff8fb5, 0xb39ddb];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    const r = 0.09 + (i % 3) * 0.03;
    part(g, 'sphere', cols[i % cols.length], [Math.cos(a) * r, 0.12 + (i % 4) * 0.08, Math.sin(a) * r], { s: 0.09 });
  }
  part(g, 'sphere', 0xff6b6b, [0.26, 0.05, 0.12], { s: 0.08 });
  part(g, 'sphere', 0x6cb8ff, [0.3, 0.05, -0.06], { s: 0.07 });
  return g;
}

export function makeChocolate() {
  const g = group('chocolate');
  part(g, 'box', 0x7b4a2a, [0, 0.06, 0], { s: [0.46, 0.12, 0.28] });
  part(g, 'box', 0xc98f5a, [0, 0.13, 0], { s: [0.42, 0.03, 0.24] });
  for (let i = 0; i < 3; i++) part(g, 'box', 0x8f5a34, [-0.13 + i * 0.13, 0.15, 0], { s: [0.1, 0.03, 0.22] });
  part(g, 'box', 0xffd166, [0, 0.09, 0.145], { s: [0.3, 0.07, 0.02] });
  part(g, 'box', 0xff6b6b, [0.2, 0.09, 0.15], { s: [0.08, 0.08, 0.02] });
  return g;
}

export function makeChipsBag() {
  const g = group('chipsbag');
  part(g, 'box', 0xffd166, [0, 0.28, 0], { s: [0.34, 0.56, 0.14] });
  part(g, 'box', 0xff9a4d, [0, 0.36, 0.075], { s: [0.26, 0.2, 0.02] });
  part(g, 'box', 0xfff4e0, [0, 0.56, 0], { s: [0.36, 0.06, 0.16] });
  for (let i = 0; i < 3; i++) part(g, 'sphere', 0xffe08a, [-0.08 + i * 0.08, 0.3 + (i % 2) * 0.06, 0.09], { s: [0.08, 0.04, 0.03] });
  part(g, 'box', 0xff6b6b, [0, 0.12, 0.08], { s: [0.2, 0.08, 0.02] });
  return g;
}

export function makeLollipop() {
  const g = group('lollipop');
  part(g, 'cyl', 0xffd166, [0, 0.04, 0], { s: [0.16, 0.08, 0.16] });
  part(g, 'cyl', 0xfff6e0, [0, 0.32, 0], { s: [0.035, 0.56, 0.035] });
  part(g, 'cyl', 0xff8fb5, [0, 0.7, 0], { s: [0.24, 0.05, 0.24], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', 0xffffff, [0, 0.7, 0.03], { s: [0.16, 0.05, 0.16], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', 0xff6b6b, [0, 0.7, 0.06], { s: [0.08, 0.05, 0.08], r: [Math.PI / 2, 0, 0] });
  return g;
}

export function makeYogurtCup() {
  const g = group('yogurt');
  part(g, 'cyl', 0xfff6e0, [0, 0.12, 0], { s: [0.16, 0.24, 0.16] });
  part(g, 'cyl', 0xffb3d1, [0, 0.25, 0], { s: [0.17, 0.03, 0.17] });
  part(g, 'sphere', 0xff6b9a, [0, 0.29, 0.02], { s: [0.06, 0.05, 0.06] });
  part(g, 'box', 0xff8fb5, [0, 0.13, 0.08], { s: [0.1, 0.08, 0.02] });
  return g;
}

export function makeTissueBox() {
  const g = group('tissue');
  part(g, 'box', 0x8fd8ff, [0, 0.1, 0], { s: [0.44, 0.2, 0.24] });
  part(g, 'box', 0xffffff, [0, 0.21, 0], { s: [0.2, 0.02, 0.08] });
  part(g, 'box', 0xfffdf6, [0, 0.3, 0], { s: [0.18, 0.18, 0.03] });
  part(g, 'box', 0xfffdf6, [-0.04, 0.38, 0.01], { s: [0.1, 0.1, 0.03], r: [0, 0, 0.3] });
  return g;
}

export function makeCrayonBox() {
  const g = group('crayonbox');
  part(g, 'box', 0xffd166, [0, 0.12, 0], { s: [0.42, 0.24, 0.16] });
  part(g, 'box', 0xfff4e0, [0, 0.19, 0], { s: [0.36, 0.02, 0.1] });
  const cols = [0xff6b6b, 0xffa64d, 0xffd166, 0x7dd87d, 0x6cb8ff, 0xb39ddb];
  for (let i = 0; i < 6; i++) {
    const x = -0.15 + i * 0.06;
    part(g, 'cyl', cols[i], [x, 0.3, 0], { s: [0.045, 0.16, 0.045] });
    part(g, 'cone', cols[i], [x, 0.41, 0], { s: [0.045, 0.08, 0.045] });
  }
  return g;
}

export function makeStickerSheet() {
  const g = group('sticker');
  part(g, 'box', 0xfffdf6, [0, 0.02, 0], { s: [0.4, 0.03, 0.32] });
  part(g, 'box', 0xffe6f0, [0, 0.04, 0], { s: [0.34, 0.015, 0.26] });
  const cols = [0xff6b6b, 0xffd166, 0x6cb8ff, 0x7dd87d, 0xff8fb5, 0xb39ddb];
  for (let i = 0; i < 6; i++) {
    const cx = -0.11 + (i % 3) * 0.11;
    const cz = -0.06 + Math.floor(i / 3) * 0.12;
    part(g, 'sphere', cols[i], [cx, 0.055, cz], { s: [0.07, 0.015, 0.07] });
  }
  part(g, 'box', 0xffffff, [0.19, 0.05, -0.14], { s: [0.08, 0.02, 0.08], r: [0, 0.6, 0.2] });
  return g;
}

export function makeShoppingCart() {
  const g = group('cart');
  part(g, 'box', 0x8fb8d8, [0, 0.56, 0], { s: [0.86, 0.36, 0.56] });
  part(g, 'box', 0xffffff, [0, 0.75, 0], { s: [0.9, 0.05, 0.6] });
  for (let i = 0; i < 4; i++) part(g, 'box', 0x6c98b8, [-0.3 + i * 0.2, 0.56, 0.29], { s: [0.03, 0.34, 0.02] });
  part(g, 'cyl', 0xff6b6b, [0, 0.94, -0.3], { s: [0.03, 0.5, 0.03] });
  part(g, 'cyl', 0xff6b6b, [0, 1.18, -0.3], { s: [0.03, 0.52, 0.03], r: [0, 0, Math.PI / 2] });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    part(g, 'cyl', 0x3f4a5a, [sx * 0.34, 0.1, sz * 0.24], { s: [0.1, 0.06, 0.1], r: [Math.PI / 2, 0, 0] });
  }
  for (const sx of [-1, 1]) part(g, 'box', 0x9fb8c8, [sx * 0.36, 0.32, 0], { s: [0.04, 0.3, 0.5] });
  part(g, 'box', 0xffd166, [0.14, 0.84, 0.04], { s: [0.26, 0.16, 0.22] });
  part(g, 'sphere', 0xff6b6b, [-0.16, 0.84, 0.02], { s: 0.16 });
  return g;
}

export function makeShoppingBag() {
  const g = group('bag');
  part(g, 'box', 0xff9ec4, [0, 0.26, 0], { s: [0.38, 0.52, 0.2] });
  part(g, 'box', 0xffb3d1, [0, 0.3, 0.105], { s: [0.26, 0.24, 0.02] });
  part(g, 'torus', 0xff7fb0, [-0.1, 0.56, 0], { s: 0.09, r: [0, 0, 0] });
  part(g, 'torus', 0xff7fb0, [0.1, 0.56, 0], { s: 0.09, r: [0, 0, 0] });
  part(g, 'box', 0xffffff, [0, 0.3, 0.115], { s: [0.1, 0.1, 0.02] });
  return g;
}

export function makeMoney() {
  const g = group('money');
  for (let i = 0; i < 4; i++) part(g, 'box', i % 2 ? 0x9fe0a8 : 0x7dd87d, [0, 0.04 + i * 0.035, 0], { s: [0.42, 0.03, 0.24], r: [0, (i - 1.5) * 0.06, 0] });
  part(g, 'box', 0xfff4e0, [0, 0.19, 0], { s: [0.44, 0.03, 0.12] });
  part(g, 'sphere', 0xffd166, [0, 0.21, 0], { s: 0.05 });
  part(g, 'box', 0x9fe0a8, [0.3, 0.02, 0.14], { s: [0.3, 0.025, 0.18], r: [0, 0.5, 0] });
  return g;
}

export function makeCoinStack() {
  const g = group('coin');
  const gold = 0xffd166, deep = 0xf0b63a;
  for (let s = 0; s < 3; s++) {
    const x = -0.2 + s * 0.2;
    const n = 3 + (s % 2);
    for (let i = 0; i < n; i++) {
      part(g, 'cyl', i % 2 ? deep : gold, [x, 0.035 + i * 0.05, 0.06 * (s - 1)], { s: [0.16, 0.04, 0.16] });
    }
  }
  part(g, 'cyl', gold, [0.32, 0.12, 0.1], { s: [0.16, 0.04, 0.16], r: [0.5, 0, 0.9] });
  return g;
}

export function makeCardboardBox() {
  const g = group('box');
  part(g, 'box', 0xd9b07a, [0, 0.26, 0], { s: [0.62, 0.52, 0.52] });
  part(g, 'box', 0xe8c896, [0, 0.53, 0], { s: [0.64, 0.04, 0.54] });
  part(g, 'box', 0xc99a62, [0, 0.3, 0.265], { s: [0.14, 0.5, 0.02] });
  part(g, 'box', 0xc99a62, [0, 0.56, 0], { s: [0.14, 0.03, 0.54] });
  part(g, 'box', 0xfff4e0, [-0.18, 0.32, 0.265], { s: [0.16, 0.12, 0.02] });
  part(g, 'box', 0xff6b6b, [-0.18, 0.34, 0.27], { s: [0.08, 0.03, 0.01] });
  return g;
}

export function makeCheckoutCounter() {
  const g = group('counter');
  part(g, 'box', 0xfff4e4, [0, 0.45, 0], { s: [1.5, 0.9, 0.6] });
  part(g, 'box', 0xffd166, [0, 0.92, 0], { s: [1.56, 0.06, 0.66] });
  part(g, 'box', 0xff8fb5, [0, 0.5, 0.305], { s: [1.3, 0.3, 0.02] });
  part(g, 'box', 0x8fd8ff, [-0.45, 1.02, 0], { s: [0.3, 0.14, 0.24] });
  part(g, 'box', 0xff6b6b, [0.5, 1.0, -0.05], { s: [0.2, 0.1, 0.3] });
  return g;
}

/** 商店货架：宽 1.9m × 深 0.5m × 高 2.05m，3 层层板顶面 y = 0.48 / 1.11 / 1.74（商品按层摆放） */
export function makeShopShelf() {
  const g = group('shopshelf');
  const wood = 0xf0d9b5, dark = 0xd9b88a, back = 0xf7e6c8, trim = 0xff8fb5;
  // 底座与踢脚
  part(g, 'box', dark, [0, 0.08, 0], { s: [1.9, 0.16, 0.5] });
  part(g, 'box', 0xc9a878, [0, 0.03, 0.26], { s: [1.86, 0.06, 0.02] });
  // 侧板
  for (const x of [-0.91, 0.91]) part(g, 'box', wood, [x, 1.05, 0], { s: [0.08, 2.0, 0.5] });
  // 背板
  part(g, 'box', back, [0, 1.05, -0.21], { s: [1.82, 1.9, 0.06] });
  // 顶板 + 顶部招牌条
  part(g, 'box', dark, [0, 2.05, 0], { s: [1.94, 0.1, 0.54] });
  part(g, 'box', 0xffd166, [0, 2.14, 0.2], { s: [1.5, 0.14, 0.05] });
  // 3 层层板（中心 y = 0.45 / 1.08 / 1.71，顶面 0.48 / 1.11 / 1.74）+ 前沿价签条
  for (const y of [0.45, 1.08, 1.71]) {
    part(g, 'box', wood, [0, y, 0.01], { s: [1.78, 0.06, 0.46] });
    part(g, 'box', trim, [0, y - 0.005, 0.245], { s: [1.78, 0.08, 0.02] });
  }
  return g;
}
