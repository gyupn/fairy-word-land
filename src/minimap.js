// 左上角小地图：世界俯视总览、当前位置标记、随视角旋转（类似 MOBA 小地图）
import { CATEGORIES } from './layout.js';
import { PATHS, WORLD_RADIUS } from './world.js';
import { OUTDOOR_ZONES } from './zones.js';

const TAU = Math.PI * 2;
const S = 768;              // 静态地图像素尺寸（足够清晰，又省内存与绘制开销）
// 说明：静态地图覆盖半径（室外 58 米 / 室内随布局变化）与每米像素随场景变化，见 setWorld()

// 主要区域（来自 zones.js：现有 9 个场地 + 新增 5 个场地，配色更适合地图）
const ZONES = OUTDOOR_ZONES.filter((z) => z.mapFill).map((z) => ({ x: z.x, z: z.z, r: z.r, rx: z.rx, rz: z.rz, fill: z.mapFill, stroke: z.mapStroke }));

// 地标（取世界物品自身的 emoji）
const LANDMARKS = [
  'fountain', 'shop', 'slide', 'sandcastle', 'tent', 'campfire', 'goal', 'house', 'windmill', 'bus',
  'castle', 'lighthouse', 'well', 'giraffe', 'puppet',
];

const EMOJI_FONT = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Segoe UI Symbol", sans-serif';

