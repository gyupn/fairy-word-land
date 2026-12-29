// 室内家具与生活用品低模（温馨小屋）：全部底部 y=0、正面朝 +Z；发光/透明部件不参与静态合并
import { group, part, C, TAU } from '../core.js';

// ============================================================ 客厅
export function makeSofa() {
  const g = group('sofa');
  const base = 0x7fa8d9, cushion = 0x9dc0ea, dark = 0x5f86b8;
  part(g, 'box', dark, [0, 0.24, 0], { s: [2.2, 0.48, 0.95] });
  for (const x of [-0.72, 0, 0.72]) part(g, 'box', cushion, [x, 0.56, 0.06], { s: [0.7, 0.2, 0.8] });
  part(g, 'box', base, [0, 0.9, -0.42], { s: [2.2, 0.86, 0.24] });
  for (const x of [-0.72, 0, 0.72]) part(g, 'box', cushion, [x, 0.98, -0.3], { s: [0.66, 0.56, 0.14] });
  for (const x of [-1.12, 1.12]) part(g, 'box', dark, [x, 0.7, 0.02], { s: [0.24, 0.62, 0.95] });
  for (const x of [-0.95, 0.95]) for (const z of [-0.36, 0.36]) part(g, 'cyl', 0x8f5f3d, [x, 0.05, z], { s: [0.07, 0.1, 0.07] });
  return g;
}

export function makeTV() {
  const g = group('tv');
  part(g, 'box', 0x2f333c, [0, 0.72, 0], { s: [1.5, 0.9, 0.1] });
  part(g, 'box', 0x8fd8ff, [0, 0.72, 0.06], { s: [1.36, 0.76, 0.03], emissive: 0x6cc4ff, emissiveIntensity: 0.75 });
  part(g, 'cyl', 0x3a3f4a, [0, 0.14, 0], { s: [0.09, 0.26, 0.09] });
  part(g, 'box', 0x3a3f4a, [0, 0.04, 0], { s: [0.62, 0.08, 0.34] });
  return g;
}

export function makeTvStand() {
  const g = group('tvstand');
  const wood = 0xd9a56b, dark = 0xb9814f;
  part(g, 'box', wood, [0, 0.36, 0], { s: [1.6, 0.48, 0.5] });
  part(g, 'box', dark, [0, 0.62, 0], { s: [1.7, 0.08, 0.56] });
  for (const x of [-0.4, 0.4]) {
    part(g, 'box', 0xf3e3c8, [x, 0.36, 0.26], { s: [0.66, 0.34, 0.04] });
    part(g, 'sphere', 0xffd166, [x, 0.36, 0.3], { s: 0.045 });
  }
  for (const x of [-0.7, 0.7]) for (const z of [-0.2, 0.2]) part(g, 'box', dark, [x, 0.06, z], { s: [0.1, 0.12, 0.1] });
  return g;
}

export function makeCoffeeTable() {
  const g = group('coffeetable');
  const wood = 0xd9a56b, dark = 0xa8723f;
  part(g, 'box', wood, [0, 0.42, 0], { s: [1.15, 0.1, 0.62] });
  part(g, 'box', 0xf3e3c8, [0, 0.48, 0], { s: [1.05, 0.03, 0.54] });
  for (const x of [-0.48, 0.48]) for (const z of [-0.24, 0.24]) part(g, 'box', dark, [x, 0.2, z], { s: [0.08, 0.4, 0.08] });
  part(g, 'box', dark, [0, 0.16, 0], { s: [1.0, 0.05, 0.46] });
  return g;
}

export function makeCarpet() {
  const g = group('carpet');
  part(g, 'cyl', 0xffb8c8, [0, 0.015, 0], { s: [1.6, 0.03, 1.2] });
  part(g, 'cyl', 0xffd9e4, [0, 0.032, 0], { s: [1.25, 0.012, 0.9] });
  part(g, 'cyl', 0xfff1c9, [0, 0.04, 0], { s: [0.75, 0.012, 0.52] });
  return g;
}

export function makeShelf() {
  const g = group('shelf');
  const wood = 0xc98f5a, dark = 0xa8723f;
  part(g, 'box', dark, [0, 0.05, 0], { s: [0.96, 0.1, 0.4] });
  for (const x of [-0.42, 0.42]) part(g, 'box', wood, [x, 1.0, 0], { s: [0.1, 1.9, 0.36] });
  part(g, 'box', dark, [0, 1.96, 0], { s: [0.98, 0.1, 0.4] });
  for (let i = 0; i < 4; i++) {
    const y = 0.42 + i * 0.44;
    part(g, 'box', wood, [0, y, 0], { s: [0.86, 0.06, 0.34] });
    const cols = [0xff6b6b, 0x6cb8ff, 0xffd166, 0x7dd87d, 0xb39ddb, 0xffa64d];
    for (let j = 0; j < 5; j++) {
      const bh = 0.2 + ((i * 5 + j) % 3) * 0.05;
      part(g, 'box', cols[(i * 5 + j) % cols.length], [-0.32 + j * 0.15, y + 0.04 + bh / 2, 0.02], { s: [0.09, bh, 0.22] });
    }
  }
  return g;
}

