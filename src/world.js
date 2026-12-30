// 构建童话世界：天空、地面、装饰、物品实例化与环境动画
import * as THREE from 'three';
import { TAU, makeRng, geo, mat, part, group, getShadowTexture, addChatBubble, mergeStatic, itemColliders } from './core.js';
import { ITEMS, makePicnicBlanket } from './layout.js';
import {
  makeTree, makeTreeLow, makeCloud, makeSun, makeRainbow, makeHills, makePlane, makeGrassTuft, makeBush, makeRock,
} from './props.js';
import { buildPerson } from './person.js';
import { OUTDOOR_ZONES, zoneContains } from './zones.js';

// 可活动半径（世界边界）
export const WORLD_RADIUS = 54;

function makeGroundTexture() {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#8ed269';
  ctx.fillRect(0, 0, size, size);
  const rng = makeRng(77);
  // 大块柔和的深浅变化
  for (let i = 0; i < 130; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 36 + rng() * 80;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const light = rng() > 0.5;
    g.addColorStop(0, light ? 'rgba(170,228,120,0.3)' : 'rgba(104,190,92,0.26)');
    g.addColorStop(1, 'rgba(140,210,105,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  // 细小草点
  for (let i = 0; i < 7600; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 0.9 + rng() * 2.8;
    const cols = ['rgba(180,235,130,0.5)', 'rgba(110,195,95,0.45)', 'rgba(200,240,140,0.4)', 'rgba(96,180,90,0.35)'];
    ctx.fillStyle = cols[(rng() * cols.length) | 0];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeSkyDome() {
  const uniforms = {
    top: { value: new THREE.Color(0x6cc4ff) },
    mid: { value: new THREE.Color(0xb9e7ff) },
    bottom: { value: new THREE.Color(0xffeef4) },
  };
  const m = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; varying vec3 vPos;
      void main(){ float h = normalize(vPos).y; vec3 c = h > 0.0 ? mix(mid, top, pow(h, 0.75)) : mix(mid, bottom, pow(-h, 0.6)); gl_FragColor = vec4(c, 1.0); }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(240, 24, 16), m);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return mesh;
}

// 主要小路（也用于装饰草簇避让、小地图绘制）
export const PATHS = [
  [0, 9.6, 0, 5.2, 2.2],
  [5.8, -0.6, 14.8, -2.2, 2.0],
  [-5.8, 0.2, -8.6, 2.2, 2.0],
  [0.6, 5.4, 3.2, 11.4, 2.0],
  [3.2, 11.4, 9.0, 11.6, 1.8],
  [14.8, -2.2, 15.2, 4.6, 1.8],
  // 野餐区 → 游乐场
  [10.5, 16.5, 16.5, 18.5, 1.8],
  [16.5, 18.5, 21.5, 24.5, 1.8],
  // 池塘 → 小镇
  [-11.0, 8.0, -21.0, 16.5, 2.0],
  // 森林 → 露营区
  [-15.0, -15.5, -23.0, -22.5, 2.0],
  // 农场 → 运动场
  [23.8, -10.5, 27.5, -18.2, 1.8],
  // ============================================================ 扩展新增：四放射 + 两连接 + 外环八段
  // 广场 → 童话城堡（北）
  [0, -6.6, 0, -32.4, 2.4],
  // 农场 → 果园花园（东）
  [26.6, -0.6, 33.4, 0, 2.4],
  // 池塘 → 阳光沙滩（西）
  [-23.2, 3.2, -33.2, 0, 2.4],
  // 野餐 → 动物乐园（南）
  [4.6, 18.2, 2.4, 22.5, 2.0],
  [2.4, 22.5, 2.4, 32.4, 2.4],
  // 野餐 → 玩具乐园
  [9.0, 18.0, 11.0, 23.8, 1.8],
  // 外环连接路：城堡 ↔ 果园
  [10.4, -43, 33.2, -33.2, 2.0],
  [33.2, -33.2, 43, -10.4, 2.0],
  // 果园 ↔ 动物乐园
  [43, 10.4, 36.4, 36.4, 2.0],
  [36.4, 36.4, 10.4, 43, 2.0],
  // 动物乐园 ↔ 沙滩
  [-10.4, 43, -33.2, 33.2, 2.0],
  [-33.2, 33.2, -43, 10.4, 2.0],
  // 沙滩 ↔ 城堡
  [-43, -10.4, -33.2, -33.2, 2.0],
  [-33.2, -33.2, -10.4, -43, 2.0],
];

// 不需要撒草/小花的硬质铺装区域（来自 zones.js：现有 9 个场地 + 新增 5 个场地）
const CLEAR = OUTDOOR_ZONES.filter((z) => z.clear);

function inClear(x, z) {
  // 池塘（含沙岸）
  if (((x + 15) / 7.6) ** 2 + ((z - 4.6) / 5.4) ** 2 < 1) return true;
  for (const c of CLEAR) {
    if (zoneContains(c, x, z)) return true;
  }
  return false;
}

function nearPath(x, z) {
  for (const [x1, z1, x2, z2, w] of PATHS) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len2 = dx * dx + dz * dz;
    let t = ((x - x1) * dx + (z - z1) * dz) / len2;
    t = Math.max(0, Math.min(1, t));
    if (Math.hypot(x - (x1 + dx * t), z - (z1 + dz * t)) < w / 2 + 0.35) return true;
  }
  return false;
}

export function buildWorld(scene) {
  const rng = makeRng(20261225);
  const items = [];
  const colliders = [];
  const tickers = [];
  const holderRoot = group('items');

  scene.fog = new THREE.Fog(0xcdeaff, 84, 232);

  // ---------------------------------------------------------- 灯光
  const hemi = new THREE.HemisphereLight(0xfff7e8, 0x8fc98a, 1.35);
  scene.add(hemi);
  const sunLight = new THREE.DirectionalLight(0xfff2d8, 1.9);
  sunLight.position.set(18, 30, 14);
  scene.add(sunLight);
  const rim = new THREE.DirectionalLight(0xbfe0ff, 0.55);
  rim.position.set(-20, 12, -18);
  scene.add(rim);

  // ---------------------------------------------------------- 天空
  scene.add(makeSkyDome());

  const sun = makeSun();
  sun.position.set(50, 54, -112);
  sun.scale.setScalar(2.1);
  sun.traverse((o) => { if (o.material) o.material.fog = false; });
  scene.add(sun);

  // 彩虹（北侧森林上空）
  const rainbow = makeRainbow(30);
  rainbow.position.set(-22, 7, -98);
  rainbow.rotation.y = 0.12;
  scene.add(rainbow);

  // 远山
  const hills = makeHills();
  mergeStatic(hills);
  scene.add(hills);

  // 云朵
  const clouds = [];
  for (let i = 0; i < 12; i++) {
    const c = makeCloud();
    c.position.set(-95 + rng() * 190, 24 + rng() * 12, -112 + rng() * 78);
    const s = 1.5 + rng() * 1.5;
    c.scale.setScalar(s);
    c.userData.speed = 0.5 + rng() * 0.6;
    mergeStatic(c);
    c.traverse((o) => { if (o.material) o.material.fog = false; });
    scene.add(c);
    clouds.push(c);
  }

  // 飞机
  const plane = makePlane();
  plane.scale.setScalar(1.9);
  scene.add(plane);
  tickers.push((t, dt) => plane.userData.anim(t, dt));

  // ---------------------------------------------------------- 地面
  const ground = new THREE.Mesh(
    geo('groundDisc', () => new THREE.CircleGeometry(84, 96)),
    new THREE.MeshLambertMaterial({ map: makeGroundTexture() })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // 中央广场
  const plaza = new THREE.Mesh(geo('plazaDisc', () => new THREE.CircleGeometry(6.4, 48)), mat(0xf7e6c4));
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(0, 0.02, -0.6);
  scene.add(plaza);
  const plazaRing = new THREE.Mesh(geo('plazaRing', () => new THREE.RingGeometry(5.5, 6.4, 48)), mat(0xecd3a6));
  plazaRing.rotation.x = -Math.PI / 2;
  plazaRing.position.set(0, 0.03, -0.6);
  scene.add(plazaRing);
  const plazaInner = new THREE.Mesh(geo('plazaInner', () => new THREE.RingGeometry(2.6, 3.1, 40)), mat(0xf2d9b0));
  plazaInner.rotation.x = -Math.PI / 2;
  plazaInner.position.set(0, 0.035, -0.6);
  scene.add(plazaInner);

  // 小镇广场（西南）
  const townPlaza = new THREE.Mesh(geo('disc'), mat(0xf4e4c9));
  townPlaza.rotation.x = -Math.PI / 2;
  townPlaza.scale.set(8.4, 8.4, 1);
  townPlaza.position.set(-26, 0.02, 21);
  scene.add(townPlaza);
  const townRing = new THREE.Mesh(geo('plazaRing'), mat(0xe8d2ac));
  townRing.rotation.x = -Math.PI / 2;
  townRing.scale.set(8.4 / 6.4, 8.4 / 6.4, 1);
  townRing.position.set(-26, 0.03, 21);
  scene.add(townRing);

  // 游乐场沙地（东南）
  const sandPit = new THREE.Mesh(geo('disc'), mat(0xf7e3b8));
  sandPit.rotation.x = -Math.PI / 2;
  sandPit.scale.set(9.0, 7.0, 1);
  sandPit.position.set(27, 0.02, 27);
  scene.add(sandPit);
  const sandEdge = new THREE.Mesh(geo('plazaRing'), mat(0xecd39f));
  sandEdge.rotation.x = -Math.PI / 2;
  sandEdge.scale.set(9.0 / 6.4, 7.0 / 6.4, 1);
  sandEdge.position.set(27, 0.03, 27);
  scene.add(sandEdge);

  // 运动场（东北）
  const field = new THREE.Mesh(geo('disc'), mat(0x7fd08a));
  field.rotation.x = -Math.PI / 2;
  field.scale.set(9.6, 7.2, 1);
  field.position.set(29, 0.02, -23);
  scene.add(field);
  const fieldLineGeo = geo('fieldLine', () => new THREE.RingGeometry(0.93, 1, 60));
  const fieldLine = new THREE.Mesh(fieldLineGeo, mat(0xffffff));
  fieldLine.rotation.x = -Math.PI / 2;
  fieldLine.scale.set(9.1, 6.7, 1);
  fieldLine.position.set(29, 0.032, -23);
  scene.add(fieldLine);
  const fieldMid = new THREE.Mesh(geo('box'), mat(0xffffff));
  fieldMid.scale.set(0.12, 0.02, 13.4);
  fieldMid.position.set(29, 0.032, -23);
  scene.add(fieldMid);
  const fieldCenter = new THREE.Mesh(fieldLineGeo, mat(0xffffff));
  fieldCenter.rotation.x = -Math.PI / 2;
  fieldCenter.scale.set(1.9, 1.9, 1);
  fieldCenter.position.set(29, 0.036, -23);
  scene.add(fieldCenter);

  // ---------------------------------------------------------- 新增 5 个场地的地面铺装
  // 童话城堡：淡紫石砖广场
  const castleGround = new THREE.Mesh(geo('disc'), mat(0xe9e1f5));
  castleGround.rotation.x = -Math.PI / 2;
  castleGround.scale.set(6.6, 6.6, 1);
  castleGround.position.set(0, 0.02, -43);
  scene.add(castleGround);
  const castleRing = new THREE.Mesh(geo('plazaRing'), mat(0xd6c8ee));
  castleRing.rotation.x = -Math.PI / 2;
  castleRing.scale.set(6.6 / 6.4, 6.6 / 6.4, 1);
  castleRing.position.set(0, 0.03, -43);
  scene.add(castleRing);
  // 果园花园：泥土 + 种植垄
  const soil = new THREE.Mesh(geo('disc'), mat(0xdcb98a));
  soil.rotation.x = -Math.PI / 2;
  soil.scale.set(7.4, 6.2, 1);
  soil.position.set(43, 0.02, 0);
  scene.add(soil);
  for (let i = -2; i <= 2; i++) {
    const row = new THREE.Mesh(geo('box'), mat(0xc79f6f));
    row.scale.set(0.34, 0.03, 8.6 - Math.abs(i) * 1.1);
    row.position.set(43 + i * 2.2, 0.035, 0);
    scene.add(row);
  }
  // 动物乐园：浅绿草地
  const zooGround = new THREE.Mesh(geo('disc'), mat(0x8fdc86));
  zooGround.rotation.x = -Math.PI / 2;
  zooGround.scale.set(8.2, 7.4, 1);
  zooGround.position.set(0, 0.02, 43);
  scene.add(zooGround);
  // 玩具乐园：粉色软垫
  const toyGround = new THREE.Mesh(geo('disc'), mat(0xffd9e6));
  toyGround.rotation.x = -Math.PI / 2;
  toyGround.scale.set(5.6, 4.8, 1);
  toyGround.position.set(11, 0.02, 30);
  scene.add(toyGround);
  const toyRing = new THREE.Mesh(geo('plazaRing'), mat(0xf7bcd4));
  toyRing.rotation.x = -Math.PI / 2;
  toyRing.scale.set(5.6 / 6.4, 4.8 / 6.4, 1);
  toyRing.position.set(11, 0.03, 30);
  scene.add(toyRing);
  // 阳光沙滩：沙地 + 湖水（与池塘同色系，略大）
  const beachSand = new THREE.Mesh(geo('disc'), mat(0xf6e0b3));
  beachSand.rotation.x = -Math.PI / 2;
  beachSand.scale.set(10.2, 8.0, 1);
  beachSand.position.set(-43, 0.02, 0);
  scene.add(beachSand);
  const lakeMat = new THREE.MeshLambertMaterial({ color: 0x63cdf0, transparent: true, opacity: 0.9 });
  const lake = new THREE.Mesh(geo('disc'), lakeMat);
  lake.rotation.x = -Math.PI / 2;
  lake.scale.set(7.4, 5.6, 1);
  lake.position.set(-43, 0.045, 0);
  scene.add(lake);
  for (const [lx, lz, sx, sz] of [[-3.2, 1.2, 1.5, 0.24], [2.4, -1.6, 1.2, 0.2], [3.0, 1.8, 1.0, 0.18], [-1.0, -2.4, 1.3, 0.18]]) {
    const r = new THREE.Mesh(geo('torusThin'), mat(0xc9f2ff, { opacity: 0.6 }));
    r.rotation.x = -Math.PI / 2;
    r.rotation.z = 0.3;
    r.position.set(-43 + lx, 0.07, lz);
    r.scale.set(sx, sz, 0.3);
    scene.add(r);
  }

  // 小路
  const pathMat = mat(0xf3dcae);
  for (const [x1, z1, x2, z2, width = 2.0] of PATHS) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const p = new THREE.Mesh(geo('disc'), pathMat);
    p.rotation.x = -Math.PI / 2;
    p.rotation.z = Math.atan2(dx, dz) - Math.PI / 2;
    p.scale.set(len / 2 + width / 2, width / 2, 1);
    p.position.set((x1 + x2) / 2, 0.022, (z1 + z2) / 2);
    scene.add(p);
  }

  // 野餐毯
  const blanket = makePicnicBlanket();
  blanket.position.set(4.6, 0.03, 14.5);
  blanket.scale.set(1.25, 1, 1.12);
  scene.add(blanket);

  // ---------------------------------------------------------- 物品实例化
  const shadowList = [];
  for (const data of ITEMS) {
    const holder = group(`item_${data.id}`);
    let obj;
    if (data.kind === 'npc') {
      obj = buildPerson(data.npc).group;
    } else {
      obj = data.make();
    }
    obj.userData.home = { x: 0, y: 0, z: 0 };
    obj.userData.phase = data.phase;
    mergeStatic(obj);
    holder.add(obj);
    holder.position.set(data.x, data.y, data.z);
    holder.rotation.y = data.ry;
    holder.scale.setScalar(data.scale);
    holderRoot.add(holder);

    const item = {
      data, holder, obj,
      baseX: data.x, baseY: data.y, baseZ: data.z,
      baseScale: data.scale, baseRy: data.ry,
      pulseT: -1,
      anim: obj.userData.anim || null,
      bubble: null,
      bubbleY: 0,
    };
    holder.userData.item = item;
    obj.traverse((o) => { o.userData.owner = item; });
    items.push(item);

    if (data.kind === 'npc') {
      // 头顶"可聊天"气泡（缩放后保持世界大小一致）
      const b = addChatBubble(holder, 1.98 + 0.55 / data.scale, 0.58 / data.scale);
      item.bubble = b;
      item.bubbleY = b.position.y;
    }
    if (data.shadow > 0) {
      item.shadowIdx = shadowList.length;
      item.shadowR = data.shadow;
      shadowList.push({ x: data.x, y: data.y + 0.035, z: data.z, r: data.shadow });
    }
    for (const c of itemColliders(data)) colliders.push(c);
  }
  scene.add(holderRoot);

  // 全部物品/人物的地面柔影合并为一个 InstancedMesh（1 次 draw call；小物品被距离剔除时同步把阴影缩为 0）
  const shadowInst = new THREE.InstancedMesh(
    geo('disc'),
    new THREE.MeshBasicMaterial({ map: getShadowTexture(), transparent: true, opacity: 0.55, depthWrite: false, color: 0x1e321e }),
    Math.max(1, shadowList.length)
  );
  shadowInst.count = shadowList.length;
  shadowInst.renderOrder = 1;
  shadowInst.frustumCulled = false;
  const shadowDummy = new THREE.Object3D();
  const setShadow = (idx, r) => {
    const s = shadowList[idx];
    shadowDummy.position.set(s.x, s.y, s.z);
    shadowDummy.rotation.set(-Math.PI / 2, 0, 0);
    shadowDummy.scale.setScalar(r);
    shadowDummy.updateMatrix();
    shadowInst.setMatrixAt(idx, shadowDummy.matrix);
  };
  shadowList.forEach((s, i) => setShadow(i, s.r));
  shadowInst.instanceMatrix.needsUpdate = true;
  scene.add(shadowInst);

  // ---------------------------------------------------------- 装饰：草簇、小花、石头、灌木
  // 按"内圈 4 块 + 中圈 8 扇区 + 外圈 8 扇区"分块合并：既减少 draw call，又让视锥剔除真正生效
  const INNER = 4;
  const MID = 8;
  const OUTER = 12;
  const decoRoot = group('deco');
  const innerGroups = Array.from({ length: INNER }, (_, i) => group('decoIn' + i));
  const midGroups = Array.from({ length: MID }, (_, i) => group('decoMid' + i));
  const outerGroups = Array.from({ length: OUTER }, (_, i) => group('decoOut' + i));
  const decoGroups = [...innerGroups, ...midGroups, ...outerGroups];
  decoGroups.forEach((g) => decoRoot.add(g));
  scene.add(decoRoot);
  const sectorFor = (x, z) => {
    const r = Math.hypot(x, z);
    let a = Math.atan2(z, x);
    if (a < 0) a += TAU;
    if (r < 24) return innerGroups[Math.min(INNER - 1, Math.floor((a / TAU) * INNER))];
    const s = Math.min(MID - 1, Math.floor((a / TAU) * MID));
    if (r < 44) return midGroups[s];
    const so = Math.min(OUTER - 1, Math.floor((a / TAU) * OUTER));
    return outerGroups[so];
  };
  const isBlocked = (x, z, pad = 0) => {
    for (const c of colliders) {
      if (Math.hypot(x - c.x, z - c.z) < c.r + pad) return true;
    }
    return false;
  };

  const tuftProto = makeGrassTuft();
  for (let i = 0; i < 500; i++) {
    const a = rng() * TAU;
    const r = 2 + Math.sqrt(rng()) * (WORLD_RADIUS + 1.5);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (isBlocked(x, z, 0.5) || inClear(x, z) || nearPath(x, z)) continue;
    const t = tuftProto.clone();
    t.position.set(x, 0, z);
    t.rotation.y = rng() * TAU;
    t.scale.setScalar(0.8 + rng() * 0.7);
    sectorFor(x, z).add(t);
  }
  // 装饰小花点
  const dotCols = [0xffd166, 0xff9ec4, 0xffffff, 0xb39ddb];
  for (let i = 0; i < 190; i++) {
    const a = rng() * TAU;
    const r = 4 + Math.sqrt(rng()) * (WORLD_RADIUS - 2);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (isBlocked(x, z, 0.6) || inClear(x, z) || nearPath(x, z)) continue;
    const sec = sectorFor(x, z);
    part(sec, 'sphere', dotCols[i % dotCols.length], [x, 0.07, z], { s: [0.11, 0.05, 0.11] });
    part(sec, 'sphere', 0xfff3b0, [x, 0.1, z], { s: 0.045 });
  }
  // 池塘石头围边
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU + 0.2;
    const x = -15 + Math.cos(a) * 7.15;
    const z = 4.6 + Math.sin(a) * 5.05;
    const sc = 0.24 + rng() * 0.15;
    part(sectorFor(x, z), 'dodec', i % 2 ? 0xc2ccd6 : 0xaeb9c4, [x, sc * 0.32, z], { s: [sc * 1.35, sc, sc * 1.15], r: [rng() * 0.5, rng() * 3, rng() * 0.3] });
  }
  // 外围灌木与石头（活动范围之外）
  for (let i = 0; i < 84; i++) {
    const a = (i / 84) * TAU + rng() * 0.08;
    const r = WORLD_RADIUS + 11.4 + rng() * 2.2;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const b = rng() > 0.3 ? makeBush() : makeRock();
    b.position.set(x, 0, z);
    b.rotation.y = rng() * TAU;
    b.scale.setScalar(1.4 + rng() * 1.0);
    sectorFor(x, z).add(b);
  }
  // 边界树环
  for (let i = 0; i < 112; i++) {
    const a = (i / 112) * TAU + (rng() - 0.5) * 0.06;
    const r = WORLD_RADIUS + 14.6 + rng() * 3.2;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const kinds = ['round', 'pine', 'round', 'pine', 'apple', 'blossom'];
    const t = makeTreeLow(kinds[(rng() * kinds.length) | 0]);
    t.position.set(x, 0, z);
    t.rotation.y = rng() * TAU;
    t.scale.setScalar(1.5 + rng() * 0.7);
    sectorFor(x, z).add(t);
  }
  // 每个扇区单独合并成一个网格：视野内通常只渲染 2~4 个扇区，其余被视锥剔除
  const decoMeshes = [];
  for (const g of decoGroups) {
    const m = mergeStatic(g);
    if (m) decoMeshes.push(m);
  }

  // ---------------------------------------------------------- 点击扩散光环池
  const rings = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(
      geo('fxRing', () => new THREE.RingGeometry(0.72, 1, 36)),
      new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })
    );
    m.rotation.x = -Math.PI / 2;
    m.visible = false;
    m.renderOrder = 5;
    scene.add(m);
    rings.push({ mesh: m, t: 1, dur: 0.7, size: 1.6 });
  }
  let ringIdx = 0;
  const spawnRing = (x, y, z, size = 1.6, color = 0xfff3b0) => {
    const r = rings[ringIdx++ % rings.length];
    r.mesh.position.set(x, Math.max(y, 0.08), z);
    r.mesh.material.color.set(color);
    r.mesh.visible = true;
    r.t = 0;
    r.size = size;
  };

  // ---------------------------------------------------------- 距离剔除（小物品离角色过远时隐藏，减少绘制）
  const culling = { x: 0, z: 0, keep: new Set() };
  let cullAcc = 1;
  const runCulling = () => {
    let shadowDirty = false;
    for (const it of items) {
      let vis = true;
      if (it.data.kind === 'npc') {
        // 远处人物头顶“可聊天”气泡隐藏，减少 Sprite draw call（人物本体仍保持可见）
        const d = Math.hypot(it.baseX - culling.x, it.baseZ - culling.z);
        if (it.bubble) it.bubble.visible = d <= 26;
      } else {
        const small = it.radius <= 1.05 && (it.data.shadow || 0) <= 0.8;
        if (small && !culling.keep.has(it)) {
          const d = Math.hypot(it.baseX - culling.x, it.baseZ - culling.z);
          vis = d <= 34;
        }
      }
      if (it.holder.visible !== vis) {
        it.holder.visible = vis;
        if (it.shadowIdx !== undefined) {
          setShadow(it.shadowIdx, vis ? it.shadowR : 0);
          shadowDirty = true;
        }
      }
    }
    if (shadowDirty) shadowInst.instanceMatrix.needsUpdate = true;
  };

  // ---------------------------------------------------------- 每帧更新
  const tick = (t, dt) => {
    cullAcc += dt;
    if (cullAcc >= 0.4) {
      cullAcc = 0;
      runCulling();
    }
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.anim) it.anim(t, dt, it.obj);
      // 对话气泡轻微浮动
      if (it.bubble) {
        it.bubble.position.y = it.bubbleY + (Math.sin(t * 2.2 + i * 1.3) * 0.05) / it.data.scale;
      }
      // 点击弹跳
      if (it.pulseT >= 0) {
        it.pulseT += dt;
        const p = it.pulseT / 0.62;
        if (p >= 1) {
          it.pulseT = -1;
          it.holder.position.y = it.baseY;
          it.holder.scale.setScalar(it.baseScale);
          it.holder.rotation.z = 0;
        } else {
          const jump = Math.abs(Math.sin(p * Math.PI * 2)) * (1 - p * 0.75) * 0.42;
          it.holder.position.y = it.baseY + jump;
          const s = 1 + Math.sin(p * Math.PI) * 0.1;
          it.holder.scale.setScalar(it.baseScale * s);
          it.holder.rotation.z = Math.sin(p * Math.PI * 3) * 0.07 * (1 - p);
        }
      }
    }
    for (const c of clouds) {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 125) c.position.x = -125;
    }
    for (const r of rings) {
      if (r.t >= 1) { if (r.mesh.visible) r.mesh.visible = false; continue; }
      r.t = Math.min(1, r.t + dt / r.dur);
      const e = 1 - Math.pow(1 - r.t, 3);
      const s = 0.5 + e * r.size;
      r.mesh.scale.set(s, s, 1);
      r.mesh.material.opacity = (1 - r.t) * 0.85;
    }
    for (const fn of tickers) fn(t, dt);
  };

  return {
    items, colliders, tick, spawnRing, holderRoot, decoMeshes, culling,
    bounds: WORLD_RADIUS,
    pulseItem(item) {
      item.pulseT = 0;
      spawnRing(item.baseX, 0.1, item.baseZ, Math.max(1.2, (item.data.shadow || 0.7) * 1.6), 0xfff0a8);
    },
  };
}