function rngSeed(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ellipse(ctx, ppm, x, z, rx, rz, fill, stroke, lw) {
  ctx.beginPath();
  ctx.ellipse(S / 2 + x * ppm, S / 2 + z * ppm, rx * ppm, rz * ppm, 0, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = lw || 4; ctx.strokeStyle = stroke; ctx.stroke(); }
}

export class Minimap {
  constructor(canvas, world, opts = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.opts = opts;
    this.cssSize = 0;
    this.dpr = 1;
    this.last = { x: 0, z: 0, yaw: 0, heading: 0, markers: 0, expanded: false };
    this._sig = '';
    this._t = -1;
    this.expanded = false; // 是否展开为全图总览（点击小地图切换）
    this.setWorld(world);
  }

  /** 切换场景时重建底图：室外（48 米半径圆形世界）/ 室内（房间、墙、门与家具） */
  setWorld(world) {
    this.world = world;
    const ms = (world && world.mapSpec) || { type: 'outdoor' };
    this.mapSpec = ms;
    this.mapType = ms.type === 'interior' ? 'interior' : 'outdoor';
    this.half = this.mapType === 'interior' ? (ms.half || 8) : 58; // 静态地图覆盖半径（米）
    this.viewRadius = this.mapType === 'interior'
      ? (ms.viewRadius || 6.5)
      : ((this.opts && this.opts.viewRadius) || 24); // 局部雷达半径
    this.mapRadius = this.mapType === 'interior' ? (ms.mapRadius || 7.5) : WORLD_RADIUS;
    this.ppm = S / (this.half * 2); // 静态地图像素 / 米
    this._static = this.mapType === 'interior' ? this._buildStaticInterior() : this._buildStaticOutdoor();
    this._sig = '';
    this._t = -1;
    this.expanded = false;
    this.last = { x: 0, z: 0, yaw: 0, heading: 0, markers: 0, expanded: false };
  }

  /** 切换全图总览 / 局部雷达模式 */
  setExpanded(v) {
    v = !!v;
    if (v === this.expanded) return;
    this.expanded = v;
    this._sig = '';
    this._t = -1;
  }

  resize() {
    const c = this.canvas;
    const css = c.clientWidth;
    if (!css) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (css !== this.cssSize || dpr !== this.dpr) {
      this.cssSize = css;
      this.dpr = dpr;
      c.width = Math.round(css * dpr);
      c.height = Math.round(css * dpr);
      this._sig = '';
    }
    return true;
  }

  // ---------------------------------------------------------- 静态地图（只画一次）：室内平面图
  _buildStaticInterior() {
    const PPM = this.ppm;
    const ms = this.mapSpec || {};
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const ctx = c.getContext('2d');
    const cx = S / 2;
    const cy = S / 2;
    const X = (v) => cx + v * PPM;
    const Z = (v) => cy + v * PPM;

    // 屋外草地
    ctx.fillStyle = '#8ed269';
    ctx.fillRect(0, 0, S, S);

    // 房间地板
    for (const r of ms.rooms || []) {
      ctx.fillStyle = r.color || '#f0d6a8';
      ctx.fillRect(X(r.minX), Z(r.minZ), (r.maxX - r.minX) * PPM, (r.maxZ - r.minZ) * PPM);
    }

    // 地板纹理：木地板横线 / 瓷砖网格
    ctx.save();
    ctx.strokeStyle = 'rgba(150, 110, 70, 0.16)';
    ctx.lineWidth = 2;
    for (const r of ms.rooms || []) {
      const tile = !!r.tile;
      if (tile) {
        ctx.strokeStyle = 'rgba(120, 150, 170, 0.22)';
        const step = 0.6 * PPM;
        for (let x = X(r.minX) + step; x < X(r.maxX); x += step) { ctx.beginPath(); ctx.moveTo(x, Z(r.minZ)); ctx.lineTo(x, Z(r.maxZ)); ctx.stroke(); }
        for (let z = Z(r.minZ) + step; z < Z(r.maxZ); z += step) { ctx.beginPath(); ctx.moveTo(X(r.minX), z); ctx.lineTo(X(r.maxX), z); ctx.stroke(); }
      } else {
        ctx.strokeStyle = 'rgba(150, 110, 70, 0.18)';
        const step = 0.5 * PPM;
        for (let z = Z(r.minZ) + step; z < Z(r.maxZ); z += step) { ctx.beginPath(); ctx.moveTo(X(r.minX), z); ctx.lineTo(X(r.maxX), z); ctx.stroke(); }
      }
    }
    ctx.restore();

    // 家具点位（按分类着色圆点）
    const catColor = {};
    for (const k of Object.keys(CATEGORIES)) catColor[k] = CATEGORIES[k].color;
    for (const it of (this.world && this.world.items) || []) {
      const d = it.data;
      const x = X(it.baseX);
      const y = Z(it.baseZ);
      const rr = Math.max(5, (d.collide || 0) * PPM * 0.4 + 4);
      ctx.beginPath();
      ctx.arc(x, y, rr, 0, TAU);
      ctx.fillStyle = catColor[d.cat] || '#ffffff';
      ctx.globalAlpha = 0.92;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.stroke();
    }

    // 墙体（先描深色外框再描浅色内芯，看起来像平面图墙线）
    for (const pass of [0, 1]) {
      ctx.lineCap = 'round';
      for (const w of ms.walls || []) {
        ctx.beginPath();
        ctx.moveTo(X(w.x1), Z(w.z1));
        ctx.lineTo(X(w.x2), Z(w.z2));
        ctx.lineWidth = pass === 0 ? 15 : 7;
        ctx.strokeStyle = pass === 0 ? '#7a5a44' : '#fdf6ea';
        ctx.stroke();
      }
    }

    // 入户门标记（🚪）
    if (ms.door) {
      ctx.font = `46px ${EMOJI_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🚪', Math.max(28, Math.min(S - 28, X(ms.door.x))), Math.max(30, Math.min(S - 28, Z(ms.door.z) - 14)));
    }

    return c;
  }

  // ---------------------------------------------------------- 静态地图（只画一次）：室外
  _buildStaticOutdoor() {
    const PPM = this.ppm;
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const ctx = c.getContext('2d');
    const cx = S / 2;
    const cy = S / 2;
    const R = WORLD_RADIUS * PPM;
    const rnd = rngSeed(20261225);

    // 世界之外：深一点的草地底色
    ctx.fillStyle = '#74b563';
    ctx.fillRect(0, 0, S, S);

    // 世界圆盘：柔和草地渐变
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
    g.addColorStop(0, '#c3ee9f');
    g.addColorStop(0.62, '#a9e188');
    g.addColorStop(1, '#8fd274');
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.fillStyle = g;
    ctx.fill();

    // 草地深浅斑块，增加手绘感
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.clip();
    for (let i = 0; i < 170; i++) {
      const a = rnd() * TAU;
      const rr = Math.sqrt(rnd()) * R;
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      const pr = (14 + rnd() * 34) * PPM * 0.1;
      ctx.beginPath();
      ctx.arc(px, py, pr * 6, 0, TAU);
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(206, 242, 168, 0.22)' : 'rgba(112, 190, 96, 0.20)';
      ctx.fill();
    }
    ctx.restore();

    // 区域底色
    for (const z of ZONES) {
      ellipse(ctx, PPM, z.x, z.z, z.r || z.rx, z.r || z.rz, z.fill, z.stroke, 5);
    }

    // 运动场：白色边线 + 中线 + 中圈
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx + 29 * PPM, cy - 23 * PPM, 8.6 * PPM, 6.2 * PPM, 0, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + (29 - 8.6) * PPM, cy - 23 * PPM);
    ctx.lineTo(cx + (29 + 8.6) * PPM, cy - 23 * PPM);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 29 * PPM, cy - 23 * PPM, 1.9 * PPM, 0, TAU);
    ctx.stroke();
    ctx.restore();

    // 小路
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const pass of [0, 1]) {
      for (const [x1, z1, x2, z2, w] of PATHS) {
        ctx.beginPath();
        ctx.moveTo(cx + x1 * PPM, cy + z1 * PPM);
        ctx.lineTo(cx + x2 * PPM, cy + z2 * PPM);
        ctx.lineWidth = w * PPM + (pass === 0 ? 8 : 0);
        ctx.strokeStyle = pass === 0 ? '#dfc791' : '#f9ebc6';
        ctx.stroke();
      }
    }

    // 池塘（沙岸 + 水面 + 波纹 + 荷叶）
    ellipse(ctx, PPM, -15, 4.6, 8.2, 5.9, '#f2ddb0', '#e2c790', 4);
    ellipse(ctx, PPM, -15, 4.6, 6.6, 4.5, '#63cdf0', '#4fb9e0', 4);
    ellipse(ctx, PPM, -15.4, 4.1, 4.4, 2.7, 'rgba(255,255,255,0.28)', null);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    for (const [dx, dz, w] of [[-1.2, -0.6, 2.2], [1.0, 0.9, 1.7], [-0.2, 1.8, 1.2]]) {
      ctx.beginPath();
      ctx.ellipse(cx + (-15 + dx) * PPM, cy + (4.6 + dz) * PPM, w * PPM * 0.5, w * PPM * 0.16, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
    for (const [lx, lz] of [[-18.0, 3.6], [-13.6, 5.2], [-15.8, 6.4], [-11.8, 3.2]]) {
      ctx.beginPath();
      ctx.arc(cx + lx * PPM, cy + lz * PPM, 0.55 * PPM, 0, TAU);
      ctx.fillStyle = '#5fc26a';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + lx * PPM - 2, cy + lz * PPM - 2, 0.22 * PPM, 0, TAU);
      ctx.fillStyle = '#ffd1e3';
      ctx.fill();
    }

    // 阳光沙滩（西外环）：沙地 + 湖水
    ellipse(ctx, PPM, -43, 0, 10.2, 8.0, '#f6e0b3', '#e2c790', 4);
    ellipse(ctx, PPM, -43, 0, 7.4, 5.6, '#63cdf0', '#4fb9e0', 4);
    ellipse(ctx, PPM, -43.4, -0.6, 4.6, 3.0, 'rgba(255,255,255,0.28)', null);

    // 广场喷泉点缀
    ctx.beginPath();
    ctx.arc(cx + 0 * PPM, cy - 0.6 * PPM, 2.3 * PPM, 0, TAU);
    ctx.fillStyle = '#a9e4f5';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    // 物品小圆点（按分类着色）
    const catColor = {};
    for (const k of Object.keys(CATEGORIES)) catColor[k] = CATEGORIES[k].color;
    const landmarks = [];
    const npcs = [];
    for (const it of this.world.items) {
      const d = it.data;
      if (d.word === 'water' || d.word === 'beach') continue;
      if (d.kind === 'npc') { npcs.push(it); continue; }
      if (LANDMARKS.includes(d.word)) { landmarks.push(it); continue; }
      const x = cx + it.baseX * PPM;
      const y = cy + it.baseZ * PPM;
      const rr = d.cat === 'nature' ? 7 : 5.5;
      ctx.beginPath();
      ctx.arc(x, y, rr, 0, TAU);
      ctx.fillStyle = catColor[d.cat] || '#ffffff';
      ctx.globalAlpha = d.cat === 'nature' ? 0.85 : 0.92;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.stroke();
    }

    // 人物：粉色圆点 + 白边
    for (const it of npcs) {
      const x = cx + it.baseX * PPM;
      const y = cy + it.baseZ * PPM;
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, TAU);
      ctx.fillStyle = '#ff7fae';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - 3, y - 3, 3, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fill();
    }

    // 地标 emoji
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `40px ${EMOJI_FONT}`;
    for (const it of landmarks) {
      const x = cx + it.baseX * PPM;
      const y = cy + it.baseZ * PPM;
      ctx.beginPath();
      ctx.arc(x, y, 24, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,0.86)';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.stroke();
      ctx.fillText(it.data.emoji || '⭐', x, y + 1.5);
    }

    // 世界圆盘描边
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#5ea750';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, R - 8, 0, TAU);
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.stroke();

    return c;
  }

  /**
   * 重绘小地图（每帧调用）
   * @param {number} x 人物世界 X
   * @param {number} z 人物世界 Z
   * @param {number} yaw 相机偏航（0 = 默认人物前方视角；地图按同角度旋转，镜头前方始终朝上）
   * @param {number} heading 人物朝向（弧度）
   * @param {Array<{x:number,z:number,color?:string,core?:string}>} markers 任务 / 引导目标
   * @param {number} t 累计时间（脉冲动画）
   */
  update(x, z, yaw, heading, markers = [], t = 0) {
    // 节流：静止时不重绘（省电）；有任务目标时约 12fps 脉冲；移动 / 旋转时约 30fps
    const hasMark = markers.length > 0;
    const minGap = hasMark ? 0.08 : 0.03;
    if (t - this._t < minGap) return;
    const sig = (this.expanded ? 'E|' : 'L|') + x.toFixed(2) + ',' + z.toFixed(2) + ',' + yaw.toFixed(3) + ',' + heading.toFixed(2) + ',' + (hasMark ? markers.map((m) => m.x.toFixed(1) + ':' + m.z.toFixed(1)).join('|') : '');
    if (!hasMark && sig === this._sig) { this._t = t; return; }
    if (!this.resize()) return;
    this._sig = sig;
    this._t = t;
    const ctx = this.ctx;
    const size = this.cssSize;
    if (this.expanded) {
      this._drawOverview(ctx, size, x, z, yaw, heading, markers, t);
      this.last = { x, z, yaw, heading, markers: markers.length, expanded: true };
      return;
    }
    const half = size / 2;
    const ppm = half / this.viewRadius; // 屏幕 CSS 像素 / 米

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    // 圆角裁剪
    ctx.save();
    const r = size * 0.2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(0, 0, size, size, r);
    else {
      ctx.moveTo(r, 0);
      ctx.arcTo(size, 0, size, size, r);
      ctx.arcTo(size, size, 0, size, r);
      ctx.arcTo(0, size, 0, 0, r);
      ctx.arcTo(0, 0, size, 0, r);
      ctx.closePath();
    }
    ctx.clip();

    // 世界之外的地色
    ctx.fillStyle = '#74b563';
    ctx.fillRect(0, 0, size, size);

    // 旋转 + 缩放后的静态地图（人物始终位于地图中心）
    const k = ppm / this.ppm;
    ctx.save();
    ctx.translate(half, half);
    ctx.rotate(yaw);
    ctx.scale(k, k);
    ctx.drawImage(this._static, -(S / 2 + x * this.ppm), -(S / 2 + z * this.ppm));
    ctx.restore();

    // 视野扇形（镜头前方 = 地图上方）
    const fov = 0.58;
    const grad = ctx.createRadialGradient(half, half, 1, half, half, half);
    grad.addColorStop(0, 'rgba(255,255,255,0.5)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.16)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(half, half);
    ctx.arc(half, half, half, -Math.PI / 2 - fov, -Math.PI / 2 + fov);
    ctx.closePath();
    ctx.fill();

    // 任务 / 引导目标标记（超出范围时贴在圆盘边缘）
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    for (const m of markers) {
      const rx = m.x - x;
      const rz = m.z - z;
      let px = (rx * cosY - rz * sinY) * ppm;
      let py = (rx * sinY + rz * cosY) * ppm;
      const lim = half - 11;
      const len = Math.hypot(px, py);
      if (len > lim) {
        px = (px / len) * lim;
        py = (py / len) * lim;
      }
      const pulse = 0.5 + 0.5 * Math.sin(t * 4.2);
      ctx.save();
      ctx.translate(half + px, half + py);
      ctx.beginPath();
      ctx.arc(0, 0, 7 + pulse * 4, 0, TAU);
      ctx.fillStyle = m.color || 'rgba(255, 190, 60, 0.35)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, 4.2, 0, TAU);
      ctx.fillStyle = m.core || '#ffc93d';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.restore();
    }

    // 当前位置标记：带朝向的橙色小箭头
    ctx.save();
    ctx.translate(half, half);
    ctx.rotate(Math.PI - (heading - yaw));
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.085, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.36)';
    ctx.fill();
    const s = Math.max(6.5, size * 0.058);
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.3);
    ctx.lineTo(s * 0.98, s * 0.95);
    ctx.lineTo(0, s * 0.42);
    ctx.lineTo(-s * 0.98, s * 0.95);
    ctx.closePath();
    ctx.fillStyle = '#ff8a2b';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.restore();

    // 指南针：地图边缘的 "N"，随视角旋转
    const nx = half + Math.sin(yaw) * (half - 10);
    const ny = half - Math.cos(yaw) * (half - 10);
    ctx.beginPath();
    ctx.arc(nx, ny, 7.6, 0, TAU);
    ctx.fillStyle = 'rgba(40, 50, 78, 0.78)';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', nx, ny + 0.5);

    // 内描边
    ctx.beginPath();
    ctx.arc(half, half, half - 1, 0, TAU);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.stroke();
    ctx.restore();

    this.last = { x, z, yaw, heading, markers: markers.length, expanded: false };
  }

  /** 全图总览：整张童话世界北朝上平铺，人物箭头 / 视野扇形 / 任务标记按真实坐标标注 */
  _drawOverview(ctx, size, x, z, yaw, heading, markers, t) {
    const half = size / 2;
    const k = size / S;      // 静态图像素 → 屏幕 CSS 像素
    const ppm = this.ppm * k; // 屏幕 CSS 像素 / 米
    const wx = (v) => half + v * ppm;
    const wz = (v) => half + v * ppm;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    // 圆角裁剪
    ctx.save();
    const r = size * 0.12;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(0, 0, size, size, r);
    else {
      ctx.moveTo(r, 0);
      ctx.arcTo(size, 0, size, size, r);
      ctx.arcTo(size, size, 0, size, r);
      ctx.arcTo(0, size, 0, 0, r);
      ctx.arcTo(0, 0, size, 0, r);
      ctx.closePath();
    }
    ctx.clip();

    // 整张静态地图（北朝上，不随镜头旋转）
    ctx.fillStyle = '#74b563';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(this._static, 0, 0, S, S, 0, 0, size, size);

    // 新场地短标签（仅展开总览时显示，帮助在 54m 大图上快速定位；B10）
    const NEW_LABELS = { castle: '城堡', orchard: '果园', zoo: '动物园', beach: '沙滩', toys: '玩具' };
    ctx.save();
    ctx.font = 'bold 10px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.fillStyle = '#33415a';
    for (const zn of OUTDOOR_ZONES) {
      const label = NEW_LABELS[zn.id];
      if (!label) continue;
      const lx = wx(zn.x);
      const ly = wz(zn.z + (zn.r || 9) + 2.2);
      ctx.strokeText(label, lx, ly);
      ctx.fillText(label, lx, ly);
    }
    ctx.restore();

    const px = wx(x);
    const py = wz(z);

    // 视野扇形（按镜头朝向，绕人物旋转）
    const fov = 0.58;
    const coneR = size * 0.3;
    const grad = ctx.createRadialGradient(px, py, 1, px, py, coneR);
    grad.addColorStop(0, 'rgba(255,255,255,0.5)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.18)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-yaw);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, coneR, -Math.PI / 2 - fov, -Math.PI / 2 + fov);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 任务 / 引导目标标记（贴在世界圆盘边缘内）
    const lim = this.mapRadius - 1.2;
    for (const m of markers) {
      let mx = m.x;
      let mz = m.z;
      const len = Math.hypot(mx, mz);
      if (len > lim) { mx = (mx / len) * lim; mz = (mz / len) * lim; }
      const pulse = 0.5 + 0.5 * Math.sin(t * 4.2);
      ctx.save();
      ctx.translate(wx(mx), wz(mz));
      ctx.beginPath();
      ctx.arc(0, 0, 5.5 + pulse * 3.2, 0, TAU);
      ctx.fillStyle = m.color || 'rgba(255, 190, 60, 0.35)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, 3.4, 0, TAU);
      ctx.fillStyle = m.core || '#ffc93d';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.restore();
    }

    // 人物当前位置箭头（朝向按世界坐标）
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(Math.PI - heading);
    const s = Math.max(5.5, size * 0.045);
    ctx.beginPath();
    ctx.arc(0, 0, s * 1.5, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.3);
    ctx.lineTo(s * 0.98, s * 0.95);
    ctx.lineTo(0, s * 0.42);
    ctx.lineTo(-s * 0.98, s * 0.95);
    ctx.closePath();
    ctx.fillStyle = '#ff8a2b';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.restore();

    // 指南针（全图北朝上，固定在顶部）
    const nx = half;
    const ny = 13;
    ctx.beginPath();
    ctx.arc(nx, ny, 7.6, 0, TAU);
    ctx.fillStyle = 'rgba(40, 50, 78, 0.82)';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', nx, ny + 0.5);

    // 内描边
    ctx.beginPath();
    ctx.arc(half, half, half - 1, 0, TAU);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.stroke();
    ctx.restore();
  }
}