export function makeTableLamp() {
  const g = group('tablelamp');
  part(g, 'cyl', 0x8f5f3d, [0, 0.04, 0], { s: [0.24, 0.08, 0.24] });
  part(g, 'cyl', 0xd9a56b, [0, 0.65, 0], { s: [0.045, 1.2, 0.045] });
  part(g, 'cone', 0xffe7a8, [0, 1.36, 0], { s: [0.34, 0.42, 0.34], emissive: 0xffd97a, emissiveIntensity: 0.55 });
  part(g, 'sphere', 0xfff6d6, [0, 1.24, 0], { s: 0.11, emissive: 0xffe9a8, emissiveIntensity: 0.9 });
  return g;
}

export function makePicture() {
  const g = group('picture');
  part(g, 'box', 0xa8723f, [0, 0, 0], { s: [1.1, 0.8, 0.08] });
  part(g, 'box', 0xfff6e0, [0, 0, 0.05], { s: [0.96, 0.66, 0.04] });
  part(g, 'box', 0x8fd8ff, [0, -0.06, 0.075], { s: [0.9, 0.34, 0.02] });
  part(g, 'sphere', 0xffd166, [0.28, 0.14, 0.08], { s: 0.09 });
  part(g, 'cone', 0x7dd87d, [-0.25, 0.02, 0.08], { s: [0.16, 0.24, 0.06] });
  part(g, 'cone', 0x57bb63, [-0.05, -0.02, 0.08], { s: [0.14, 0.2, 0.06] });
  return g;
}

export function makePlant() {
  const g = group('plant');
  part(g, 'cyl', 0xe07a5f, [0, 0.22, 0], { s: [0.3, 0.44, 0.3] });
  part(g, 'cyl', 0xf2a488, [0, 0.46, 0], { s: [0.34, 0.08, 0.34] });
  part(g, 'cyl', 0x8f5f3d, [0, 0.7, 0], { s: [0.05, 0.5, 0.05] });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    part(g, 'sphere', i % 2 ? 0x6fcf6a : 0x57bb63, [Math.cos(a) * 0.24, 1.02 + (i % 3) * 0.12, Math.sin(a) * 0.24], { s: [0.2, 0.3, 0.16] });
  }
  part(g, 'sphere', 0x96dd72, [0, 1.34, 0], { s: [0.2, 0.28, 0.2] });
  return g;
}

export function makeRemote() {
  const g = group('remote');
  part(g, 'box', 0x4a4f5c, [0, 0.03, 0], { s: [0.16, 0.06, 0.42] });
  part(g, 'box', 0xff6b6b, [0, 0.062, -0.12], { s: [0.07, 0.012, 0.07] });
  part(g, 'box', 0xffd166, [0, 0.062, -0.01], { s: [0.07, 0.012, 0.07] });
  part(g, 'box', 0x9dc0ea, [0, 0.062, 0.1], { s: [0.07, 0.012, 0.07] });
  return g;
}

export function makeTelephone() {
  const g = group('telephone');
  part(g, 'box', 0xff7a6b, [0, 0.06, 0], { s: [0.42, 0.12, 0.34] });
  part(g, 'box', 0xfff1e0, [0, 0.13, 0.04], { s: [0.3, 0.03, 0.2] });
  part(g, 'capsule', 0xff5c4d, [0, 0.17, -0.08], { s: [0.07, 0.26, 0.07], r: [0, 0, Math.PI / 2] });
  part(g, 'cyl', 0x4a4f5c, [0.12, 0.13, 0.05], { s: [0.03, 0.03, 0.03] });
  return g;
}

export function makePillow() {
  const g = group('pillow');
  part(g, 'box', 0xfff1d6, [0, 0.1, 0], { s: [0.52, 0.18, 0.34] });
  part(g, 'sphere', 0xfff6e6, [-0.26, 0.1, 0], { s: [0.1, 0.11, 0.17] });
  part(g, 'sphere', 0xfff6e6, [0.26, 0.1, 0], { s: [0.1, 0.11, 0.17] });
  part(g, 'box', 0xffd9e4, [0, 0.19, 0], { s: [0.4, 0.02, 0.24] });
  return g;
}

// ============================================================ 卧室
export function makeBed() {
  const g = group('bed');
  const wood = 0xc98f5a, dark = 0xa8723f;
  part(g, 'box', wood, [0, 0.24, 0], { s: [1.6, 0.28, 2.05] });
  part(g, 'box', 0xfffaf0, [0, 0.46, 0.02], { s: [1.46, 0.2, 1.9] });
  part(g, 'box', 0x9dc0ea, [0, 0.5, 0.3], { s: [1.5, 0.14, 1.3] });
  part(g, 'box', dark, [0, 0.62, -1.02], { s: [1.68, 0.76, 0.12] });
  part(g, 'box', wood, [0, 0.36, -1.0], { s: [1.72, 0.5, 0.16] });
  for (const x of [-0.74, 0.74]) for (const z of [-0.94, 0.94]) part(g, 'box', dark, [x, 0.06, z], { s: [0.12, 0.12, 0.12] });
  return g;
}

