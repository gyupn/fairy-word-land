// 玩家角色：外观重建、行走/待机/欢呼动画
import * as THREE from 'three';
import { addBlobShadow, damp } from './core.js';
import { buildPerson, DEFAULT_AVATAR } from './person.js';

export class Avatar {
  constructor(scene) {
    this.root = new THREE.Group();
    this.root.name = 'avatarRoot';
    this.visual = new THREE.Group();
    this.root.add(this.visual);
    scene.add(this.root);

    this.radius = 0.42;
    this.height = 1.96;
    this.walkPhase = 0;
    this.walkAmt = 0; // 0 待机 → 1 行走
    this.jumpT = -1;
    this.cheerT = -1;
    this.heading = Math.PI; // 初始面向 -Z（北）
    this.root.rotation.y = this.heading;
    this.model = null;
    this.parts = null;

    addBlobShadow(this.root, 0.62, 0.04, 0.5);

    this.setConfig(DEFAULT_AVATAR);
  }

  setConfig(cfg) {
    if (this.model) {
      this.visual.remove(this.model);
    }
    const built = buildPerson(cfg);
    this.model = built.group;
    this.parts = built.parts;
    this.visual.add(this.model);
    this.config = built.config;
    // 出场小弹跳
    this.popT = 0;
  }

  get position() {
    return this.root.position;
  }

  setPosition(x, z) {
    this.root.position.set(x, 0, z);
  }

  /** 朝向某个世界坐标点（平滑） */
  faceTo(x, z) {
    const dx = x - this.root.position.x;
    const dz = z - this.root.position.z;
    if (dx * dx + dz * dz > 0.01) this.targetHeading = Math.atan2(dx, dz);
  }

  cheer() {
    if (this.jumpT < 0) this.jumpT = 0;
  }

  /**
   * @param {number} dt
   * @param {number} t 总时间
   * @param {{vx:number, vz:number, moving:boolean, speed:number}} motion
   */
  update(dt, t, motion) {
    const { vx, vz, moving, speed } = motion;
    // 朝向
    if (moving && (Math.abs(vx) + Math.abs(vz)) > 0.01) {
      this.targetHeading = Math.atan2(vx, vz);
    }
    if (this.targetHeading !== undefined) {
      let diff = this.targetHeading - this.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.heading += diff * (1 - Math.exp(-12 * dt));
    }
    this.root.rotation.y = this.heading;

    // 行走权重
    this.walkAmt = damp(this.walkAmt, moving ? Math.min(1, speed / 3.2) : 0, 10, dt);
    this.walkPhase += dt * (4.5 + speed * 1.55) * (moving ? 1 : 0);

    const p = this.parts;
    if (!p) return;

    const w = this.walkAmt;
    const s = Math.sin(this.walkPhase);
    const s2 = Math.sin(this.walkPhase * 2);

    // 跳跃（点击物品时的开心跳）
    let jumpY = 0;
    let armUp = 0;
    if (this.jumpT >= 0) {
      this.jumpT += dt;
      const jp = this.jumpT / 0.6;
      if (jp >= 1) this.jumpT = -1;
      else {
        jumpY = Math.sin(jp * Math.PI) * 0.5;
        armUp = Math.sin(jp * Math.PI);
      }
    }

    // 出场缩放弹跳
    let pop = 0;
    if (this.popT !== undefined && this.popT < 1) {
      this.popT += dt * 2.4;
      pop = Math.max(0, 1 - this.popT);
      pop = Math.sin(pop * Math.PI) * 0.12;
    }

    // 腿
    p.legL.rotation.x = s * 0.72 * w;
    p.legR.rotation.x = -s * 0.72 * w;
    // 手臂
    const idleArm = Math.sin(t * 2.1) * 0.06;
    p.armL.rotation.x = -s * 0.62 * w + idleArm * (1 - w) - armUp * 2.3;
    p.armR.rotation.x = s * 0.62 * w + idleArm * (1 - w) - armUp * 2.3;
    p.armL.rotation.z = 0.16 + armUp * 0.35;
    p.armR.rotation.z = -0.16 - armUp * 0.35;
    // 身体起伏
    const bob = Math.abs(s2) * 0.055 * w;
    const idleBob = Math.sin(t * 2.2) * 0.014 * (1 - w);
    this.visual.position.y = bob + idleBob + jumpY;
    this.visual.scale.set(1 + pop, 1 - pop * 0.6, 1 + pop);
    // 身体前倾 + 轻微左右摆动
    p.torso.rotation.x = 0.07 * w;
    p.torso.rotation.z = s * 0.035 * w;
    // 头部
    p.head.rotation.z = Math.sin(t * 1.4) * 0.04 * (1 - w) + s * 0.03 * w;
    p.head.rotation.x = -0.05 * w - armUp * 0.12;
    // 跳跃时收起双腿
    if (armUp > 0.01) {
      p.legL.rotation.x = -0.35 * armUp;
      p.legR.rotation.x = 0.35 * armUp;
    }
  }
}
