// A* 网格寻路：在圆形障碍构成的世界里绕开树木、房屋、人物等，让"点哪走哪"真正可达
export class NavGrid {
  /**
   * @param {number|{minX:number,maxX:number,minZ:number,maxZ:number}} bounds 可活动范围：圆形半径，或矩形边界（室内）
   * @param {{x:number,z:number,r:number}[]} colliders 圆形障碍
   * @param {number} cell 网格边长（米）
   * @param {{walls?:{minX:number,maxX:number,minZ:number,maxZ:number}[], inflate?:number}} opts walls: 轴对齐墙体矩形；inflate: 障碍膨胀（角色半径 + 余量）
   */
  constructor(bounds, colliders, cell = 1.0, opts = {}) {
    this.bounds = bounds;
    this.cell = cell;
    this.rect = typeof bounds === 'object' && bounds !== null ? bounds : null;
    this.walls = opts.walls || [];
    const inflate = opts.inflate ?? 0.55; // 角色半径 + 余量
    const ext = this.rect
      ? Math.max(Math.abs(this.rect.minX), Math.abs(this.rect.maxX), Math.abs(this.rect.minZ), Math.abs(this.rect.maxZ))
      : bounds;
    this.half = Math.ceil(ext / cell) + 1;
    this.size = this.half * 2 + 1;
    this.blocked = new Uint8Array(this.size * this.size);
    for (const c of colliders) {
      const r = c.r + inflate;
      const minX = Math.floor((c.x - r) / cell);
      const maxX = Math.ceil((c.x + r) / cell);
      const minZ = Math.floor((c.z - r) / cell);
      const maxZ = Math.ceil((c.z + r) / cell);
      for (let gx = minX; gx <= maxX; gx++) {
        for (let gz = minZ; gz <= maxZ; gz++) {
          if (!this._inGrid(gx, gz)) continue;
          if (Math.hypot(gx * cell - c.x, gz * cell - c.z) <= r) this.blocked[this._idx(gx, gz)] = 1;
        }
      }
    }
    // 墙体（轴对齐矩形）：格心到矩形的距离 <= inflate 时不可走
    for (const w of this.walls) {
      const minX = Math.floor((w.minX - inflate) / cell);
      const maxX = Math.ceil((w.maxX + inflate) / cell);
      const minZ = Math.floor((w.minZ - inflate) / cell);
      const maxZ = Math.ceil((w.maxZ + inflate) / cell);
      for (let gx = minX; gx <= maxX; gx++) {
        for (let gz = minZ; gz <= maxZ; gz++) {
          if (!this._inGrid(gx, gz)) continue;
          const wx = gx * cell;
          const wz = gz * cell;
          const nx = Math.max(w.minX, Math.min(wx, w.maxX));
          const nz = Math.max(w.minZ, Math.min(wz, w.maxZ));
          if (Math.hypot(wx - nx, wz - nz) <= inflate) this.blocked[this._idx(gx, gz)] = 1;
        }
      }
    }
    // 边界外不可走
    for (let gx = -this.half; gx <= this.half; gx++) {
      for (let gz = -this.half; gz <= this.half; gz++) {
        const wx = gx * cell;
        const wz = gz * cell;
        let out;
        if (this.rect) {
          out = wx < this.rect.minX + 0.05 || wx > this.rect.maxX - 0.05 || wz < this.rect.minZ + 0.05 || wz > this.rect.maxZ - 0.05;
        } else {
          out = Math.hypot(wx, wz) > bounds - 0.4;
        }
        if (out) this.blocked[this._idx(gx, gz)] = 1;
      }
    }
  }

  _idx(gx, gz) {
    return (gz + this.half) * this.size + (gx + this.half);
  }

  _inGrid(gx, gz) {
    return gx >= -this.half && gx <= this.half && gz >= -this.half && gz <= this.half;
  }

  isWalkable(wx, wz) {
    const gx = Math.round(wx / this.cell);
    const gz = Math.round(wz / this.cell);
    if (!this._inGrid(gx, gz)) return false;
    return this.blocked[this._idx(gx, gz)] === 0;
  }

