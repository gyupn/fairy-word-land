// 可定制人物构建器：玩家角色与 NPC 共用
import * as THREE from 'three';
import { C, part, group, mat } from './core.js';

export const SKINS = [C.skin1, C.skin2, C.skin3, C.skin4];
export const HAIR_COLORS = [C.hair1, C.hair2, C.hair3, C.hair4, C.hair5, C.hair6];
export const HAIR_STYLES = [
  { id: 'short', name: '短发' },
  { id: 'buns', name: '双丸子' },
  { id: 'curly', name: '卷卷发' },
  { id: 'spiky', name: '小刺猬' },
  { id: 'long', name: '长发' },
  { id: 'bob', name: '波波头' },
];
export const SHIRT_COLORS = [0xff7b7b, 0xffc94d, 0x6fc3ff, 0x9b8cff, 0x6fd88a, 0xff9a52, 0xff8fc0, 0xf7f3ea];
export const PANTS_COLORS = [0x5b7fd6, 0x6b5bd2, 0x3f4a66, 0xd97a5c, 0x53a88a, 0xe8a0c0];
export const HATS = [
  { id: 'none', name: '不戴' },
  { id: 'cap', name: '鸭舌帽' },
  { id: 'crown', name: '小皇冠' },
  { id: 'bow', name: '蝴蝶结' },
  { id: 'flower', name: '花环' },
];
export const HAT_COLORS = [0xff6b6b, 0xffd166, 0x6cb8ff, 0xff9ec4, 0xb39ddb, 0x7dd87d];

export const DEFAULT_AVATAR = {
  skin: SKINS[0],
  hairColor: HAIR_COLORS[0],
  hairStyle: 'short',
  shirt: SHIRT_COLORS[0],
  pants: PANTS_COLORS[0],
  hat: 'cap',
  hatColor: HAT_COLORS[0],
  skirt: false,
};

/**
 * 构建一个低多边形人物
 * 角色面向 +Z，脚底在 y=0，总高约 1.96
 */
