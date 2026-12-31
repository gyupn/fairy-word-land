// 室内世界构建：独立 THREE.Scene（地板/墙体/门窗/灯光/家具实例化/寻路网格/传送门标记）
import * as THREE from 'three';
import { group, part, mat, mergeStatic, addChatBubble, getShadowTexture, geo, TAU, itemColliders } from '../core.js';
import { buildPerson } from '../person.js';
import { NavGrid } from '../nav.js';

const EMOJI_FONT = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Segoe UI Symbol", sans-serif';

/** 生成一个带 emoji 的贴图精灵（用于门上的 🚪 提示） */
function makeEmojiSprite(emoji, px = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = px;
  const ctx = c.getContext('2d');
  ctx.font = `${Math.round(px * 0.72)}px ${EMOJI_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, px / 2, px / 2 + px * 0.04);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sp = new THREE.Sprite(m);
  sp.scale.set(0.62, 0.62, 1);
  return sp;
}

export function buildInteriorWorld(layout) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xbfe6c8); // 俯视时屋子周围露出的柔和底色
  const items = [];
  const colliders = [];
  const b = layout.bounds;
  const thick = layout.wallThick || 0.18;

  // ---------------------------------------------------------- 灯光（暖色室内光，位置由布局数据驱动）
  scene.add(new THREE.HemisphereLight(0xfff6e6, 0xb9a68e, 1.15));
  scene.add(new THREE.AmbientLight(0xfff1dd, 0.32));
  for (const L of layout.lights || [
    { x: -3.4, y: 2.3, z: 1.6, color: 0xffe2b0, intensity: 0.9, dist: 15 },
    { x: 2.8, y: 2.3, z: -2.4, color: 0xfff0c8, intensity: 0.85, dist: 15 },
  ]) {
    const pl = new THREE.PointLight(L.color ?? 0xffe2b0, L.intensity ?? 0.85, L.dist ?? 15, 1.5);
    pl.position.set(L.x, L.y ?? 2.3, L.z);
    scene.add(pl);
  }
  const dir = new THREE.DirectionalLight(0xfff2dc, 0.5);
  dir.position.set(4, 10, 7);
  scene.add(dir);

  // ---------------------------------------------------------- 屋外草地 + 地板
  const ground = new THREE.Mesh(geo('homeGround', () => new THREE.PlaneGeometry(64, 64)), mat(0x8ed269));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.09, 0);
  scene.add(ground);

  const floorRoot = group('floors');
  part(floorRoot, 'box', 0xc9ad86, [(b.minX + b.maxX) / 2, -0.06, (b.minZ + b.maxZ) / 2], { s: [b.maxX - b.minX, 0.1, b.maxZ - b.minZ] });
  for (const r of layout.rooms) {
    const w = r.maxX - r.minX;
    const d = r.maxZ - r.minZ;
    const cx = (r.minX + r.maxX) / 2;
    const cz = (r.minZ + r.maxZ) / 2;
    part(floorRoot, 'box', r.color, [cx, -0.015, cz], { s: [w - 0.02, 0.03, d - 0.02] });
    // 地板纹理线（木地板横线 / 瓷砖网格）
    const tile = !!r.tile;
    const lineColor = tile ? 0xc7d6dd : 0xd2a878;
    const step = tile ? 0.62 : 0.52;
    if (tile) {
      for (let x = r.minX + step; x < r.maxX - 0.1; x += step) part(floorRoot, 'box', lineColor, [x, 0.004, cz], { s: [0.02, 0.006, d - 0.06] });
      for (let z = r.minZ + step; z < r.maxZ - 0.1; z += step) part(floorRoot, 'box', lineColor, [cx, 0.004, z], { s: [w - 0.06, 0.006, 0.02] });
    } else {
      for (let z = r.minZ + step; z < r.maxZ - 0.1; z += step) part(floorRoot, 'box', lineColor, [cx, 0.004, z], { s: [w - 0.06, 0.006, 0.02] });
    }
  }
  mergeStatic(floorRoot);
  scene.add(floorRoot);

  // ---------------------------------------------------------- 墙体（轴对齐线段 → 盒体）+ 踢脚线
  const wallRoot = group('walls');
  const wallRects = [];
  for (const [x1, z1, x2, z2, h] of layout.walls) {
    const horiz = Math.abs(z2 - z1) < 1e-6;
    const len = horiz ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    const sx = horiz ? len + thick : thick;
    const sz = horiz ? thick : len + thick;
    part(wallRoot, 'box', 0xfff1dc, [cx, h / 2, cz], { s: [sx, h, sz] });
    part(wallRoot, 'box', 0xd9b384, [cx, 0.09, cz], { s: [sx + 0.04, 0.18, sz + 0.04] });
    part(wallRoot, 'box', 0xf0dcb8, [cx, h + 0.02, cz], { s: [sx + 0.06, 0.06, sz + 0.06] });
    wallRects.push({
      minX: Math.min(x1, x2) - thick / 2, maxX: Math.max(x1, x2) + thick / 2,
      minZ: Math.min(z1, z2) - thick / 2, maxZ: Math.max(z1, z2) + thick / 2,
    });
  }
  // 门框（入户门 + 卧室门 + 卫生间门）
  const frame = (x, z, horiz, len, h = 2.12) => {
    const post = 0.14;
    const half = len / 2 + post / 2;
    if (horiz) {
      for (const s of [-1, 1]) part(wallRoot, 'box', 0xfff8ee, [x + s * half, h / 2 + 0.04, z], { s: [post, h + 0.08, thick + 0.08] });
      part(wallRoot, 'box', 0xfff8ee, [x, h + 0.04, z], { s: [len + post * 2, 0.16, thick + 0.08] });
    } else {
      for (const s of [-1, 1]) part(wallRoot, 'box', 0xfff8ee, [x, h / 2 + 0.04, z + s * half], { s: [thick + 0.08, h + 0.08, post] });
      part(wallRoot, 'box', 0xfff8ee, [x, h + 0.04, z], { s: [thick + 0.08, 0.16, len + post * 2] });
    }
  };
  // 门框：由布局数据的门洞列表驱动（含入户门）
  const d = layout.door;
  for (const dd of layout.doors || [{ x: d.x, z: d.z, w: d.w, dir: 'h', exterior: true }]) {
    frame(dd.x, dd.z, dd.dir !== 'v', dd.w, dd.exterior ? 2.1 : 2.05);
  }
  // 入户门扇由布局里的 door 物品承担（贴在门洞左侧墙面，可点读“door”），这里不再重复绘制
  mergeStatic(wallRoot);
  scene.add(wallRoot);

  // ---------------------------------------------------------- 物品实例化
  const holderRoot = group('items');
  const shadowList = [];
  for (const data of layout.items) {
    const holder = group(`item_${data.id}`);
    // 室内人物（如商店收银员）：与室外人物共用 buildPerson
    const obj = data.kind === 'npc' ? buildPerson(data.npc).group : data.make();
    obj.userData.phase = data.phase;
    obj.userData.home = { x: 0, y: 0, z: 0 };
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
      // 头顶“可聊天”气泡（缩放后保持世界大小一致）
      const b = addChatBubble(holder, 1.98 + 0.55 / data.scale, 0.58 / data.scale);
      item.bubble = b;
      item.bubbleY = b.position.y;
    }
    if (data.shadow > 0) shadowList.push({ x: data.x, y: data.y + 0.035, z: data.z, r: data.shadow });
    for (const c of itemColliders(data)) colliders.push(c);
  }
  scene.add(holderRoot);

  // 室内所有家具柔影合并为一个 InstancedMesh（1 次 draw call）
  if (shadowList.length) {
    const shadowInst = new THREE.InstancedMesh(
      geo('disc'),
      new THREE.MeshBasicMaterial({ map: getShadowTexture(), transparent: true, opacity: 0.55, depthWrite: false, color: 0x1e321e }),
      shadowList.length
    );
    const dummy = new THREE.Object3D();
    shadowList.forEach((s, i) => {
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.setScalar(s.r);
      dummy.updateMatrix();
      shadowInst.setMatrixAt(i, dummy.matrix);
    });
    shadowInst.instanceMatrix.needsUpdate = true;
    shadowInst.renderOrder = 1;
    shadowInst.frustumCulled = false;
    scene.add(shadowInst);
  }

  // ---------------------------------------------------------- 入户门传送门标记（地面光圈 + 🚪 精灵）
  const exitId = `${layout.id || 'home'}_exit`;
  const portal = { id: exitId, scene: 'town', word: exitId, x: d.x, z: d.z - 0.35, radius: 1.0, prompt: layout.exitPrompt || '出门', icon: layout.exitIcon || '🚪' };
  const markRing = new THREE.Mesh(
    geo('portalRing', () => new THREE.RingGeometry(0.62, 0.86, 40)),
    new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide })
  );
  markRing.rotation.x = -Math.PI / 2;
  markRing.position.set(portal.x, 0.04, portal.z);
  markRing.renderOrder = 4;
  scene.add(markRing);
  const markSprite = makeEmojiSprite('🚪');
  markSprite.position.set(d.x, 2.02, d.z - 0.16);
  scene.add(markSprite);

  // ---------------------------------------------------------- 点击扩散光环池
  const rings = [];
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(
      geo('fxRing', () => new THREE.RingGeometry(0.72, 1, 36)),
      new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })
    );
    m.rotation.x = -Math.PI / 2;
    m.visible = false;
    m.renderOrder = 5;
    scene.add(m);
    rings.push({ mesh: m, t: 1, dur: 0.7, size: 1.4 });
  }
  let ringIdx = 0;
  const spawnRing = (x, y, z, size = 1.4, color = 0xfff3b0) => {
    const r = rings[ringIdx++ % rings.length];
    r.mesh.position.set(x, Math.max(y, 0.06), z);
    r.mesh.material.color.set(color);
    r.mesh.visible = true;
    r.t = 0;
    r.size = size;
  };

  // ---------------------------------------------------------- 寻路网格（矩形边界 + 墙体 + 家具碰撞）
  const nav = new NavGrid(layout.bounds, colliders, 0.25, { walls: wallRects, inflate: 0.42 });

  // ---------------------------------------------------------- 每帧更新
  const tick = (t, dt) => {
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.anim) it.anim(t, dt, it.obj);
      // 对话气泡轻微浮动
      if (it.bubble) it.bubble.position.y = it.bubbleY + (Math.sin(t * 2.2 + i * 1.3) * 0.05) / it.data.scale;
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
    for (const r of rings) {
      if (r.t >= 1) { if (r.mesh.visible) r.mesh.visible = false; continue; }
      r.t = Math.min(1, r.t + dt / r.dur);
      const e = 1 - Math.pow(1 - r.t, 3);
      const s = 0.5 + e * r.size;
      r.mesh.scale.set(s, s, 1);
      r.mesh.material.opacity = (1 - r.t) * 0.85;
    }
    // 门口标记呼吸
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.6);
    markRing.material.opacity = 0.45 + pulse * 0.35;
    markRing.scale.setScalar(0.92 + pulse * 0.1);
    markSprite.position.y = 2.02 + Math.sin(t * 2.2) * 0.06;
  };

  return {
    id: layout.id,
    kind: 'interior',
    layout,
    scene,
    items,
    colliders,
    walls: wallRects,
    nav,
    portals: [portal],
    bounds: layout.bounds,
    cameraProfile: layout.camera,
    mapSpec: layout.map,
    holderRoot,
    culling: null,
    tick,
    spawnRing,
    pulseItem(item) {
      item.pulseT = 0;
      spawnRing(item.baseX, 0.06, item.baseZ, Math.max(1.0, (item.data.shadow || 0.6) * 1.5), 0xfff0a8);
    },
  };
}