  /** 找最近的可通行格（由近及远环形搜索） */
  _nearestWalkable(gx, gz) {
    if (this._inGrid(gx, gz) && !this.blocked[this._idx(gx, gz)]) return [gx, gz];
    for (let r = 1; r <= 8; r++) {
      let best = null;
      let bestD = Infinity;
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
          const nx = gx + dx;
          const nz = gz + dz;
          if (!this._inGrid(nx, nz) || this.blocked[this._idx(nx, nz)]) continue;
          const d = dx * dx + dz * dz;
          if (d < bestD) {
            bestD = d;
            best = [nx, nz];
          }
        }
      }
      if (best) return best;
    }
    return null;
  }

  /** 两点之间是否直线可通行（用于路径拉直） */
  lineClear(x1, z1, x2, z2) {
    const dist = Math.hypot(x2 - x1, z2 - z1);
    const steps = Math.max(1, Math.ceil(dist / (this.cell * 0.35)));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (!this.isWalkable(x1 + (x2 - x1) * t, z1 + (z2 - z1) * t)) return false;
    }
    return true;
  }

  /**
   * 寻路：返回世界坐标路点数组（不含起点，含终点）；不可达返回 []
   */
  findPath(sx, sz, tx, tz) {
    const cell = this.cell;
    const s = this._nearestWalkable(Math.round(sx / cell), Math.round(sz / cell));
    const t = this._nearestWalkable(Math.round(tx / cell), Math.round(tz / cell));
    if (!s || !t) return [];
    const tWalk = this.isWalkable(tx, tz);
    const goalX = tWalk ? tx : t[0] * cell;
    const goalZ = tWalk ? tz : t[1] * cell;
    if (s[0] === t[0] && s[1] === t[1]) return [{ x: goalX, z: goalZ }];

    const size = this.size;
    const N = size * size;
    const gScore = new Float32Array(N).fill(Infinity);
    const fScore = new Float32Array(N).fill(Infinity);
    const came = new Int32Array(N).fill(-1);
    const closed = new Uint8Array(N);
    const startI = (s[1] + this.half) * size + (s[0] + this.half);
    const goalI = (t[1] + this.half) * size + (t[0] + this.half);
    const h = (gx, gz) => {
      const dx = Math.abs(gx - t[0]);
      const dz = Math.abs(gz - t[1]);
      return dx + dz + (Math.SQRT2 - 2) * Math.min(dx, dz);
    };
    gScore[startI] = 0;
    fScore[startI] = h(s[0], s[1]);

    // 二叉堆
    const heap = [startI];
    const push = (i) => {
      heap.push(i);
      let c = heap.length - 1;
      while (c > 0) {
        const p = (c - 1) >> 1;
        if (fScore[heap[p]] <= fScore[heap[c]]) break;
        [heap[p], heap[c]] = [heap[c], heap[p]];
        c = p;
      }
    };
    const pop = () => {
      const top = heap[0];
      const last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        let p = 0;
        for (;;) {
          const l = p * 2 + 1;
          const r = l + 1;
          let m = p;
          if (l < heap.length && fScore[heap[l]] < fScore[heap[m]]) m = l;
          if (r < heap.length && fScore[heap[r]] < fScore[heap[m]]) m = r;
          if (m === p) break;
          [heap[p], heap[m]] = [heap[m], heap[p]];
          p = m;
        }
      }
      return top;
    };

    const dirs = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2],
    ];
    let found = false;
    let guard = 0;
    while (heap.length && guard++ < 30000) {
      const cur = pop();
      if (closed[cur]) continue;
      closed[cur] = 1;
      if (cur === goalI) {
        found = true;
        break;
      }
      const cgx = (cur % size) - this.half;
      const cgz = Math.floor(cur / size) - this.half;
      for (const [dx, dz, cost] of dirs) {
        const nx = cgx + dx;
        const nz = cgz + dz;
        if (!this._inGrid(nx, nz)) continue;
        const ni = (nz + this.half) * size + (nx + this.half);
        if (closed[ni] || this.blocked[ni]) continue;
        if (dx !== 0 && dz !== 0) {
          // 禁止贴角穿越
          if (this.blocked[(cgz + this.half) * size + (nx + this.half)]) continue;
          if (this.blocked[(nz + this.half) * size + (cgx + this.half)]) continue;
        }
        const ng = gScore[cur] + cost;
        if (ng < gScore[ni]) {
          gScore[ni] = ng;
          fScore[ni] = ng + h(nx, nz);
          came[ni] = cur;
          push(ni);
        }
      }
    }
    if (!found) return [];
    const pts = [];
    let cur = goalI;
    while (cur !== -1 && cur !== startI) {
      pts.push({ x: ((cur % size) - this.half) * cell, z: (Math.floor(cur / size) - this.half) * cell });
      cur = came[cur];
    }
    pts.reverse();
    // 路径拉直：从锚点出发，尽可能直接跳到最远的可见路点
    const out = [];
    let anchorX = sx;
    let anchorZ = sz;
    let i = 0;
    while (i < pts.length) {
      let j = pts.length - 1;
      while (j > i && !this.lineClear(anchorX, anchorZ, pts[j].x, pts[j].z)) j--;
      out.push(pts[j]);
      anchorX = pts[j].x;
      anchorZ = pts[j].z;
      i = j + 1;
    }
    if (out.length) out[out.length - 1] = { x: goalX, z: goalZ };
    return out;
  }
}