export function buildPerson(cfg = {}) {
  const c = { ...DEFAULT_AVATAR, ...cfg };
  const root = group('person');
  const parts = {};

  // ---- 腿（以髋部为轴）
  const makeLeg = (side) => {
    const pivot = group('leg', [side * 0.125, 0.62, 0]);
    part(pivot, 'capsule', c.pants, [0, -0.27, 0], { s: [0.1, 0.2, 0.1] });
    // 鞋子
    part(pivot, 'sphere', 0x4a4a5a, [0, -0.55, 0.05], { s: [0.115, 0.075, 0.16] });
    root.add(pivot);
    return pivot;
  };
  parts.legL = makeLeg(1);
  parts.legR = makeLeg(-1);

  // ---- 身体
  const torso = group('torso', [0, 0, 0]);
  root.add(torso);
  parts.torso = torso;

  if (c.skirt) {
    // 小裙子
    part(torso, 'cone', c.pants, [0, 0.62, 0], { s: [0.46, 0.56, 0.42] });
    part(torso, 'cone', c.shirt, [0, 0.95, 0], { s: [0.32, 0.5, 0.28] });
    part(torso, 'capsule', c.shirt, [0, 0.95, 0], { s: [0.235, 0.14, 0.2] });
    // 裙摆花边
    part(torso, 'torusThin', 0xffffff, [0, 0.37, 0], { s: [0.44, 0.44, 0.44], r: [Math.PI / 2, 0, 0] });
  } else {
    part(torso, 'capsule', c.shirt, [0, 0.9, 0], { s: [0.24, 0.2, 0.2] });
    // 腰带
    part(torso, 'cyl', 0xffffff, [0, 0.64, 0], { s: [0.245, 0.045, 0.205], opacity: 1 });
  }

  // ---- 手臂（以肩部为轴）
  const makeArm = (side) => {
    const pivot = group('arm', [side * 0.275, 1.1, 0]);
    pivot.rotation.z = side * 0.14;
    part(pivot, 'capsule', c.shirt, [0, -0.26, 0], { s: [0.07, 0.22, 0.07] });
    part(pivot, 'sphere', c.skin, [0, -0.57, 0], { s: 0.086 });
    root.add(pivot);
    return pivot;
  };
  parts.armL = makeArm(1);
  parts.armR = makeArm(-1);

  // ---- 脖子
  part(torso, 'cyl', c.skin, [0, 1.24, 0], { s: [0.1, 0.1, 0.1] });

  // ---- 头（以脖子为轴，便于点头/歪头）
  const head = group('head', [0, 1.24, 0]);
  root.add(head);
  parts.head = head;

  part(head, 'sphereHi', c.skin, [0, 0.37, 0], { s: 0.365 });
  // 耳朵
  part(head, 'sphere', c.skin, [0.355, 0.34, 0], { s: [0.07, 0.09, 0.06] });
  part(head, 'sphere', c.skin, [-0.355, 0.34, 0], { s: [0.07, 0.09, 0.06] });
  // 眼睛
  for (const sx of [-1, 1]) {
    part(head, 'sphere', 0x2f2a2c, [sx * 0.13, 0.4, 0.305], { s: [0.052, 0.062, 0.035] });
    part(head, 'sphere', 0xffffff, [sx * 0.112, 0.425, 0.333], { s: 0.018 });
    // 腮红
    part(head, 'sphere', 0xffb0bf, [sx * 0.215, 0.285, 0.268], { s: [0.078, 0.05, 0.028] });
  }
  // 微笑的嘴
  part(head, 'smile', 0xc75a5a, [0, 0.295, 0.335], { s: 0.075, r: [0, 0, Math.PI] });
  // 鼻子
  part(head, 'sphere', 0xf0b996, [0, 0.335, 0.36], { s: 0.032 });

  // ---- 发型
  const hc = c.hairColor;
  const addCap = () => part(head, 'halfSphere', hc, [0, 0.42, -0.01], { s: [0.385, 0.37, 0.39] });
  switch (c.hairStyle) {
    case 'buns': {
      addCap();
      // 刘海
      part(head, 'sphere', hc, [0.16, 0.62, 0.26], { s: [0.15, 0.1, 0.1] });
      part(head, 'sphere', hc, [-0.16, 0.62, 0.26], { s: [0.15, 0.1, 0.1] });
      for (const sx of [-1, 1]) {
        part(head, 'sphere', hc, [sx * 0.37, 0.66, -0.02], { s: 0.155 });
        part(head, 'torus', 0xff7b9c, [sx * 0.33, 0.62, -0.02], { s: 0.07, r: [0, 0, Math.PI / 2] });
      }
      break;
    }
    case 'curly': {
      addCap();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        part(head, 'sphere', hc, [Math.cos(a) * 0.3, 0.56 + Math.sin(a * 2) * 0.05, Math.sin(a) * 0.28 - 0.02], { s: 0.15 });
      }
      part(head, 'sphere', hc, [0, 0.72, 0.02], { s: 0.17 });
      break;
    }
    case 'spiky': {
      addCap();
      const spikes = [
        [0, 0.76, 0.02, 0],
        [0.18, 0.72, 0.06, 0.45],
        [-0.18, 0.72, 0.06, -0.45],
        [0.1, 0.7, -0.2, 0.3],
        [-0.1, 0.7, -0.2, -0.3],
      ];
      for (const [x, y, z, rz] of spikes) {
        part(head, 'cone', hc, [x, y, z], { s: [0.11, 0.24, 0.11], r: [0, 0, -rz] });
      }
      part(head, 'sphere', hc, [0.15, 0.61, 0.27], { s: [0.14, 0.09, 0.09] });
      part(head, 'sphere', hc, [-0.15, 0.61, 0.27], { s: [0.14, 0.09, 0.09] });
      break;
    }
    case 'long': {
      addCap();
      // 后部长发
      part(head, 'sphere', hc, [0, 0.1, -0.2], { s: [0.34, 0.42, 0.18] });
      for (const sx of [-1, 1]) {
        part(head, 'capsule', hc, [sx * 0.3, 0.2, 0.02], { s: [0.09, 0.3, 0.1] });
      }
      part(head, 'sphere', hc, [0.17, 0.63, 0.25], { s: [0.17, 0.1, 0.1] });
      part(head, 'sphere', hc, [-0.17, 0.63, 0.25], { s: [0.17, 0.1, 0.1] });
      part(head, 'sphere', hc, [0, 0.67, 0.27], { s: [0.13, 0.09, 0.09] });
      break;
    }
    case 'bob': {
      addCap();
      for (const sx of [-1, 1]) {
        part(head, 'sphere', hc, [sx * 0.31, 0.36, 0.0], { s: [0.13, 0.25, 0.22] });
      }
      part(head, 'sphere', hc, [0, 0.34, -0.24], { s: [0.32, 0.26, 0.14] });
      part(head, 'sphere', hc, [0.16, 0.63, 0.26], { s: [0.16, 0.1, 0.1] });
      part(head, 'sphere', hc, [-0.16, 0.63, 0.26], { s: [0.16, 0.1, 0.1] });
      break;
    }
    case 'short':
    default: {
      addCap();
      part(head, 'sphere', hc, [0.16, 0.63, 0.26], { s: [0.16, 0.1, 0.1] });
      part(head, 'sphere', hc, [-0.16, 0.63, 0.26], { s: [0.16, 0.1, 0.1] });
      part(head, 'sphere', hc, [0, 0.68, 0.27], { s: [0.14, 0.09, 0.09] });
      break;
    }
  }

  // ---- 眼镜
  if (c.glasses) {
    for (const sx of [-1, 1]) {
      part(head, 'torus', 0x4a4a5a, [sx * 0.13, 0.4, 0.35], { s: 0.095, r: [0, 0, 0] });
    }
    part(head, 'box', 0x4a4a5a, [0, 0.41, 0.35], { s: [0.08, 0.022, 0.022] });
  }

  // ---- 帽子
  const hatColor = c.hatColor ?? 0xff6b6b;
  switch (c.hat) {
    case 'cap': {
      part(head, 'halfSphere', hatColor, [0, 0.56, -0.01], { s: [0.4, 0.3, 0.41] });
      part(head, 'sphere', hatColor, [0, 0.58, 0.38], { s: [0.27, 0.035, 0.22] });
      part(head, 'sphere', 0xffffff, [0, 0.855, -0.01], { s: 0.055 });
      break;
    }
    case 'crown': {
      part(head, 'torus', 0xffd166, [0, 0.76, 0], { s: 0.24, r: [Math.PI / 2, 0, 0] });
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        part(head, 'cone', 0xffd166, [Math.cos(a) * 0.23, 0.86, Math.sin(a) * 0.23], { s: [0.075, 0.16, 0.075] });
        part(head, 'sphere', i % 2 ? 0xff6b6b : 0x6cb8ff, [Math.cos(a) * 0.23, 0.94, Math.sin(a) * 0.23], { s: 0.04 });
      }
      break;
    }
    case 'bow': {
      const s = 1;
      for (const sx of [-1, 1]) {
        part(head, 'sphere', hatColor, [sx * 0.115, 0.74, 0.12], { s: [0.125 * s, 0.085, 0.05], r: [0, 0, sx * 0.35] });
      }
      part(head, 'sphere', hatColor, [0, 0.73, 0.14], { s: 0.06 });
      break;
    }
    case 'flower': {
      const cols = [0xff9ec4, 0xffd166, 0xffffff, 0xb39ddb];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const col = cols[i % cols.length];
        part(head, 'sphere', col, [Math.cos(a) * 0.335, 0.64 + Math.sin(a * 3) * 0.015, Math.sin(a) * 0.335 - 0.01], { s: 0.07 });
        part(head, 'sphere', 0xffe07a, [Math.cos(a) * 0.36, 0.645, Math.sin(a) * 0.36 - 0.01], { s: 0.03 });
      }
      break;
    }
    default:
      break;
  }

  // ---- 围裙（NPC 用）
  if (c.apron) {
    part(torso, 'box', c.apron, [0, 0.88, 0.205], { s: [0.36, 0.46, 0.03] });
  }

  return { group: root, parts, config: c };
}