export function makeBlanket() {
  const g = group('blanket');
  part(g, 'box', 0xffc6dd, [0, 0.07, 0], { s: [0.9, 0.14, 0.62] });
  part(g, 'box', 0xff9ec4, [0, 0.15, 0], { s: [0.86, 0.04, 0.58] });
  part(g, 'box', 0xfff1f6, [0, 0.17, 0.2], { s: [0.86, 0.02, 0.12] });
  return g;
}

export function makeNightstand() {
  const g = group('nightstand');
  const wood = 0xd9a56b, dark = 0xa8723f;
  part(g, 'box', wood, [0, 0.3, 0], { s: [0.56, 0.52, 0.46] });
  part(g, 'box', dark, [0, 0.58, 0], { s: [0.62, 0.06, 0.52] });
  part(g, 'box', 0xf3e3c8, [0, 0.38, 0.24], { s: [0.44, 0.18, 0.04] });
  part(g, 'sphere', 0xffd166, [0, 0.38, 0.28], { s: 0.045 });
  for (const x of [-0.22, 0.22]) for (const z of [-0.17, 0.17]) part(g, 'box', dark, [x, 0.04, z], { s: [0.08, 0.08, 0.08] });
  return g;
}

export function makeWardrobe() {
  const g = group('wardrobe');
  const wood = 0xd9a56b, dark = 0xa8723f, light = 0xf3e3c8;
  part(g, 'box', wood, [0, 1.05, 0], { s: [1.34, 2.0, 0.6] });
  part(g, 'box', dark, [0, 2.08, 0], { s: [1.42, 0.1, 0.66] });
  for (const x of [-0.33, 0.33]) {
    part(g, 'box', light, [x, 1.1, 0.31], { s: [0.58, 1.72, 0.04] });
    part(g, 'sphere', 0xffd166, [x < 0 ? -0.06 : 0.06, 1.1, 0.35], { s: 0.055 });
  }
  for (const x of [-0.6, 0.6]) for (const z of [-0.24, 0.24]) part(g, 'box', dark, [x, 0.05, z], { s: [0.1, 0.1, 0.1] });
  return g;
}

export function makeMirror() {
  const g = group('mirror');
  part(g, 'box', 0xc98f5a, [0, 0.9, 0], { s: [0.7, 1.7, 0.1] });
  part(g, 'box', 0xcdeeff, [0, 0.95, 0.06], { s: [0.56, 1.46, 0.03], emissive: 0x9fd8ff, emissiveIntensity: 0.35 });
  part(g, 'box', 0xffffff, [-0.16, 1.25, 0.08], { s: [0.08, 0.6, 0.01], r: [0, 0, 0.5] });
  part(g, 'box', 0xa8723f, [0, 0.04, 0], { s: [0.8, 0.08, 0.36] });
  return g;
}

