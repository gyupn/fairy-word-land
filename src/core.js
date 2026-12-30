// 基础工具：共享几何体、材质缓存、低多边形建模辅助
import * as THREE from 'three';

export const TAU = Math.PI * 2;

/** 固定种子随机数（保证每次进入世界布局一致） */
export function makeRng(seed = 20261225) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
/** 帧率无关的平滑趋近 */
export const damp = (cur, target, lambda, dt) => lerp(cur, target, 1 - Math.exp(-lambda * dt));
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

// ---------------------------------------------------------------- 调色板
export const C = {
  // 自然
  trunk: 0xb07a4f,
  trunkDark: 0x8d5c3a,
  wood: 0xd09a63,
  woodDark: 0xa8723f,
  leaf1: 0x74cf6a,
  leaf2: 0x57bb63,
  leaf3: 0x96dd72,
  leafDark: 0x45a55c,
  leafLight: 0xb4e886,
  pink: 0xffa6c8,
  pinkLight: 0xffc6dd,
  pinkDeep: 0xf27ba6,
  grass: 0x8fd66b,
  grassDark: 0x74c55c,
  water: 0x5fcdf0,
  waterLight: 0xa5e6fb,
  sand: 0xf6e0b3,
  path: 0xf3d9a8,
  stone: 0xb9c2cc,
  stoneDark: 0x98a3b0,
  // 基础色
  white: 0xfffaf2,
  cream: 0xfff1d6,
  black: 0x3a3335,
  // 鲜艳色
  red: 0xff6b6b,
  redDark: 0xe85555,
  orange: 0xffa64d,
  yellow: 0xffd166,
  yellowDark: 0xf5b93c,
  green: 0x7dd87d,
  greenDark: 0x4caf6e,
  blue: 0x6cb8ff,
  blueDark: 0x4a90e2,
  sky: 0x8fd8ff,
  purple: 0xb39ddb,
  purpleDark: 0x9077c9,
  pinkColor: 0xff9ec4,
  brown: 0xa9714b,
  brownLight: 0xc98f63,
  gray: 0xb8c0c8,
  grayDark: 0x7c8794,
  // 灯光/发光
  glow: 0xfff0b3,
  // 角色默认
  skin1: 0xffdcc2,
  skin2: 0xf6c39c,
  skin3: 0xd99a6e,
  skin4: 0xa86b45,
  hair1: 0x4a3426,
  hair2: 0x2b2523,
  hair3: 0xe8b24a,
  hair4: 0xd9623a,
  hair5: 0xf2a3c6,
  hair6: 0x7a5cc4,
};

// ---------------------------------------------------------------- 几何体缓存
const UNIT_FACTORY = {
  sphere: () => new THREE.SphereGeometry(1, 14, 10),
  sphereHi: () => new THREE.SphereGeometry(1, 18, 13),
  sphereLow: () => new THREE.SphereGeometry(1, 9, 6),
  ico: () => new THREE.IcosahedronGeometry(1, 1),
  ico2: () => new THREE.IcosahedronGeometry(1, 2),
  cyl: () => new THREE.CylinderGeometry(1, 1, 1, 12),
  cylLow: () => new THREE.CylinderGeometry(1, 1, 1, 7),
  cone: () => new THREE.ConeGeometry(1, 1, 12),
  coneLow: () => new THREE.ConeGeometry(1, 1, 7),
  cone4: () => new THREE.ConeGeometry(1, 1, 4),
  cone6: () => new THREE.ConeGeometry(1, 1, 6),
  box: () => new THREE.BoxGeometry(1, 1, 1),
  torus: () => new THREE.TorusGeometry(1, 0.3, 8, 18),
  torusThin: () => new THREE.TorusGeometry(1, 0.14, 6, 20),
  smile: () => new THREE.TorusGeometry(1, 0.22, 6, 12, Math.PI),
  capsule: () => new THREE.CapsuleGeometry(1, 1, 4, 10),
  halfSphere: () => new THREE.SphereGeometry(1, 12, 7, 0, TAU, 0, Math.PI / 2),
  octa: () => new THREE.OctahedronGeometry(1, 0),
  tetra: () => new THREE.TetrahedronGeometry(1, 0),
  dodec: () => new THREE.DodecahedronGeometry(1, 0),
  tri: () => new THREE.CylinderGeometry(1, 1, 1, 3),
  triPrism: () => new THREE.CylinderGeometry(1, 1, 1, 3, 1, false, 0, Math.PI * 2),
  halfCyl: () => new THREE.CylinderGeometry(1, 1, 1, 14, 1, false, 0, Math.PI),
  ring: () => new THREE.RingGeometry(0.82, 1, 40),
  disc: () => new THREE.CircleGeometry(1, 36),
};

