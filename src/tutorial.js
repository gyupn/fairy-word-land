// 首次进入世界的 3 步新手引导：推摇杆走路 → 点物品听英语 → 双击人物聊天
export class Tutorial {
  /**
   * @param {object} deps { world, avatar, camera, ui, computePointer, finishTutorial }
   */
  constructor(deps) {
    this.d = deps;
    this.active = false;
    this.step = 0;
    this.moved = 0;
    this.targetItem = null;
  }

  /** 只有全新玩家（没有学习记录且未完成过引导）才启动 */
  startIfNeeded(done, learnedCount) {
    if (done || learnedCount > 0) return false;
    this.start();
    return true;
  }

  start() {
    this.active = true;
    this.step = 1;
    this.moved = 0;
    this._render();
  }

  _pickItem(pred) {
    const items = this.d.world.items.filter((it) => pred(it) && it.data.word !== 'water');
    if (!items.length) return null;
    const pos = this.d.avatar.position;
    const cam = this.d.camera;
    let best = null;
    let bestScore = Infinity;
    for (const it of items) {
      const dist = Math.hypot(it.baseX - pos.x, it.baseZ - pos.z);
      const v = it.center.clone().project(cam);
      const onScreen = v.z < 1 && v.z > -1 && Math.abs(v.x) < 0.8 && Math.abs(v.y) < 0.72;
      let score = dist;
      if (onScreen) score -= 16;
      if (dist < 2.5) score += 8;
      if (score < bestScore) {
        bestScore = score;
        best = it;
      }
    }
    return best;
  }

  _render() {
    const ui = this.d.ui;
    if (this.step === 1) {
      this.targetItem = null;
      ui.showTutorial(1, '推一推左下角的小摇杆，带我走一走～', { hand: true });
    } else if (this.step === 2) {
      this.targetItem = this._pickItem((it) => it.data.word === 'tree') || this._pickItem(() => true);
      const name = this.targetItem ? this.targetItem.data.zh : '物品';
      ui.showTutorial(2, `点一点${name}，听听它怎么说英语！`, { hand: false });
    } else if (this.step === 3) {
      this.targetItem = this._pickItem((it) => it.data.kind === 'npc');
      const name = this.targetItem ? this.targetItem.data.zh : '人物';
      ui.showTutorial(3, `双击${name}，和 TA 聊聊天！`, { hand: false });
    }
  }

  _next() {
    if (this.step >= 3) {
      this.finish(false);
      return;
    }
    this.step++;
    this.moved = 0;
    this._render();
  }

  onMove(dx, dz) {
    if (!this.active || this.step !== 1) return;
    this.moved += Math.hypot(dx, dz);
    if (this.moved > 2.2) this._next();
  }

  onItemTap() {
    if (this.active && this.step === 2) this._next();
  }

  onDialogue() {
    if (this.active && this.step === 3) this._next();
  }

  finish(skipped) {
    if (!this.active) return;
    this.active = false;
    this.targetItem = null;
    this.d.ui.hideTutorial();
    this.d.ui.setPointer(null);
    this.d.finishTutorial(skipped);
  }

  skip() {
    this.finish(true);
  }

  update() {
    if (!this.active) return;
    if (this.step === 1 || !this.targetItem) {
      this.d.ui.setPointer(null);
      return;
    }
    this.d.ui.setPointer(this.d.computePointer(this.targetItem, this.d.pointerSafe()));
  }
}