export function makeAlarmClock() {
  const g = group('alarmclock');
  part(g, 'cyl', 0xff7a6b, [0, 0.15, 0], { s: [0.16, 0.08, 0.16], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', 0xfffaf0, [0, 0.15, 0.045], { s: [0.12, 0.02, 0.12], r: [Math.PI / 2, 0, 0] });
  part(g, 'box', 0x3a3335, [0.03, 0.17, 0.06], { s: [0.02, 0.07, 0.01] });
  part(g, 'box', 0x3a3335, [-0.04, 0.14, 0.06], { s: [0.02, 0.05, 0.01], r: [0, 0, 0.9] });
  for (const x of [-0.11, 0.11]) part(g, 'sphere', 0xffd166, [x, 0.3, 0], { s: 0.05 });
  for (const x of [-0.09, 0.09]) part(g, 'cyl', 0x8f5f3d, [x, 0.03, 0], { s: [0.02, 0.06, 0.02] });
  return g;
}

export function makeSlippers() {
  const g = group('slippers');
  for (const x of [-0.14, 0.14]) {
    part(g, 'box', 0x9dc0ea, [x, 0.04, 0], { s: [0.18, 0.08, 0.42] });
    part(g, 'box', 0x6cb8ff, [x, 0.09, -0.08], { s: [0.2, 0.06, 0.16] });
    part(g, 'sphere', 0xfff1d6, [x, 0.08, -0.2], { s: [0.07, 0.07, 0.09] });
  }
  return g;
}

// ============================================================ 厨房
export function makeFridge() {
  const g = group('fridge');
  const body = 0xeef4f7, line = 0xc9d6de;
  part(g, 'box', body, [0, 0.95, 0], { s: [0.9, 1.85, 0.72] });
  part(g, 'box', line, [0, 1.28, 0.365], { s: [0.9, 0.05, 0.02] });
  part(g, 'box', 0xfff6e0, [0, 1.56, 0.365], { s: [0.78, 0.54, 0.03] });
  part(g, 'box', 0xfff6e0, [0, 0.62, 0.365], { s: [0.78, 1.1, 0.03] });
  for (const y of [1.52, 1.08]) part(g, 'box', 0x9fb2bf, [0.3, y, 0.4], { s: [0.06, 0.24, 0.06] });
  part(g, 'box', 0x6cc4ff, [0.22, 1.62, 0.38], { s: [0.1, 0.1, 0.01] });
  part(g, 'box', 0xff6b6b, [-0.22, 1.5, 0.38], { s: [0.1, 0.1, 0.01] });
  return g;
}

export function makeStove() {
  const g = group('stove');
  part(g, 'box', 0xe9eef2, [0, 0.42, 0], { s: [0.92, 0.84, 0.62] });
  part(g, 'box', 0x3a3f4a, [0, 0.86, 0], { s: [0.96, 0.06, 0.66] });
  for (const x of [-0.22, 0.22]) {
    part(g, 'cyl', 0x2b2f38, [x, 0.9, -0.02], { s: [0.15, 0.03, 0.15] });
    part(g, 'cyl', 0xff7a45, [x, 0.915, -0.02], { s: [0.1, 0.02, 0.1], emissive: 0xff5a2a, emissiveIntensity: 0.6 });
  }
  part(g, 'box', 0x4a4f5c, [0, 0.42, 0.32], { s: [0.66, 0.44, 0.04] });
  part(g, 'box', 0x8fd8ff, [0, 0.42, 0.345], { s: [0.5, 0.28, 0.02], emissive: 0x6cc4ff, emissiveIntensity: 0.4 });
  for (const y of [0.72, 0.64]) part(g, 'sphere', 0x3a3f4a, [-0.36, y, 0.33], { s: 0.045 });
  return g;
}

export function makePot() {
  const g = group('pot');
  part(g, 'cyl', 0x8f9aa8, [0, 0.16, 0], { s: [0.26, 0.3, 0.26] });
  part(g, 'cyl', 0x6f7b88, [0, 0.32, 0], { s: [0.28, 0.04, 0.28] });
  part(g, 'sphere', 0x8f9aa8, [0, 0.36, 0], { s: 0.06 });
  for (const x of [-0.3, 0.3]) part(g, 'box', 0x6f7b88, [x, 0.26, 0], { s: [0.1, 0.05, 0.08] });
  return g;
}

export function makePan() {
  const g = group('pan');
  part(g, 'cyl', 0x4a4f5c, [0, 0.06, 0], { s: [0.24, 0.06, 0.24] });
  part(g, 'cyl', 0x6f7b88, [0, 0.095, 0], { s: [0.19, 0.02, 0.19] });
  part(g, 'box', 0x3a3335, [0.34, 0.09, 0], { s: [0.34, 0.04, 0.06], r: [0, 0, 0.12] });
  part(g, 'cyl', 0xfff6d6, [0, 0.12, 0], { s: [0.13, 0.025, 0.13] });
  part(g, 'sphere', 0xffd166, [0, 0.14, 0], { s: 0.05 });
  return g;
}

export function makeKettle() {
  const g = group('kettle');
  part(g, 'sphere', 0xff8a6b, [0, 0.17, 0], { s: [0.19, 0.17, 0.19] });
  part(g, 'cyl', 0xff6f4d, [0, 0.34, 0], { s: [0.1, 0.05, 0.1] });
  part(g, 'sphere', 0xffd166, [0, 0.39, 0], { s: 0.04 });
  part(g, 'cyl', 0xff8a6b, [0.2, 0.22, 0], { s: [0.04, 0.14, 0.04], r: [0, 0, -0.9] });
  part(g, 'torus', 0xff6f4d, [-0.19, 0.22, 0], { s: 0.1, r: [0, 0, 0.2] });
  return g;
}

export function makeMicrowave() {
  const g = group('microwave');
  part(g, 'box', 0xe9eef2, [0, 0.18, 0], { s: [0.62, 0.36, 0.4] });
  part(g, 'box', 0x3a3f4a, [0.05, 0.18, 0.2], { s: [0.38, 0.26, 0.03] });
  part(g, 'box', 0x8fd8ff, [0.05, 0.18, 0.215], { s: [0.3, 0.18, 0.015], emissive: 0x6cc4ff, emissiveIntensity: 0.35 });
  for (const y of [0.24, 0.18, 0.12]) part(g, 'box', 0x9fb2bf, [-0.24, y, 0.205], { s: [0.05, 0.04, 0.02] });
  part(g, 'cyl', 0xffd166, [-0.24, 0.29, 0.205], { s: [0.025, 0.02, 0.025] });
  return g;
}

export function makeCabinet() {
  const g = group('cabinet');
  const body = 0xf3e3c8, top = 0xc98f5a, dark = 0xa8723f;
  part(g, 'box', body, [0, 0.42, 0], { s: [1.6, 0.8, 0.56] });
  part(g, 'box', top, [0, 0.86, 0], { s: [1.68, 0.08, 0.62] });
  for (const x of [-0.56, 0, 0.56]) {
    part(g, 'box', 0xfff6e0, [x, 0.42, 0.29], { s: [0.5, 0.68, 0.04] });
    part(g, 'sphere', 0xffd166, [x + (x < 0 ? 0.16 : -0.16), 0.42, 0.33], { s: 0.045 });
  }
  part(g, 'box', dark, [0, 0.04, 0], { s: [1.5, 0.08, 0.5] });
  return g;
}

export function makeSink() {
  const g = group('sink');
  part(g, 'box', 0xe9eef2, [0, 0.42, 0], { s: [0.9, 0.84, 0.6] });
  part(g, 'box', 0xd5dde3, [0, 0.86, 0], { s: [0.94, 0.06, 0.64] });
  part(g, 'box', 0x9fb2bf, [0, 0.86, 0.02], { s: [0.56, 0.06, 0.4] });
  part(g, 'box', 0x6cc4ff, [0, 0.845, 0.02], { s: [0.46, 0.03, 0.3], emissive: 0x6cc4ff, emissiveIntensity: 0.25 });
  part(g, 'box', 0xfff6e0, [0, 0.42, 0.31], { s: [0.72, 0.6, 0.04] });
  return g;
}

export function makeFaucet() {
  const g = group('faucet');
  part(g, 'cyl', 0xbfc9d2, [0, 0.1, 0], { s: [0.06, 0.2, 0.06] });
  part(g, 'cyl', 0xbfc9d2, [0, 0.3, -0.06], { s: [0.05, 0.2, 0.05], r: [0.6, 0, 0] });
  part(g, 'cyl', 0xbfc9d2, [0, 0.38, 0.06], { s: [0.05, 0.22, 0.05], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', 0xbfc9d2, [0, 0.3, 0.16], { s: [0.045, 0.16, 0.045] });
  for (const x of [-0.14, 0.14]) part(g, 'box', 0x6cc4ff, [x, 0.06, 0], { s: [0.08, 0.04, 0.12] });
  return g;
}

export function makeBowl() {
  const g = group('bowl');
  part(g, 'halfSphere', 0xfff6e0, [0, 0.02, 0], { s: [0.19, 0.16, 0.19], r: [Math.PI, 0, 0] });
  part(g, 'torus', 0xffd166, [0, 0.15, 0], { s: 0.18, r: [Math.PI / 2, 0, 0] });
  return g;
}

export function makePlate() {
  const g = group('plate');
  part(g, 'cyl', 0xffffff, [0, 0.03, 0], { s: [0.28, 0.04, 0.28] });
  part(g, 'cyl', 0xffe6f0, [0, 0.052, 0], { s: [0.2, 0.015, 0.2] });
  return g;
}

export function makeCup() {
  const g = group('cup');
  part(g, 'cyl', 0x8fd8ff, [0, 0.13, 0], { s: [0.12, 0.24, 0.12] });
  part(g, 'cyl', 0x5bb8f0, [0, 0.25, 0], { s: [0.125, 0.03, 0.125] });
  part(g, 'torus', 0x5bb8f0, [0.14, 0.14, 0], { s: 0.07, r: [0, 0, 0] });
  part(g, 'cyl', 0xfff6e0, [0, 0.24, 0], { s: [0.1, 0.02, 0.1] });
  return g;
}

export function makeSpoon() {
  const g = group('spoon');
  part(g, 'box', 0xdfe6ec, [0, 0.02, 0.12], { s: [0.06, 0.025, 0.34] });
  part(g, 'sphere', 0xdfe6ec, [0, 0.03, -0.1], { s: [0.09, 0.035, 0.13] });
  return g;
}

export function makeFork() {
  const g = group('fork');
  part(g, 'box', 0xdfe6ec, [0, 0.02, 0.1], { s: [0.06, 0.025, 0.32] });
  part(g, 'box', 0xdfe6ec, [0, 0.02, -0.13], { s: [0.18, 0.025, 0.14] });
  for (const x of [-0.07, -0.025, 0.025, 0.07]) part(g, 'box', 0xdfe6ec, [x, 0.02, -0.24], { s: [0.03, 0.025, 0.12] });
  return g;
}

export function makeKnife() {
  const g = group('knife');
  part(g, 'box', 0x8f5f3d, [0, 0.02, 0.14], { s: [0.08, 0.04, 0.24] });
  part(g, 'box', 0xdfe6ec, [0, 0.02, -0.12], { s: [0.11, 0.03, 0.36] });
  part(g, 'box', 0xdfe6ec, [0.04, 0.02, -0.3], { s: [0.05, 0.03, 0.12], r: [0, 0.5, 0] });
  return g;
}

export function makeChopsticks() {
  const g = group('chopsticks');
  for (const x of [-0.045, 0.045]) {
    part(g, 'cyl', 0xd9a56b, [x, 0.025, 0], { s: [0.018, 0.44, 0.018], r: [Math.PI / 2, 0, 0] });
    part(g, 'cyl', 0xa8723f, [x, 0.025, 0.2], { s: [0.02, 0.08, 0.02], r: [Math.PI / 2, 0, 0] });
  }
  return g;
}

export function makeTrashCan() {
  const g = group('trashcan');
  part(g, 'cyl', 0x8fd0a8, [0, 0.26, 0], { s: [0.24, 0.5, 0.24] });
  part(g, 'cyl', 0x6fbf92, [0, 0.52, 0], { s: [0.26, 0.05, 0.26] });
  part(g, 'box', 0x6fbf92, [0, 0.58, 0], { s: [0.14, 0.05, 0.06] });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    part(g, 'box', 0x6fbf92, [Math.cos(a) * 0.235, 0.26, Math.sin(a) * 0.235], { s: [0.04, 0.4, 0.04], r: [0, -a, 0] });
  }
  return g;
}

export function makeBasket() {
  const g = group('basket');
  part(g, 'cyl', 0xd9a56b, [0, 0.18, 0], { s: [0.32, 0.36, 0.32] });
  part(g, 'cyl', 0xc98f5a, [0, 0.37, 0], { s: [0.34, 0.05, 0.34] });
  part(g, 'torus', 0xb9814f, [0, 0.42, 0], { s: 0.3, r: [Math.PI / 2, 0, 0] });
  for (const y of [0.1, 0.2, 0.3]) part(g, 'torus', 0xc98f5a, [0, y, 0], { s: [0.32, 0.32, 0.32], r: [Math.PI / 2, 0, 0] });
  return g;
}

// ============================================================ 卫生间
export function makeBathtub() {
  const g = group('bathtub');
  part(g, 'box', 0xffffff, [0, 0.42, 0], { s: [1.7, 0.56, 0.82] });
  part(g, 'box', 0xe6f6ff, [0, 0.66, 0], { s: [1.5, 0.14, 0.62] });
  part(g, 'box', 0x8fd8ff, [0, 0.72, 0], { s: [1.4, 0.04, 0.52], emissive: 0x6cc4ff, emissiveIntensity: 0.25 });
  for (const x of [-0.66, 0.66]) for (const z of [-0.28, 0.28]) part(g, 'sphere', 0xffd166, [x, 0.07, z], { s: 0.09 });
  part(g, 'cyl', 0xbfc9d2, [0.82, 0.78, 0], { s: [0.04, 0.3, 0.04] });
  part(g, 'cyl', 0xbfc9d2, [0.74, 0.92, 0], { s: [0.04, 0.18, 0.04], r: [0, 0, Math.PI / 2] });
  for (let i = 0; i < 3; i++) part(g, 'sphere', 0xffffff, [0.3 + i * 0.14, 0.82 + (i % 2) * 0.1, 0.1 * (i - 1)], { s: 0.07 + i * 0.015 });
  return g;
}

export function makeToilet() {
  const g = group('toilet');
  part(g, 'box', 0xffffff, [0, 0.62, -0.22], { s: [0.5, 0.56, 0.24] });
  part(g, 'box', 0xf2f7fa, [0, 0.92, -0.22], { s: [0.54, 0.06, 0.28] });
  part(g, 'sphere', 0xffd166, [0, 0.96, -0.22], { s: 0.045 });
  part(g, 'cyl', 0xffffff, [0, 0.26, 0.04], { s: [0.24, 0.4, 0.28] });
  part(g, 'cyl', 0xffffff, [0, 0.48, 0.06], { s: [0.28, 0.08, 0.34] });
  part(g, 'cyl', 0xcdeeff, [0, 0.53, 0.06], { s: [0.2, 0.02, 0.26] });
  part(g, 'box', 0xffffff, [0, 0.56, -0.06], { s: [0.5, 0.06, 0.16] });
  return g;
}

export function makeWashbasin() {
  const g = group('washbasin');
  part(g, 'cyl', 0xffffff, [0, 0.36, 0], { s: [0.16, 0.72, 0.16] });
  part(g, 'box', 0xffffff, [0, 0.78, 0], { s: [0.62, 0.14, 0.46] });
  part(g, 'box', 0xcdeeff, [0, 0.86, 0], { s: [0.48, 0.04, 0.32] });
  part(g, 'cyl', 0xbfc9d2, [0, 0.94, -0.16], { s: [0.035, 0.18, 0.035] });
  part(g, 'cyl', 0xbfc9d2, [0, 1.02, -0.1], { s: [0.035, 0.14, 0.035], r: [Math.PI / 2, 0, 0] });
  for (const x of [-0.16, 0.16]) part(g, 'cyl', 0x6cc4ff, [x, 0.88, -0.14], { s: [0.04, 0.04, 0.04] });
  return g;
}

export function makeTowel() {
  const g = group('towel');
  part(g, 'cyl', 0xbfc9d2, [0, 0, 0], { s: [0.03, 0.8, 0.03], r: [0, 0, Math.PI / 2] });
  part(g, 'box', 0xffd9a8, [0, -0.3, 0.04], { s: [0.56, 0.6, 0.08] });
  part(g, 'box', 0xffc078, [0, -0.56, 0.04], { s: [0.58, 0.06, 0.1] });
  part(g, 'box', 0xfff1e0, [0, -0.12, 0.04], { s: [0.58, 0.06, 0.1] });
  return g;
}

export function makeToothbrush() {
  const g = group('toothbrush');
  part(g, 'cyl', 0x6cc4ff, [0, 0.03, 0.08], { s: [0.025, 0.42, 0.025], r: [Math.PI / 2, 0, 0] });
  part(g, 'box', 0x6cc4ff, [0, 0.04, -0.16], { s: [0.06, 0.04, 0.12] });
  for (const x of [-0.02, 0.02]) part(g, 'box', 0xffffff, [x, 0.075, -0.18], { s: [0.03, 0.05, 0.08] });
  return g;
}

export function makeToothpaste() {
  const g = group('toothpaste');
  part(g, 'cyl', 0xffffff, [0, 0.04, 0.02], { s: [0.055, 0.3, 0.055], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', 0x6cc4ff, [0, 0.04, 0.18], { s: [0.06, 0.06, 0.06], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', 0x6cc4ff, [0, 0.04, -0.14], { s: [0.058, 0.06, 0.058], r: [Math.PI / 2, 0, 0] });
  return g;
}

export function makeSoap() {
  const g = group('soap');
  part(g, 'box', 0xffffff, [0, 0.04, 0], { s: [0.3, 0.05, 0.2] });
  part(g, 'box', 0xffb8d0, [0, 0.1, 0], { s: [0.24, 0.09, 0.15] });
  for (const [x, z] of [[0.16, 0.06], [-0.14, -0.06], [0.08, -0.1]]) part(g, 'sphere', 0xcdeeff, [x, 0.16, z], { s: 0.04 });
  return g;
}

export function makeShampoo() {
  const g = group('shampoo');
  part(g, 'cyl', 0x9dc0ea, [0, 0.22, 0], { s: [0.14, 0.44, 0.14] });
  part(g, 'cyl', 0x6cb8ff, [0, 0.34, 0], { s: [0.145, 0.14, 0.145] });
  part(g, 'cyl', 0xffffff, [0, 0.48, 0], { s: [0.07, 0.08, 0.07] });
  part(g, 'box', 0xffffff, [0.07, 0.54, 0], { s: [0.14, 0.04, 0.05] });
  part(g, 'box', 0xfff6e0, [0, 0.24, 0.13], { s: [0.16, 0.16, 0.02] });
  return g;
}

export function makeWashingMachine() {
  const g = group('washingmachine');
  part(g, 'box', 0xeef4f7, [0, 0.48, 0], { s: [0.72, 0.94, 0.7] });
  part(g, 'box', 0xd5dde3, [0, 0.94, 0], { s: [0.76, 0.06, 0.74] });
  part(g, 'cyl', 0x9fb2bf, [0, 0.46, 0.355], { s: [0.26, 0.06, 0.26], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', 0x6cc4ff, [0, 0.46, 0.38], { s: [0.2, 0.03, 0.2], r: [Math.PI / 2, 0, 0], emissive: 0x6cc4ff, emissiveIntensity: 0.3 });
  part(g, 'box', 0x9fb2bf, [0, 0.82, 0.36], { s: [0.56, 0.12, 0.03] });
  part(g, 'cyl', 0xff7a6b, [0.2, 0.82, 0.375], { s: [0.035, 0.03, 0.035] });
  return g;
}

export function makeToiletPaper() {
  const g = group('toiletpaper');
  part(g, 'cyl', 0xffffff, [0, 0, 0], { s: [0.12, 0.24, 0.12], r: [Math.PI / 2, 0, 0] });
  part(g, 'cyl', 0xd9c2a8, [0, 0, 0], { s: [0.04, 0.26, 0.04], r: [Math.PI / 2, 0, 0] });
  part(g, 'box', 0xffffff, [0, -0.16, 0.03], { s: [0.18, 0.2, 0.03] });
  return g;
}

// ============================================================ 玄关 / 书房
export function makeDoormat() {
  const g = group('doormat');
  part(g, 'box', 0xd9a56b, [0, 0.02, 0], { s: [1.1, 0.04, 0.62] });
  for (const z of [-0.2, 0, 0.2]) part(g, 'box', 0xc98f5a, [0, 0.045, z], { s: [0.94, 0.012, 0.08] });
  part(g, 'box', 0xfff1d6, [0, 0.046, 0], { s: [0.3, 0.014, 0.3], r: [0, Math.PI / 4, 0] });
  return g;
}

export function makeShoeCabinet() {
  const g = group('shoecabinet');
  part(g, 'box', 0xf3e3c8, [0, 0.3, 0], { s: [0.9, 0.56, 0.34] });
  part(g, 'box', 0xd9a56b, [0, 0.6, 0], { s: [0.96, 0.06, 0.38] });
  for (const x of [-0.22, 0.22]) {
    part(g, 'box', 0xfff6e0, [x, 0.3, 0.18], { s: [0.38, 0.44, 0.03] });
    part(g, 'sphere', 0xffd166, [x, 0.3, 0.21], { s: 0.04 });
  }
  return g;
}

export function makeCoatRack() {
  const g = group('coatrack');
  part(g, 'cyl', 0x8f5f3d, [0, 0.04, 0], { s: [0.26, 0.08, 0.26] });
  part(g, 'cyl', 0xa8723f, [0, 0.95, 0], { s: [0.05, 1.8, 0.05] });
  part(g, 'sphere', 0xffd166, [0, 1.88, 0], { s: 0.07 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU;
    part(g, 'cyl', 0xa8723f, [Math.cos(a) * 0.14, 1.68, Math.sin(a) * 0.14], { s: [0.03, 0.3, 0.03], r: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9] });
  }
  part(g, 'box', 0x9b8cff, [0.2, 1.2, 0.1], { s: [0.4, 0.8, 0.16] });
  part(g, 'box', 0x7f6fe0, [0.2, 1.56, 0.1], { s: [0.46, 0.12, 0.2] });
  part(g, 'box', 0xff7a6b, [-0.18, 1.36, -0.1], { s: [0.34, 0.5, 0.14] });
  return g;
}

export function makeKey() {
  const g = group('key');
  part(g, 'torus', 0xffd166, [0, 0.05, -0.08], { s: 0.08, r: [Math.PI / 2, 0, 0] });
  part(g, 'box', 0xffd166, [0, 0.05, 0.08], { s: [0.05, 0.03, 0.26] });
  part(g, 'box', 0xffd166, [0.05, 0.05, 0.16], { s: [0.08, 0.03, 0.05] });
  part(g, 'box', 0xffd166, [0.04, 0.05, 0.09], { s: [0.06, 0.03, 0.04] });
  return g;
}

export function makeDoor() {
  const g = group('door');
  part(g, 'box', 0xd9a56b, [0, 1.0, 0], { s: [0.88, 2.0, 0.08] });
  part(g, 'box', 0xc98f5a, [0, 1.5, 0.05], { s: [0.68, 0.6, 0.03] });
  part(g, 'box', 0xc98f5a, [0, 0.66, 0.05], { s: [0.68, 0.62, 0.03] });
  part(g, 'sphere', 0xffd166, [0.32, 1.02, 0.09], { s: 0.06 });
  part(g, 'box', 0xffffff, [0, 2.04, 0], { s: [1.0, 0.08, 0.14] });
  return g;
}

export function makeWindow() {
  const g = group('window');
  part(g, 'box', 0xffffff, [0, 0, 0], { s: [1.2, 1.0, 0.1] });
  part(g, 'box', 0x9fdcff, [0, 0, 0.06], { s: [1.04, 0.84, 0.04], emissive: 0x8fd8ff, emissiveIntensity: 0.45 });
  part(g, 'box', 0xffffff, [0, 0, 0.09], { s: [0.06, 0.84, 0.03] });
  part(g, 'box', 0xffffff, [0, 0, 0.09], { s: [1.04, 0.06, 0.03] });
  part(g, 'box', 0xf3e3c8, [0, -0.54, 0.02], { s: [1.34, 0.1, 0.22] });
  for (const x of [-0.42, 0, 0.42]) part(g, 'sphere', [0xff8fb5, 0xffd166, 0xb39ddb][(x + 0.42) / 0.42 | 0], [x, -0.44, 0.08], { s: 0.07 });
  return g;
}

export function makeDesk() {
  const g = group('desk');
  const wood = 0xd9a56b, dark = 0xa8723f;
  part(g, 'box', wood, [0, 0.72, 0], { s: [1.24, 0.08, 0.62] });
  part(g, 'box', 0xf3e3c8, [0, 0.77, 0], { s: [1.16, 0.03, 0.56] });
  for (const x of [-0.56, 0.56]) for (const z of [-0.25, 0.25]) part(g, 'box', dark, [x, 0.36, z], { s: [0.08, 0.72, 0.08] });
  part(g, 'box', wood, [0.34, 0.52, 0], { s: [0.46, 0.32, 0.5] });
  part(g, 'box', 0xfff6e0, [0.34, 0.52, 0.26], { s: [0.36, 0.2, 0.03] });
  part(g, 'sphere', 0xffd166, [0.34, 0.52, 0.29], { s: 0.04 });
  return g;
}

export function makeComputer() {
  const g = group('computer');
  part(g, 'box', 0x3a3f4a, [0, 0.3, -0.06], { s: [0.74, 0.5, 0.05] });
  part(g, 'box', 0x8fd8ff, [0, 0.32, -0.03], { s: [0.66, 0.4, 0.02], emissive: 0x6cc4ff, emissiveIntensity: 0.7 });
  part(g, 'box', 0x3a3f4a, [0, 0.04, -0.06], { s: [0.24, 0.06, 0.18] });
  part(g, 'box', 0x4a4f5c, [0, 0.02, 0.22], { s: [0.66, 0.035, 0.22] });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) part(g, 'box', 0xdfe6ec, [-0.28 + c * 0.07, 0.042, 0.16 + r * 0.06], { s: [0.05, 0.012, 0.04] });
  part(g, 'sphere', 0x4a4f5c, [0.46, 0.035, 0.22], { s: [0.07, 0.035, 0.1] });
  return g;
}

export function makeGlobe() {
  const g = group('globe');
  part(g, 'cyl', 0x8f5f3d, [0, 0.04, 0], { s: [0.22, 0.08, 0.22] });
  part(g, 'cyl', 0xbfc9d2, [0, 0.36, 0], { s: [0.035, 0.6, 0.035] });
  part(g, 'sphere', 0x6cb8ff, [0, 0.82, 0], { s: 0.3 });
  part(g, 'sphere', 0x7dd87d, [0.12, 0.9, 0.2], { s: [0.14, 0.16, 0.08] });
  part(g, 'sphere', 0x7dd87d, [-0.18, 0.74, 0.16], { s: [0.12, 0.14, 0.08] });
  part(g, 'sphere', 0x7dd87d, [0.06, 0.72, -0.26], { s: [0.12, 0.1, 0.08] });
  part(g, 'torus', 0xffd166, [0, 0.82, 0], { s: 0.34, r: [0.3, 0, 0] });
  return g;
}