const geoCache = new Map();
export function geo(key, factory) {
  let g = geoCache.get(key);
  if (!g) {
    g = factory ? factory() : UNIT_FACTORY[key]();
    geoCache.set(key, g);
  }
  return g;
}

// ---------------------------------------------------------------- 材质缓存
const matCache = new Map();
/**
 * 创建/复用 Lambert 材质
 * @param {number|string} color
 * @param {{emissive?:number, emissiveIntensity?:number, opacity?:number, side?:number, fog?:boolean}} opts
 */
export function mat(color, opts = {}) {
  const key = `${color}|${opts.emissive ?? ''}|${opts.emissiveIntensity ?? 1}|${opts.opacity ?? 1}|${opts.side ?? 0}|${opts.fog === false ? 0 : 1}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshLambertMaterial({ color });
    if (opts.opacity !== undefined && opts.opacity < 1) {
      m.transparent = true;
      m.opacity = opts.opacity;
      m.depthWrite = false;
    }
    if (opts.emissive !== undefined) {
      m.emissive = new THREE.Color(opts.emissive);
      m.emissiveIntensity = opts.emissiveIntensity ?? 1;
    }
    if (opts.side !== undefined) m.side = opts.side;
    if (opts.fog === false) m.fog = false;
    matCache.set(key, m);
  }
  return m;
}

/** 新建独立材质（需要单独控制透明度/颜色的动画元素用） */
export function uniqueMat(color, opts = {}) {
  const m = new THREE.MeshLambertMaterial({ color });
  if (opts.opacity !== undefined && opts.opacity < 1) {
    m.transparent = true;
    m.opacity = opts.opacity;
    m.depthWrite = false;
  }
  if (opts.emissive !== undefined) {
    m.emissive = new THREE.Color(opts.emissive);
    m.emissiveIntensity = opts.emissiveIntensity ?? 1;
  }
  if (opts.side !== undefined) m.side = opts.side;
  if (opts.fog === false) m.fog = false;
  return m;
}

/**
 * 向父节点添加一个部件
 * @param {THREE.Object3D} parent
 * @param {string|THREE.BufferGeometry} kind UNIT_FACTORY 名称或自定义几何体
 * @param {number|string|THREE.Material} color 颜色，或直接传材质
 * @param {[number,number,number]} pos
 * @param {{s?:number|[number,number,number], r?:[number,number,number], material?:THREE.Material, emissive?:number, opacity?:number, name?:string}} opts
 */
/** 小尺寸部件自动降级为低模，节省移动端顶点开销 */
function pickKind(kind, s) {
  if (kind !== 'sphere' && kind !== 'cyl' && kind !== 'cone') return kind;
  const sx = s === undefined ? 1 : (typeof s === 'number' ? s : Math.abs(s[0]));
  const sy = s === undefined ? 1 : (typeof s === 'number' ? s : Math.abs(s[1]));
  const sz = s === undefined ? 1 : (typeof s === 'number' ? s : Math.abs(s[2]));
  if (kind === 'sphere' && Math.max(sx, sy, sz) < 0.2) return 'sphereLow';
  if (kind === 'cyl' && Math.min(sx, sz) < 0.1) return 'cylLow';
  if (kind === 'cone' && Math.min(sx, sz) < 0.1) return 'coneLow';
  return kind;
}

export function part(parent, kind, color, pos = [0, 0, 0], opts = {}) {
  const g = typeof kind === 'string' ? geo(pickKind(kind, opts.s)) : kind;
  const material = color && color.isMaterial ? color : mat(color, opts);
  const m = new THREE.Mesh(g, material);
  m.position.set(pos[0], pos[1], pos[2]);
  if (opts.s !== undefined) {
    if (typeof opts.s === 'number') m.scale.setScalar(opts.s);
    else m.scale.set(opts.s[0], opts.s[1], opts.s[2]);
  }
  if (opts.r) m.rotation.set(opts.r[0], opts.r[1], opts.r[2]);
  if (opts.name) m.name = opts.name;
  parent.add(m);
  return m;
}

/** 创建一个命名分组 */
export function group(name = '', pos = [0, 0, 0]) {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(pos[0], pos[1], pos[2]);
  return g;
}

// ---------------------------------------------------------------- 共享纹理
let glowTex = null;
export function getGlowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,244,200,1)');
  g.addColorStop(0.35, 'rgba(255,226,140,0.55)');
  g.addColorStop(1, 'rgba(255,220,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  return glowTex;
}

let shadowTex = null;
export function getShadowTexture() {
  if (shadowTex) return shadowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(30,50,30,0.55)');
  g.addColorStop(0.6, 'rgba(30,50,30,0.28)');
  g.addColorStop(1, 'rgba(30,50,30,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  shadowTex = new THREE.CanvasTexture(c);
  return shadowTex;
}

/** 地面柔和投影圆片（比实时阴影更省性能，适合移动端） */
export function addBlobShadow(parent, radius = 0.6, y = 0.03, opacity = 0.55) {
  const m = new THREE.Mesh(
    geo('disc'),
    new THREE.MeshBasicMaterial({
      map: getShadowTexture(),
      transparent: true,
      opacity,
      depthWrite: false,
      color: 0x1e321e,
    })
  );
  m.rotation.x = -Math.PI / 2;
  m.scale.set(radius, radius, radius);
  m.position.y = y;
  m.renderOrder = 1;
  parent.add(m);
  return m;
}

/** 发光光晕 sprite */
export function addGlow(parent, color = 0xffe9a8, size = 2, pos = [0, 0, 0], opacity = 0.9) {
  const m = new THREE.SpriteMaterial({
    map: getGlowTexture(),
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const s = new THREE.Sprite(m);
  s.scale.set(size, size, 1);
  s.position.set(pos[0], pos[1], pos[2]);
  parent.add(s);
  return s;
}

// ---------------------------------------------------------------- 人物对话气泡（Sprite）
let bubbleTex = null;
export function getBubbleTexture() {
  if (bubbleTex) return bubbleTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const rr = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };
  // 小尾巴
  ctx.beginPath();
  ctx.moveTo(50, 80);
  ctx.lineTo(64, 110);
  ctx.lineTo(80, 80);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = 'rgba(74,63,122,0.32)';
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // 气泡主体
  rr(13, 12, 102, 72, 32);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = 'rgba(74,63,122,0.32)';
  ctx.stroke();
  // 遮住接缝
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(53, 78, 24, 9);
  // 三个点
  ctx.fillStyle = '#6b5fc4';
  for (const x of [42, 64, 86]) {
    ctx.beginPath();
    ctx.arc(x, 48, 8.5, 0, TAU);
    ctx.fill();
  }
  bubbleTex = new THREE.CanvasTexture(c);
  bubbleTex.colorSpace = THREE.SRGBColorSpace;
  return bubbleTex;
}

let bubbleMat = null;
/** 在人物头顶添加"可聊天"气泡提示 */
export function addChatBubble(parent, y = 2.6, scale = 0.6) {
  if (!bubbleMat) {
    bubbleMat = new THREE.SpriteMaterial({ map: getBubbleTexture(), transparent: true, depthWrite: false, opacity: 0.96, fog: false });
  }
  const s = new THREE.Sprite(bubbleMat);
  s.scale.set(scale, scale, 1);
  s.position.set(0, y, 0);
  s.renderOrder = 3;
  s.raycast = () => {}; // 气泡不拦截点击，避免挡住人物或身后的物品
  parent.add(s);
  return s;
}

// ---------------------------------------------------------------- 静态网格合并（大幅减少 draw call）
let mergedMat = null;
export function getMergedMaterial() {
  if (!mergedMat) mergedMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  return mergedMat;
}

/**
 * 把 root 下所有静态、不透明、无发光的 Lambert 网格合并成一个顶点色网格。
 * 标记了 userData.noMerge 的节点及其子树会被保留（用于需要单独动画的部件）。
 * @returns {THREE.Mesh|null} 合并后的网格
 */
export function mergeStatic(root) {
  root.updateMatrixWorld(true);
  const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const list = [];
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return;
    const m = o.material;
    if (!m || !m.isMeshLambertMaterial || m.transparent || m.vertexColors || m.map) return;
    if (m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0.02) return;
    let p = o.parent;
    while (p && p !== root) {
      if (p.userData && p.userData.noMerge) return;
      p = p.parent;
    }
    list.push(o);
  });
  if (list.length === 0) return null;

  let vTotal = 0;
  let iTotal = 0;
  const items = [];
  const rel = new THREE.Matrix4();
  for (const mesh of list) {
    const src = mesh.geometry;
    if (!src.attributes.position) continue;
    rel.multiplyMatrices(rootInv, mesh.matrixWorld);
    const g = src.clone();
    g.applyMatrix4(rel);
    const pos = g.attributes.position;
    const nor = g.attributes.normal;
    const idx = g.index;
    items.push({ g, pos, nor, idx, color: mesh.material.color });
    vTotal += pos.count;
    iTotal += idx ? idx.count : pos.count;
  }
  if (!items.length) return null;

  const positions = new Float32Array(vTotal * 3);
  const normals = new Float32Array(vTotal * 3);
  const colors = new Float32Array(vTotal * 3);
  const indices = vTotal > 65535 ? new Uint32Array(iTotal) : new Uint16Array(iTotal);
  let vOff = 0;
  let iOff = 0;
  for (const it of items) {
    const { pos, nor, idx, color, g } = it;
    positions.set(pos.array.subarray(0, pos.count * 3), vOff * 3);
    if (nor) normals.set(nor.array.subarray(0, nor.count * 3), vOff * 3);
    else for (let i = 0; i < pos.count; i++) normals[(vOff + i) * 3 + 1] = 1;
    const r = color.r;
    const gg = color.g;
    const b = color.b;
    for (let i = 0; i < pos.count; i++) {
      const k = (vOff + i) * 3;
      colors[k] = r;
      colors[k + 1] = gg;
      colors[k + 2] = b;
    }
    if (idx) {
      for (let i = 0; i < idx.count; i++) indices[iOff + i] = idx.array[i] + vOff;
      iOff += idx.count;
    } else {
      for (let i = 0; i < pos.count; i++) indices[iOff + i] = vOff + i;
      iOff += pos.count;
    }
    vOff += pos.count;
    g.dispose();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();
  const merged = new THREE.Mesh(geometry, getMergedMaterial());
  merged.name = 'merged';
  for (const mesh of list) {
    if (mesh.parent) mesh.parent.remove(mesh);
  }
  root.add(merged);
  return merged;
}

/** 由布局物品生成实际碰撞圆：支持 colliders 多圆（按 ry 旋转），否则退回单圆 collide */
export function itemColliders(d) {
  if (Array.isArray(d.colliders) && d.colliders.length) {
    const cs = Math.cos(d.ry || 0);
    const sn = Math.sin(d.ry || 0);
    return d.colliders.map(([dx, dz, r]) => ({ x: d.x + dx * cs + dz * sn, z: d.z - dx * sn + dz * cs, r }));
  }
  return d.collide > 0 ? [{ x: d.x, z: d.z, r: d.collide }] : [];
}
