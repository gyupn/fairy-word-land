// 入口：渲染器、状态机、输入、拾取发音、角色预览与主循环
import * as THREE from 'three';
import { buildWorld } from './world.js';
import { Avatar } from './avatar.js';
import { audio } from './audio.js';
import { UI } from './ui.js';
import { ITEMS, DIALOGUES } from './layout.js';
import { INTERIORS, INTERIOR_ITEMS, TOWN_PORTAL_DEFS } from './interior/index.js';
import { buildInteriorWorld } from './interior/world.js';
import { buildPerson, DEFAULT_AVATAR, SKINS, HAIR_COLORS, HAIR_STYLES, SHIRT_COLORS, PANTS_COLORS, HATS, HAT_COLORS } from './person.js';
import { Quest } from './quest.js';
import { Tutorial } from './tutorial.js';
import { NavGrid } from './nav.js';
import { Minimap } from './minimap.js';
import { Review } from './review.js';
import { QUIZZES } from './quizzes.js';
import { OUTDOOR_ZONES } from './zones.js';
import { getShareUrl, detectSharePlatform, buildShareCard, loadShareImage } from './share.js';
import { clamp, damp, makeRng } from './core.js';

const SPAWN = { x: 0, z: 8.6 };
const STORAGE_KEY = 'fairy-word-land-v1';
const SPEED = 5.0;
const AVATAR_RADIUS = 0.4;

// ------------------------------------------------------------ 全局
let renderer, scene, camera, world, avatar;
let ui;
let quest = null;
let tutorial = null;
let state = 'loading'; // loading | home | creator | world
let goReset = true; // 点"出发"时是否回到出生点
let lastTime = 0;
let elapsed = 0;

const camPos = new THREE.Vector3(0, 12, 26);
const camLook = new THREE.Vector3(0, 2, 0);
const camOffset = new THREE.Vector3(0, 9.2, 12.6);
let camFov = 48;
// 视角控制：camYaw 为绕人物的水平偏航角（0 = 默认人物前方视角），camPitch 为俯仰角（越大越俯视）。
// 屏幕右侧滑动同时控制左右与上下视角（360° 水平 + 俯仰自由查看），松手后保持当前视角不变。
const CAM_ROT_PER_PX = 0.0085;   // 横向：每像素拖动对应的弧度（约 740px 转一整圈 360°）
const CAM_PITCH_PER_PX = 0.0048; // 纵向：每像素拖动对应的俯仰弧度（约 250px 从最低到最高）
let camPitchMin = 0.26;          // 最低俯仰约 15°（接近平视）
let camPitchMax = 1.40;          // 最高俯仰约 80°（接近俯视）
let camYaw = 0;
let camYawTarget = 0;
let camPitch = 0;        // 当前俯仰角（弧度）
let camPitchTarget = 0;  // 目标俯仰角
let camPitchBase = 0;    // 默认越肩视角的俯仰角（横竖屏不同）
let camPitchTouched = false; // 用户是否手动调过俯仰（切换横竖屏时决定是否沿用默认值）
let camRadius = 0;       // 相机到人物的轨道半径（横竖屏不同）
let camDrag = null;      // { id, lastX, lastY, startX, startY, moved, threshold }
let camHintShown = false;
let camResetOn = false;  // “视角回正”按钮当前是否处于高亮（视角偏离默认）状态
let minimap = null;
let review = null;
// 视角缩放 / 避障（第二批）：双指捏合缩放 + 相机落入树冠/房屋时自动拉近
let camZoomMin = 0.55;           // 最近：约 8.5 米
let camZoomMax = 1.55;           // 最远：约 24 米
let camMinDist = 5.0;            // 避障拉近的最小距离
let camProfile = null;           // 当前场景的相机参数（室外 / 室内不同）
let camSnap = false;             // 切换场景后下一帧相机直接到位（避免跨场景飞行）
// 多场景：室外童话世界 town + 室内温馨小屋 home（懒构建并缓存）
let townWorld = null;
const interiorWorlds = new Map();
let sceneId = 'town';
let outdoorSnapshot = null;      // 进入室内前的室外站位/视角，出门时原样恢复
let activePortal = null;         // 当前靠近的传送门（靠近门时显示「进屋 / 出门」按钮）
let transitioning = false;       // 场景切换中（忽略输入，防止连点）
let camZoom = 1;
let camZoomTarget = 1;
let camDist = 0;                 // 当前有效轨道半径（含缩放与避障）
let camBlockers = [];            // 高大遮挡物 { x, z, r, top }
let pinch = null;                // { ids:[a,b], dist0, zoom0 }
const canvasTouches = new Map(); // 画布上的触摸指针（用于双指捏合）
// 视角手势提示只首次展示（localStorage 记忆），之后靠右侧把手提示
const CAM_HINT_KEY = 'fairy-word-land-cam-hint';
let camHintSeen = false;
try { camHintSeen = localStorage.getItem(CAM_HINT_KEY) === '1'; } catch (e) { /* ignore */ }

// 人物双击对话
const lastNpcTap = { id: null, t: 0 };
const dialogueIndex = new Map();
let npcHintShown = false;

// 动态分辨率（帧率过低时自动降低渲染倍率，保证流畅）
let dprSteps = [];
let dprIdx = 0;
let perfAcc = 0;
let perfFrames = 0;
let perfCooldown = 0;
let perfGood = 0;
let lastFps = 60;
let perfHudEl = null;
let perfHudAcc = 0;
const DEBUG_PERF = /[?&]debug=1/.test(window.location.search);

// 输入
const keys = new Set();
const joy = { x: 0, y: 0 };
let walkPath = null; // A* 寻路路点数组
let walkIdx = 0;
let nav = null;
let stuckAcc = 0;
let stuckX = 0;
let stuckZ = 0;
let stuckCount = 0;
const velocity = { x: 0, z: 0 };
let speedNow = 0;

// 存档
const saved = loadSave();
let avatarCfg = { ...DEFAULT_AVATAR, ...(saved.avatar || {}) };
const learned = new Set(Array.isArray(saved.learned) ? saved.learned : []);
const settings = { voice: true, music: true, sfx: true, lowPower: false, rate: 'slow', ...(saved.settings || {}) };
// 听音找物：间隔重复进度 + 引导完成标记
const progress = saved.progress && typeof saved.progress === 'object' ? saved.progress : {};
let tutorialDone = !!saved.tutorialDone;
// P1 状态：学习统计、语速、家长门禁、跟读录音、对话袋
const stats = normalizeStats(saved.stats);
let wordRate = settings.rate === 'normal' ? 'normal' : 'slow';
let gateUnlocked = false;
let gateAnswer = 0;
let recorder = null;
let recPending = false; // 正在申请麦克风 / 启动录音中（B8：防重复点击并发创建多个录音）
let lastRecordingUrl = null;
let playRecAudio = null;
const dialogueBag = new Map();

// 单词表（去重）
const wordMap = new Map();
for (const d of [...ITEMS, ...INTERIOR_ITEMS]) {
  if (!wordMap.has(d.word)) {
    wordMap.set(d.word, { word: d.word, zh: d.zh, emoji: d.emoji, cat: d.cat, tts: d.tts || d.word });
  }
}
const ALL_WORDS = [...wordMap.values()];

function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) || {};
  } catch (e) { /* ignore */ }
  return {};
}
function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ avatar: avatarCfg, learned: [...learned], settings, progress, tutorialDone, stats }));
  } catch (e) { /* ignore */ }
}

function pickPixelRatio() {
  const dpr = window.devicePixelRatio || 1;
  const px = window.innerWidth * window.innerHeight * dpr * dpr;
  // 超高分辨率屏幕（如大平板、4K）适当降低渲染倍率，保证流畅
  if (px > 8.5e6) return Math.min(dpr, 1.25);
  if (px > 4.2e6) return Math.min(dpr, 1.5);
  return Math.min(dpr, 2);
}

// ------------------------------------------------------------ 学习统计（家长报告用）
function todayKey(ts = Date.now()) {
  const d = new Date(ts);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function normalizeStats(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  return {
    days: s.days && typeof s.days === 'object' ? s.days : {},
    wordTaps: s.wordTaps && typeof s.wordTaps === 'object' ? s.wordTaps : {},
    streak: Number(s.streak) || 0,
    lastDay: typeof s.lastDay === 'string' ? s.lastDay : '',
  };
}

function ensureTodayStats() {
  const key = todayKey();
  if (!stats.days[key]) stats.days[key] = { ms: 0, taps: 0 };
  if (stats.lastDay !== key) {
    const y = new Date();
    y.setDate(y.getDate() - 1);
    stats.streak = stats.lastDay === todayKey(y.getTime()) ? (stats.streak || 0) + 1 : 1;
    stats.lastDay = key;
    persist();
  }
}

function addTapStats(word) {
  const key = todayKey();
  if (!stats.days[key]) stats.days[key] = { ms: 0, taps: 0 };
  stats.days[key].taps = (stats.days[key].taps || 0) + 1;
  stats.wordTaps[word] = (stats.wordTaps[word] || 0) + 1;
}

function addTimeStats(ms) {
  const key = todayKey();
  if (!stats.days[key]) stats.days[key] = { ms: 0, taps: 0 };
  stats.days[key].ms = (stats.days[key].ms || 0) + ms;
}

function buildReportData() {
  const now = new Date();
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = todayKey(d.getTime());
    const rec = stats.days[key] || { ms: 0, taps: 0 };
    days.push({ key, label: `${d.getMonth() + 1}/${d.getDate()}`, ms: rec.ms || 0, taps: rec.taps || 0, isToday: i === 0 });
  }
  const weekMs = days.reduce((n, d) => n + d.ms, 0);
  const totalTaps = Object.values(stats.days).reduce((n, d) => n + (d.taps || 0), 0);
  const wordInfo = (w) => ALL_WORDS.find((x) => x.word === w) || { word: w, zh: '', emoji: '📘' };
  const topWords = Object.entries(stats.wordTaps)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([w, count]) => {
      const info = wordInfo(w);
      return { word: w, zh: info.zh, emoji: info.emoji, count };
    });
  // 建议复习：到期复习 > 答错较多 > 很久没读
  const nowMs = Date.now();
  const rev = [];
  for (const w of learned) {
    const p = progress[w] || {};
    const info = wordInfo(w);
    if (p.due && p.due <= nowMs) rev.push({ word: w, zh: info.zh, emoji: info.emoji, reason: '到期复习', pri: 0, due: p.due });
    else if ((p.wrong || 0) > (p.right || 0) && (p.wrong || 0) > 0) rev.push({ word: w, zh: info.zh, emoji: info.emoji, reason: '答错较多', pri: 1, due: p.due || 0 });
    else if (p.last && nowMs - p.last > 3 * 24 * 3600 * 1000) rev.push({ word: w, zh: info.zh, emoji: info.emoji, reason: '很久没读', pri: 2, due: p.last });
  }
  rev.sort((a, b) => a.pri - b.pri || a.due - b.due);
  const review = rev.slice(0, 5).map(({ word, zh, emoji, reason }) => ({ word, zh, emoji, reason }));
  // 错词本：答错过的词按错误次数从多到少（再看答对次数少、最久没练的）
  const weak = [];
  for (const w of Object.keys(progress)) {
    const p = progress[w] || {};
    const wrong = p.wrong || 0;
    if (wrong > 0) {
      const info = wordInfo(w);
      weak.push({ word: w, zh: info.zh, emoji: info.emoji, wrong, right: p.right || 0, last: p.last || 0 });
    }
  }
  weak.sort((a, b) => b.wrong - a.wrong || a.right - b.right || a.last - b.last);
  const weakWords = weak.slice(0, 5).map(({ word, zh, emoji, wrong }) => ({ word, zh, emoji, wrong }));
  return {
    learned: learned.size,
    total: ALL_WORDS.length,
    days,
    weekMs,
    weekMin: Math.round(weekMs / 60000),
    totalTaps,
    streak: stats.streak || 0,
    topWords,
    review,
    weak: weakWords,
    rangeLabel: `${days[0].label} - ${days[6].label}`,
  };
}

// ------------------------------------------------------------ 多场景：室内外切换 / 传送门 / 相机参数
/** 物品所属场地/房间名（用于任务条提示“去 XX 找一找”） */
function zoneNameAt(x, z) {
  if (!world) return '';
  if (world.kind === 'interior') {
    const r = ((world.layout && world.layout.rooms) || []).find((rm) => x >= rm.minX && x <= rm.maxX && z >= rm.minZ && z <= rm.maxZ);
    return r ? r.name : '';
  }
  let best = null;
  let bd = Infinity;
  for (const zn of OUTDOOR_ZONES) {
    const d = zn.r
      ? Math.max(0, Math.hypot(x - zn.x, z - zn.z) - zn.r)
      : Math.max(0, Math.hypot((x - zn.x) / zn.rx, (z - zn.z) / zn.rz) - 1) * Math.min(zn.rx, zn.rz);
    if (d < bd) { bd = d; best = zn; }
  }
  return best && bd <= 2.5 ? best.name : '';
}

function zoneNameOf(item) {
  if (!item || !world) return '';
  return zoneNameAt(item.baseX, item.baseZ);
}

// 当前所在房间 / 场地小标签（节流刷新，切换场景时重置）
let roomTagName = null;
let roomTagAt = 0;
function resetRoomTag() { roomTagName = null; roomTagAt = 0; }
function updateRoomTag(x, z) {
  // 按真实时间节流（低帧率下 dt 被截断时也能及时刷新）
  const now = performance.now();
  if (now - roomTagAt < 200) return;
  roomTagAt = now;
  const nm = zoneNameAt(x, z);
  if (nm === roomTagName) return;
  roomTagName = nm;
  const el = document.getElementById('roomTag');
  if (!el) return;
  el.textContent = nm ? `${world && world.kind === 'interior' ? '🏠' : '📍'} ${nm}` : '';
  el.classList.toggle('hidden', !nm);
}

/** 计算物品的拾取数据（中心、半径、命中球、顶部高度）与相机遮挡物 */
function prepareWorldItems(w) {
  const box = new THREE.Box3();
  const sphere = new THREE.Sphere();
  for (const it of w.items) {
    box.setFromObject(it.obj);
    it.center = new THREE.Vector3();
    box.getCenter(it.center);
    box.getBoundingSphere(sphere);
    it.center.y = Math.max(it.center.y, it.baseY + 0.3);
    it.radius = Math.max(0.35, sphere.radius);
    it.topY = box.max.y;
    // 解析拾取用的命中球：小物品给一个下限半径，大物品限制上限避免遮挡邻近物品
    it.hitCenter = it.center.clone();
    it.hitRadius = it.data.pickRadius || clamp(it.radius * 0.82, 0.62, 2.2);
  }
  const interior = w.kind === 'interior';
  // 相机避障用的遮挡物：室外是树冠/房屋，室内是衣柜/冰箱等高家具
  w.blockers = w.items
    .filter((it) => it.data.word !== 'water' && it.data.kind !== 'npc'
      && it.topY >= (interior ? 1.3 : 2.3) && it.radius >= (interior ? 0.45 : 0.6)
      && (!interior || it.data.y === 0)) // 室内只取落地家具，排除画 / 窗 / 毛巾等挂墙小件
    .map((it) => ({ x: it.baseX, z: it.baseZ, r: Math.min(interior ? 1.5 : 3.2, Math.max(0.75, it.radius * 0.8)), top: it.topY }));
}

/** 由室外建筑（小屋 / 商店 / 城堡）的位置与朝向算出门口传送门（配置见 interior/index.js） */
function buildTownPortals(w) {
  const out = [];
  for (const def of TOWN_PORTAL_DEFS) {
    const bld = w.items.find((it) => it.data.word === def.word);
    if (!bld) continue;
    const ry = bld.data.ry || 0;
    const cs = Math.cos(ry);
    const sn = Math.sin(ry);
    const [lx, lz] = def.local;
    const doorX = bld.baseX + lx * cs + lz * sn;
    const doorZ = bld.baseZ - lx * sn + lz * cs;
    // 门朝向（模型局部 +z 旋转后的世界方向），用于出门兜底站位
    const fx = sn;
    const fz = cs;
    out.push({
      id: def.id, scene: def.scene, word: def.word,
      x: doorX, z: doorZ, ry,
      radius: def.radius || 2.8, prompt: def.prompt || '进屋', icon: def.icon || '🚪',
      exit: { x: doorX + fx * (def.exitDist || 4.9), z: doorZ + fz * (def.exitDist || 4.9), heading: ry },
    });
  }
  return out;
}

/** 室外门上的提示标记：地面光圈 + 悬浮 🚪 精灵 */
function addTownPortalMarkers(w) {
  const font = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Segoe UI Symbol", sans-serif';
  for (const p of w.portals) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.7, 0.98, 40),
      new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(p.x, 0.06, p.z);
    ring.renderOrder = 4;
    w.scene.add(ring);
    p.markerRing = ring;
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d');
    ctx.font = `92px ${font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🚪', 64, 68);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    sp.scale.set(0.95, 0.95, 1);
    sp.position.set(p.x, 2.55, p.z);
    w.scene.add(sp);
    p.markerSprite = sp;
  }
}

/** 懒构建室内世界（首次进入时创建，之后缓存复用） */
function ensureInterior(id) {
  if (interiorWorlds.has(id)) return interiorWorlds.get(id);
  const layout = INTERIORS[id];
  if (!layout) return null;
  const w = buildInteriorWorld(layout);
  w.scene.updateMatrixWorld(true); // 先更新世界矩阵，物品中心/命中球才按真实位置计算
  prepareWorldItems(w);
  interiorWorlds.set(id, w);
  return w;
}

/** 按当前场景的相机参数计算基础轨道半径与默认俯仰（室外随横竖屏变化，室内用固定参数） */
function computeBaseCamera() {
  const portrait = window.innerHeight > window.innerWidth;
  const p = camProfile || {};
  if (p.radius) {
    camRadius = portrait && p.radiusPortrait ? p.radiusPortrait : p.radius;
    camPitchBase = p.pitchBase;
    camOffset.set(0, Math.sin(camPitchBase) * camRadius, Math.cos(camPitchBase) * camRadius);
  } else {
    camOffset.set(0, portrait ? 11.2 : 8.8, portrait ? 15.4 : 12.8);
    camPitchBase = Math.atan2(camOffset.y, camOffset.z);
    camRadius = Math.hypot(camOffset.y, camOffset.z);
  }
}

/** 应用场景相机参数：俯仰/缩放范围、基础半径、默认视角 */
function applyCameraProfile(w) {
  const p = (w && w.cameraProfile) || { pitchMin: 0.26, pitchMax: 1.4, zoomMin: 0.55, zoomMax: 1.65, minDist: 5.0 };
  camProfile = p;
  camPitchMin = p.pitchMin;
  camPitchMax = p.pitchMax;
  camZoomMin = p.zoomMin;
  camZoomMax = p.zoomMax;
  camMinDist = p.minDist;
  computeBaseCamera();
  camDist = camRadius;
  camZoom = 1;
  camZoomTarget = 1;
  camPitch = camPitchBase;
  camPitchTarget = camPitchBase;
  camPitchTouched = false;
  camYaw = 0;
  camYawTarget = 0;
  camDrag = null;
}

/** 回到室外世界（从首页/换装重新进入世界时调用） */
function resetToTownWorld() {
  const t = townWorld;
  if (!t) return;
  world = t;
  nav = t.nav || nav;
  camBlockers = t.blockers;
  sceneId = 'town';
  outdoorSnapshot = null;
  activePortal = null;
  resetRoomTag();
  if (ui) ui.hidePortalPrompt();
  if (minimap) minimap.setWorld(t);
  setMinimapExpanded(false);
  scene.add(avatar.root);
  applyCameraProfile(t);
  camSnap = true;
}

/** 从室内直接回到室外（重新装扮 / 返回首页等路径）：恢复到进门前的位置与视角，没有快照则回出生点 */
function leaveInteriorToTown() {
  if (!townWorld || world === townWorld) return;
  const snap = outdoorSnapshot;
  resetToTownWorld();
  if (snap) {
    avatar.setPosition(snap.x, snap.z);
    avatar.heading = snap.heading;
    avatar.targetHeading = snap.heading;
    camYaw = snap.camYaw;
    camYawTarget = snap.camYaw;
    camPitch = snap.camPitch;
    camPitchTarget = snap.camPitch;
    camPitchTouched = snap.camPitchTouched;
    camZoom = snap.camZoom;
    camZoomTarget = snap.camZoom;
    camDist = snap.camDist;
  } else {
    avatar.setPosition(SPAWN.x, SPAWN.z);
    avatar.heading = Math.PI;
    avatar.targetHeading = Math.PI;
  }
  camSnap = true;
  walkPath = null;
  velocity.x = 0;
  velocity.z = 0;
}

/** 点击「进屋 / 出门」按钮或点门：切换场景 */
function usePortal() {
  if (transitioning || !activePortal) return;
  if (tutorial && tutorial.active) return;
  if (recorder && recorder.active) {
    ui.toast('先结束录音再进门吧～', 1600);
    return;
  }
  switchScene(activePortal);
}

/** 场景切换：保存/恢复状态 → 淡出 → 换世界/角色/相机/小地图 → 淡入 */
function switchScene(portal) {
  if (transitioning || !portal) return;
  const from = world;
  const target = portal.scene === 'town' ? townWorld : ensureInterior(portal.scene);
  if (!target || target === from) return;
  transitioning = true;

  // 从室外进室内：保存站位、朝向、视角、缩放，出门时原样恢复
  if (from.kind === 'outdoor' && target.kind === 'interior') {
    outdoorSnapshot = {
      x: avatar.position.x, z: avatar.position.z, heading: avatar.heading,
      camYaw, camPitch, camZoom, camDist, camPitchTouched,
    };
  }
  walkPath = null;
  velocity.x = 0;
  velocity.z = 0;
  keys.clear();
  joy.x = 0;
  joy.y = 0;
  if (quest && quest.active) quest.pause();
  if (review && review.active) review.stop(true);
  audio.stopSpeak();
  audio.playDoor();
  ui.hidePortalPrompt();
  activePortal = null;

  const toInterior = target.kind === 'interior';
  const fade = document.getElementById('sceneFade');
  const fIcon = document.getElementById('sceneFadeIcon');
  const fText = document.getElementById('sceneFadeText');
  if (fIcon) fIcon.textContent = toInterior ? '🏠' : '🌳';
  if (fText) fText.textContent = toInterior ? '进屋啦…' : '回到童话世界…';
  if (fade) fade.classList.add('show');

  setTimeout(() => {
    // 切换世界引用
    world = target;
    nav = target.nav || nav;
    camBlockers = target.blockers;
    sceneId = target.id;
    resetRoomTag();
    if (minimap) minimap.setWorld(target);
    setMinimapExpanded(false);
    (target.scene || scene).add(avatar.root);
    applyCameraProfile(target);
    if (toInterior) {
      // 通知 Service Worker 优先补齐室内音频缓存（首访未预缓存的室内单词/题目音频）
      try { if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({ type: 'WARM_INDOOR', scene: target.id }); } catch (e) { /* ignore */ }
      const sp = target.layout.spawn;
      avatar.setPosition(sp.x, sp.z);
      avatar.heading = sp.heading;
      avatar.targetHeading = sp.heading;
    } else {
      const snap = outdoorSnapshot;
      outdoorSnapshot = null;
      if (snap) {
        avatar.setPosition(snap.x, snap.z);
        avatar.heading = snap.heading;
        avatar.targetHeading = snap.heading;
        camYaw = snap.camYaw;
        camYawTarget = snap.camYaw;
        camPitch = snap.camPitch;
        camPitchTarget = snap.camPitch;
        camPitchTouched = snap.camPitchTouched;
        camZoom = snap.camZoom;
        camZoomTarget = snap.camZoom;
        camDist = snap.camDist;
      } else if (portal.exit) {
        avatar.setPosition(portal.exit.x, portal.exit.z);
        avatar.heading = portal.exit.heading;
        avatar.targetHeading = portal.exit.heading;
      } else {
        avatar.setPosition(SPAWN.x, SPAWN.z);
        avatar.heading = Math.PI;
        avatar.targetHeading = Math.PI;
      }
    }
    camSnap = true; // 下一帧相机直接到位（遮罩期间完成切换，避免跨场景飞行）
    if (toInterior) {
      ui.setHint('🏠 到家啦！点一点家里的物品听英语，走到门口可以出去', 9000);
    } else {
      ui.setHint('🌳 回到童话世界啦，继续探险吧！', 5000);
    }
    // 任务：进屋时暂停、出门时恢复；若任务是在室内新开的，出门后把目标换到室外
    if (quest && quest.active) {
      if (target.kind === 'outdoor' && quest._paused) quest.resume();
      else if (!quest._paused) quest.ensureTargetInScene();
    }
    setTimeout(() => {
      if (fade) fade.classList.remove('show');
      transitioning = false;
    }, 240);
  }, 260);
}

/** 每帧检查是否靠近传送门：显示/隐藏「进屋 / 出门」按钮，并驱动门口标记呼吸动画 */
function updatePortalPrompt() {
  if (!world || !world.portals || !world.portals.length || transitioning || state !== 'world') {
    if (activePortal) {
      activePortal = null;
      ui.hidePortalPrompt();
    }
    return;
  }
  let near = null;
  const dialogOpen = document.body.classList.contains('dlg-open');
  if (!(tutorial && tutorial.active) && !(review && review.active) && !isSheetOpen() && !dialogOpen) {
    let best = Infinity;
    for (const p of world.portals) {
      const d = Math.hypot(avatar.position.x - p.x, avatar.position.z - p.z);
      if (d <= p.radius && d < best) {
        best = d;
        near = p;
      }
    }
  }
  if (near !== activePortal) {
    activePortal = near;
    if (near) ui.showPortalPrompt(near);
    else ui.hidePortalPrompt();
  }
  for (const p of world.portals) {
    if (p.markerRing) {
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.6);
      p.markerRing.material.opacity = 0.42 + pulse * 0.36;
      p.markerRing.scale.setScalar(0.92 + pulse * 0.1);
    }
    if (p.markerSprite) p.markerSprite.position.y = 2.55 + Math.sin(elapsed * 2.2) * 0.06;
  }
}

// ------------------------------------------------------------ 初始化
function init() {
  const canvas = document.getElementById('scene');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(pickPixelRatio());
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  buildDprSteps();
  // WebGL 上下文丢失 / 恢复兜底
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (ui) ui.showGLError('画面暂时走丢了', '别担心，点一下下面的按钮就能回来。', '😢');
  }, false);
  canvas.addEventListener('webglcontextrestored', () => {
    if (ui) ui.hideGLError();
  }, false);

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 480);

  world = buildWorld(scene);
  world.id = 'town';
  world.kind = 'outdoor';
  world.scene = scene;
  world.mapSpec = { type: 'outdoor' };
  world.cameraProfile = { radius: 0, pitchMin: 0.26, pitchMax: 1.40, zoomMin: 0.55, zoomMax: 1.65, minDist: 5.0 };
  world.portals = buildTownPortals(world);
  townWorld = world;
  nav = new NavGrid(world.bounds, world.colliders, 1.0);
  world.nav = nav; // 关键：场景切换/回室外时 nav = target.nav 需要室外世界也带 nav（否则出门后点地寻路失效）
  avatar = new Avatar(scene);
  avatar.setConfig(avatarCfg);
  avatar.setPosition(SPAWN.x, SPAWN.z);
  avatar.heading = Math.PI;
  avatar.targetHeading = Math.PI;
  const mmCanvas = document.getElementById('minimapCanvas');
  if (mmCanvas) minimap = new Minimap(mmCanvas, world);

  // 预计算物品中心、半径与命中球（室外世界），并准备相机遮挡物
  scene.updateMatrixWorld(true);
  prepareWorldItems(world);
  camBlockers = world.blockers;
  addTownPortalMarkers(world);
  applyCameraProfile(world);

  // 预览场景
  initPreview();

  // 音频设置
  audio.setVoiceEnabled(settings.voice);
  audio.setSfxEnabled(settings.sfx);
  audio.musicOn = settings.music;

  ui = new UI(handlers);
  ui.setStars(learned.size);
  ui.updateHome(learned.size);
  ui.setRate(wordRate);
  audio.onSpeakingChange = (on) => ui.setSpeaking(on);
  const defaultVoiceNote = '单词发音由设备自带的英语语音合成提供。';
  ui.setVoiceNote(defaultVoiceNote);
  if (!audio.voiceSupported) {
    ui.setVoiceNote('当前浏览器不支持语音朗读，仍可看图认识单词。建议使用 Chrome / Edge / Safari 打开。');
  } else {
    audio.onVoicesReady = () => ui.setVoiceNote(defaultVoiceNote);
    if (!audio.enVoice) {
      // 语音列表可能稍后才加载
      setTimeout(() => {
        if (!audio.enVoice) ui.setVoiceNote('暂未检测到英语语音包，将使用系统默认语音朗读；可在系统设置中安装英语语音。');
      }, 2500);
    }
  }

  // 听音找物任务 + 新手引导
  quest = new Quest({
    get world() { return world; }, // 场景切换后自动指向当前世界
    avatar, camera, ui, learned, progress, words: ALL_WORDS,
    persist,
    toast: (t, ms) => ui.toast(t, ms),
    computePointer,
    pointerSafe,
    zoneName: (item) => zoneNameOf(item),
    addLearned(word, item) {
      if (!learned.has(word)) {
        learned.add(word);
        ui.setStars(learned.size);
        persist();
        ui.refreshCollection();
      }
    },
  });
  tutorial = new Tutorial({
    get world() { return world; },
    avatar, camera, ui, computePointer, pointerSafe,
    finishTutorial(skipped) {
      tutorialDone = true;
      persist();
      ui.setHint('点右下角 🎯 听音找物，双击人物聊聊天', 9000);
      setTimeout(() => {
        if (state === 'world' && !quest.active && !(review && review.active)) quest.start();
      }, skipped ? 500 : 1100);
    },
  });

  // 复习卡（听音选图，间隔重复）
  review = new Review({
    ui, words: ALL_WORDS, learned, progress, persist,
    toast: (t, ms) => ui.toast(t, ms),
    addLearned(word) {
      if (!learned.has(word)) {
        learned.add(word);
        ui.setStars(learned.size);
        persist();
        ui.refreshCollection();
      }
    },
  });

  bindGlobalEvents();
  onResize();
  lastTime = performance.now();
  requestAnimationFrame(loop);
}

// ------------------------------------------------------------ 角色预览
let pv = null;
function initPreview() {
  const canvas = document.getElementById('avatarCanvas');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const sc = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60);

  sc.add(new THREE.HemisphereLight(0xffffff, 0xd8c8f0, 1.55));
  const dl = new THREE.DirectionalLight(0xfff2dd, 1.9);
  dl.position.set(3, 6, 6);
  sc.add(dl);
  const rim = new THREE.DirectionalLight(0xbfe4ff, 0.7);
  rim.position.set(-4, 3, -4);
  sc.add(rim);

  // 小舞台
  const stageMat = new THREE.MeshLambertMaterial({ color: 0xffe2b8 });
  const stage = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.12, 0.18, 44), stageMat);
  stage.position.y = -0.09;
  sc.add(stage);
  const rimMesh = new THREE.Mesh(new THREE.TorusGeometry(1.07, 0.055, 10, 48), new THREE.MeshLambertMaterial({ color: 0xffffff }));
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = 0.0;
  sc.add(rimMesh);
  // 脚下的柔和光圈
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(1.0, 40),
    new THREE.MeshBasicMaterial({ color: 0xfff6e0, transparent: true, opacity: 0.55 })
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.005;
  sc.add(disc);

  const built = buildPerson(avatarCfg);
  sc.add(built.group);

  pv = {
    renderer: r, scene: sc, cam, model: built.group, parts: built.parts,
    cfg: { ...avatarCfg }, popT: 1,
  };
  fitPreview();
}

function rebuildPreview(cfg) {
  if (!pv) return;
  pv.scene.remove(pv.model);
  const built = buildPerson(cfg);
  pv.model = built.group;
  pv.parts = built.parts;
  pv.cfg = { ...cfg };
  pv.popT = 0;
  pv.scene.add(pv.model);
}

function fitPreview() {
  if (!pv) return;
  const canvas = pv.renderer.domElement;
  const w = Math.max(1, canvas.clientWidth);
  const h = Math.max(1, canvas.clientHeight);
  pv.renderer.setSize(w, h, false);
  const aspect = w / h;
  pv.cam.aspect = aspect;
  const fov = 30;
  const vFov = THREE.MathUtils.degToRad(fov);
  const distV = 1.92 / Math.tan(vFov / 2);
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
  const distH = 1.05 / Math.tan(hFov / 2);
  const dist = Math.max(distV, distH);
  pv.cam.position.set(0, 1.3, dist);
  pv.cam.lookAt(0, 0.92, 0);
  pv.cam.updateProjectionMatrix();
}

function updatePreview(dt, t) {
  if (!pv) return;
  const { model, parts } = pv;
  // 轻微左右转动展示全身
  model.rotation.y = 0.12 + Math.sin(t * 0.8) * 0.38;
  // 待机呼吸 + 摆手
  const bob = Math.sin(t * 2.2) * 0.015;
  model.position.y = bob;
  parts.armL.rotation.x = Math.sin(t * 2.1) * 0.12;
  parts.armR.rotation.x = -Math.sin(t * 2.1) * 0.12;
  parts.armL.rotation.z = 0.2 + Math.sin(t * 2.1) * 0.05;
  parts.armR.rotation.z = -0.2 - Math.sin(t * 2.1) * 0.05;
  parts.head.rotation.z = Math.sin(t * 1.3) * 0.05;
  parts.head.rotation.y = Math.sin(t * 0.7) * 0.08;
  // 切换选项时的小弹跳
  if (pv.popT < 1) {
    pv.popT = Math.min(1, pv.popT + dt * 3.2);
    const s = Math.sin(pv.popT * Math.PI) * 0.1;
    model.scale.set(1 + s, 1 - s * 0.5, 1 + s);
  } else {
    model.scale.set(1, 1, 1);
  }
  pv.renderer.render(pv.scene, pv.cam);
}

// ------------------------------------------------------------ 界面回调
const handlers = {
  start() {
    audio.unlock();
    audio.playTap();
    goReset = true;
    enterCreator();
  },
  backHome() {
    audio.playBack();
    leaveInteriorToTown();
    goReset = true;
    state = 'home';
    ui.updateHome(learned.size);
    ui.showScreen('home');
    setTimeout(() => maybeShowInstallTip(), 400);
  },
  go() {
    audio.unlock();
    audio.playTap();
    avatarCfg = { ...ui.avatarCfg };
    persist();
    enterWorld(goReset);
  },
  bloop() { audio.playBloop(); },
  tap() { audio.playTap(); },
  avatarChange(cfg) {
    avatarCfg = { ...cfg };
    rebuildPreview(cfg);
    persist();
  },
  canJoystick() {
    if (state !== 'world' || isSheetOpen()) return false;
    if (review && review.active) return false; // 复习时先专注答题
    const done = document.getElementById('questDone');
    if (done && !done.classList.contains('hidden')) return false;
    const gate = document.getElementById('gate');
    if (gate && !gate.classList.contains('hidden')) return false;
    return true;
  },
  hitTestAt(x, y) {
    return hitTestAt(x, y);
  },
  joystick(x, y) {
    joy.x = x;
    joy.y = y;
    if (Math.abs(x) + Math.abs(y) > 0.01) walkPath = null;
  },
  repeat() {
    const w = ui._lastWord;
    if (!w) return;
    audio.playPop();
    speakWordAudio(w.word, w.tts);
    ui.ringSpeaker();
  },
  spellWord() {
    const w = ui._lastWord;
    if (!w) return;
    audio.stopSpeak();
    audio.speakSpelling(w.word, { rate: wordRate });
    ui.ringSpeaker();
  },
  toggleRate() {
    wordRate = wordRate === 'slow' ? 'normal' : 'slow';
    settings.rate = wordRate;
    ui.setRate(wordRate);
    persist();
    audio.playPop();
    const w = ui._lastWord;
    if (w) {
      speakWordAudio(w.word, w.tts);
      ui.ringSpeaker();
    }
    ui.toast(wordRate === 'normal' ? '🐰 已切换为正常语速' : '🐢 已切换为慢速朗读', 1500);
  },
  recordWord() {
    startRecording('word');
  },
  recordDialogue() {
    startRecording('dialogue');
  },
  stopRecording() {
    stopRecording();
  },
  answerQuiz(i) {
    answerQuiz(i);
  },
  repeatDialogue() {
    const d = ui._lastDialogue;
    if (!d) return;
    audio.playPop();
    const key = d.key || { type: 'dialogue', word: d.word, index: d.index };
    audio.speak(d.tts, { rate: 0.82, pitch: 1.12, key });
    ui.ringDialogue();
  },
  openCollection() {
    if (review && review.active) review.stop(true);
    audio.playTap();
    ui.openCollection(ALL_WORDS, learned, (w) => speakWord(w));
  },
  startReview() {
    if (!review) return;
    if (tutorial && tutorial.active) tutorial.skip();
    if (review.active) {
      review.stop();
      audio.playBack();
      return;
    }
    if (quest && quest.active) quest.stop(true);
    ui.hideQuestDone();
    if (review.start()) {
      audio.playTap();
      ui.hideHint();
    }
  },
  repeatReview() {
    if (review) review.repeat();
  },
  closeReview() {
    if (review) review.stop();
    audio.playBack();
  },
  speakWord(w) {
    audio.playPop();
    speakWordAudio(w.word, w.tts);
    ui.showWord(w);
  },
  resetCam() {
    resetCamView();
    audio.playPop();
  },
  usePortal() {
    usePortal();
  },
  resetPos() {
    if (world && world.kind === 'interior' && world.layout && world.layout.spawn) {
      // 在屋里：回到玄关出生点
      const sp = world.layout.spawn;
      avatar.setPosition(sp.x, sp.z);
      avatar.heading = sp.heading;
      avatar.targetHeading = sp.heading;
    } else {
      avatar.setPosition(SPAWN.x, SPAWN.z);
      avatar.heading = Math.PI;
      avatar.targetHeading = Math.PI;
    }
    walkPath = null;
    velocity.x = 0;
    velocity.z = 0;
    audio.playPop();
    ui.toast('已经回到起点啦！');
  },
  editAvatar() {
    // 若在室内，先回到室外世界（并恢复到进门前的位置），再进入装扮页
    leaveInteriorToTown();
    goReset = false;
    enterCreator();
  },
  openSettings() {
    requestSettings();
  },
  gatePick(i) {
    const g = ui._gate;
    if (!g) return;
    if (g.options[i] === gateAnswer) {
      gateUnlocked = true;
      ui.hideGate();
      audio.playStar();
      openParentCenter();
    } else {
      ui.markGateWrong(i);
      audio.playBack();
      ui.toast('答案不对哦，请家长再算一算', 1600);
    }
  },
  cancelGate() {
    ui.hideGate();
    audio.playBack();
  },
  sheetClosed(id) {
    if (id === 'settings') gateUnlocked = false;
  },
  shareReport() {
    shareReport();
  },
  openShare() {
    openShare();
  },
  sendShare() {
    sendShare();
  },
  saveShare() {
    saveShare();
  },
  copyShare() {
    copyShareLink();
  },
  setLowPower(v) {
    settings.lowPower = !!v;
    persist();
    ui.toast(v ? '🔋 已开启省电模式（30 帧）' : '已关闭省电模式', 1500);
  },
  reloadApp() {
    try { location.reload(); } catch (e) { /* ignore */ }
  },
  repeatQuest() {
    if (quest) quest.repeat();
  },
  closeQuest() {
    if (quest) quest.stop();
    audio.playBack();
  },
  toggleQuest() {
    if (!quest) return;
    if (quest.active) {
      quest.stop();
      audio.playBack();
    } else {
      if (review && review.active) review.stop(true);
      quest.start();
      audio.playTap();
    }
  },
  questAgain() {
    ui.hideQuestDone();
    if (review && review.active) review.stop(true);
    if (quest) quest.start();
    audio.playTap();
  },
  closeQuestDone() {
    ui.hideQuestDone();
    audio.playTap();
  },
  skipTutorial() {
    if (tutorial) tutorial.skip();
  },
  install() {
    if (!installPrompt) return;
    const p = installPrompt;
    installPrompt = null;
    try {
      p.prompt();
      if (p.userChoice && p.userChoice.then) p.userChoice.then(() => {});
    } catch (e) { /* ignore */ }
    ui.hideInstallTip();
  },
  closeInstallTip() {
    ui.hideInstallTip();
    try { localStorage.setItem(INSTALL_TIP_KEY, '1'); } catch (e) { /* ignore */ }
  },
  clearWords() {
    learned.clear();
    for (const k of Object.keys(progress)) delete progress[k];
    persist();
    ui.setStars(0);
    ui.refreshCollection();
    ui.toast('单词本已经清空，重新出发吧！');
    audio.playBack();
  },
  setVoice(v) {
    settings.voice = v;
    audio.setVoiceEnabled(v);
    persist();
    if (v) audio.speak('Hello');
  },
  setMusic(v) {
    settings.music = v;
    audio.setMusicEnabled(v);
    persist();
  },
  setSfx(v) {
    settings.sfx = v;
    audio.setSfxEnabled(v);
    persist();
    if (v) audio.playPop();
  },
};

// ------------------------------------------------------------ 状态切换
function enterCreator() {
  state = 'creator';
  ui.setAvatarConfig(avatarCfg);
  ui.showScreen('creator');
  // 等布局完成再适配预览尺寸
  requestAnimationFrame(() => {
    fitPreview();
    rebuildPreview(avatarCfg);
  });
}

function enterWorld(resetPos) {
  // 若当前在室内，先切回室外世界（回到首页 / 换装再出发都从童话世界开始）
  if (world !== townWorld) resetToTownWorld();
  state = 'world';
  ensureTodayStats();
  ui.setRate(wordRate);
  ui.showScreen('world');
  avatar.setConfig(avatarCfg);
  if (resetPos) {
    avatar.setPosition(SPAWN.x, SPAWN.z);
    avatar.heading = Math.PI;
    avatar.targetHeading = Math.PI;
    walkPath = null;
    velocity.x = 0;
    velocity.z = 0;
    // 相机从当前位置平滑飞到角色身后
    camPos.copy(camera.position);
    camLook.set(SPAWN.x, 1.4, SPAWN.z - 2);
  }
  // 每次进入世界都回到默认视角（人物前方、默认俯仰）
  camYaw = 0;
  camYawTarget = 0;
  camPitch = camPitchBase;
  camPitchTarget = camPitchBase;
  camPitchTouched = false;
  camDrag = null;
  camZoom = 1;
  camZoomTarget = 1;
  camDist = camRadius;
  pinch = null;
  canvasTouches.clear();
  document.body.classList.remove('cam-dragging');
  camResetOn = false;
  const resetBtn = document.getElementById('btnCamReset');
  if (resetBtn) resetBtn.classList.remove('on');
  ui.setStars(learned.size);
  if (quest) quest.stop(true);
  if (review) review.stop(true);
  const started = tutorial ? tutorial.startIfNeeded(tutorialDone, learned.size) : false;
  if (started) {
    ui.hideHint();
  } else {
    ui.setHint(learned.size === 0 ? '拖动摇杆走路，点物品听英语，双击人物聊聊天' : '点物品听英语，双击人物聊聊天，点右下角 🎯 听音找物', 9000);
  }
  if (window.innerWidth < 700 && window.innerHeight > window.innerWidth) {
    ui.showRotateTip(3600);
  }
  if (!audio.voiceSupported) {
    ui.toast('当前浏览器不支持语音朗读，可看图学习单词', 3200);
  }
  if (!camHintShown && !camHintSeen) ui.showCamHint(6500);
  if (settings.music) audio.startMusic();
  runLaunchAction();
}

// ------------------------------------------------------------ 输入与拾取
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const tmpV = new THREE.Vector3();
const activePointers = new Map();

function bindGlobalEvents() {
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', () => setTimeout(onResize, 250));
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    keys.add(e.key.toLowerCase());
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault();
    if (state !== 'world') return;
    // 快捷操作
    const k = e.key.toLowerCase();
    if (k === 'b') handlers.openCollection();
    if (k === 'escape') {
      ui.closeSheet('collection');
      ui.closeSheet('settings');
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => { keys.clear(); joy.x = 0; joy.y = 0; camDrag = null; pinch = null; canvasTouches.clear(); activePointers.clear(); document.body.classList.remove('cam-dragging'); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });

  const canvas = document.getElementById('scene');
  // 画布按 pointerId 跟踪多个指针：支持一手摇杆 + 一手点物品，或两指同时点击
  canvas.addEventListener('pointerdown', (e) => {
    if (state !== 'world') return;
    // B10：捕获指针，手指移出画布/窗口后松手也能收到 pointerup，不残留状态
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    // U3：双指捏合缩放（两指都在画布上时进入缩放，取消点击与旋转）
    if (e.pointerType === 'touch') {
      canvasTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (canvasTouches.size === 2 && !isSheetOpen()) {
        const pts = [...canvasTouches.entries()];
        const dist0 = Math.hypot(pts[0][1].x - pts[1][1].x, pts[0][1].y - pts[1][1].y);
        if (dist0 > 24) {
          // 先记为“待定捏合”：两指没明显张开/合拢就抬起时仍按两次点击处理（不丢双指点击物品）
          pinch = { ids: [pts[0][0], pts[1][0]], dist0, zoom0: camZoomTarget, active: false };
          camDrag = null;
          document.body.classList.remove('cam-dragging');
          // 第二根手指也登记为点击候选：两指没明显移动就抬起时仍按两次点击处理（P1-12）
          activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp || performance.now(), tol: 14 });
          return;
        }
      }
    }
    const w = window.innerWidth;
    // 屏幕右侧：按住滑动旋转视角。按在物品上时给更大的容差（20px），孩子手抖也不会把
    // 一次点物品误判成转视角；空白区域 10px 即可开始旋转（B5）
    const rightSide = camDrag === null && !isSheetOpen() && e.clientX > w * 0.56;
    const onItem = rightSide ? hitTestAt(e.clientX, e.clientY) : false;
    const tol = rightSide ? (onItem ? 20 : 10) : 14;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp || performance.now(), tol });
    if (rightSide) {
      // 从当前目标视角继续累加（不重置目标，快速连续拖动也不会丢失上一次的余量）
      camDrag = { id: e.pointerId, lastX: e.clientX, lastY: e.clientY, startX: e.clientX, startY: e.clientY, moved: false, threshold: tol };
    }
  });
  canvas.addEventListener('pointerup', (e) => {
    const down = activePointers.get(e.pointerId);
    if (!down) return;
    activePointers.delete(e.pointerId);
    const dx = e.clientX - down.x;
    const dy = e.clientY - down.y;
    // 使用事件时间戳判断点击时长与双击间隔，避免主线程卡顿时误判
    const ts = e.timeStamp || performance.now();
    const dt = ts - down.t;
    if (state !== 'world') return;
    // B10：移出视口后松手不算点击
    if (e.clientX < 0 || e.clientY < 0 || e.clientX > window.innerWidth || e.clientY > window.innerHeight) return;
    // 点击容差与视角拖动阈值保持一致（见 pointerdown 的 tol），避免出现“既没点中也没转视角”的空档
    if (Math.hypot(dx, dy) < (down.tol || 14) && dt < 550) {
      handleTap(e.clientX, e.clientY, ts);
    }
  });
  canvas.addEventListener('pointercancel', (e) => { activePointers.delete(e.pointerId); });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // 视角拖动 / 双指缩放：横向 = 左右 360°，纵向 = 上下俯仰（移动超过阈值才算旋转，否则仍按点击处理）
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' && canvasTouches.has(e.pointerId)) {
      canvasTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pinch.ids.includes(e.pointerId)) {
        const a = canvasTouches.get(pinch.ids[0]);
        const b = canvasTouches.get(pinch.ids[1]);
        if (a && b) {
          const dist = Math.max(20, Math.hypot(a.x - b.x, a.y - b.y));
          if (!pinch.active) {
            if (Math.abs(dist - pinch.dist0) <= 16) return; // 还没明显捏合/张开：仍可能是双指点击
            pinch.active = true;
            for (const id of pinch.ids) activePointers.delete(id); // 确认是缩放：取消点击
          }
          camZoomTarget = clamp(pinch.zoom0 * (dist / pinch.dist0), camZoomMin, camZoomMax);
        }
        return;
      }
    }
    if (!camDrag || e.pointerId !== camDrag.id) return;
    const dx = e.clientX - camDrag.lastX;
    const dy = e.clientY - camDrag.lastY;
    camDrag.lastX = e.clientX;
    camDrag.lastY = e.clientY;
    if (!camDrag.moved) {
      if (Math.hypot(e.clientX - camDrag.startX, e.clientY - camDrag.startY) <= (camDrag.threshold || 10)) return;
      camDrag.moved = true;
      activePointers.delete(e.pointerId); // 旋转手势不再触发点击 / 点地行走
      document.body.classList.add('cam-dragging'); // U2：拖动时右侧把手高亮
      if (!camHintShown) {
        camHintShown = true;
        camHintSeen = true;
        try { localStorage.setItem(CAM_HINT_KEY, '1'); } catch (err) { /* ignore */ }
        ui.hideCamHint();
      }
    }
    if (dx) {
      camYawTarget -= dx * CAM_ROT_PER_PX;
      // 归一到 [-π, π]，可连续 360° 旋转
      if (camYawTarget > Math.PI) camYawTarget -= Math.PI * 2;
      else if (camYawTarget < -Math.PI) camYawTarget += Math.PI * 2;
    }
    if (dy) {
      // 向上滑 → 镜头抬高、更俯视；向下滑 → 镜头放低、更平视
      camPitchTarget = clamp(camPitchTarget - dy * CAM_PITCH_PER_PX, camPitchMin, camPitchMax);
      camPitchTouched = true;
    }
  });
  const endPointer = (e) => {
    if (e && e.pointerType === 'touch') {
      canvasTouches.delete(e.pointerId);
      if (pinch && pinch.ids.includes(e.pointerId)) pinch = null;
    }
    if (!camDrag) return;
    if (e && e.pointerId !== undefined && e.pointerId !== camDrag.id) return;
    // 松开手指：保持拖动到的视角（目标角保留，阻尼继续收敛到该视角，不再自动回正）
    camDrag = null;
    document.body.classList.remove('cam-dragging');
  };
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);

  // 视角回正：小地图右下角按钮，或双击小地图（U1）
  const resetBtn = document.getElementById('btnCamReset');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      resetCamView();
      audio.playPop();
    });
  }
  const mmEl = document.getElementById('minimap');
  if (mmEl) {
    let lastTap = 0;
    let tapTimer = null;
    mmEl.addEventListener('pointerup', () => {
      const now = performance.now();
      if (now - lastTap < 380) {
        // 双击小地图：视角回正（并收起全图）
        clearTimeout(tapTimer);
        lastTap = 0;
        setMinimapExpanded(false);
        resetCamView();
        audio.playPop();
      } else {
        lastTap = now;
        // 单击小地图：展开 / 收起全图总览（延迟 300ms 判定，避免与双击冲突）
        clearTimeout(tapTimer);
        tapTimer = setTimeout(() => { toggleMinimap(); }, 300);
      }
    });
  }
}

/** 展开 / 收起小地图全图总览 */
function setMinimapExpanded(v) {
  if (!minimap) return;
  v = !!v;
  if (minimap.expanded !== v) minimap.setExpanded(v);
  // DOM 始终同步：切换场景时 minimap.setWorld 已把 expanded 复位，不能因此跳过类名清理
  const wrap = document.querySelector('.minimap-wrap');
  if (wrap) wrap.classList.toggle('expanded', v);
  const el = document.getElementById('minimap');
  if (el) el.setAttribute('aria-label', v ? '地图全图（点击收起）' : '地图总览（点击展开全图）');
}

function toggleMinimap() {
  if (!minimap) return;
  setMinimapExpanded(!minimap.expanded);
  audio.playTap();
}

/** 视角回正：水平转回人物前方（0），俯仰回到当前屏幕方向的默认角，平滑过渡 */
function resetCamView() {
  camYawTarget = 0;
  camPitchTarget = camPitchBase;
  camPitchTouched = false;
  camZoomTarget = 1;
  camDrag = null;
}

function buildDprSteps(keepIndex = false) {
  const max = pickPixelRatio();
  const set = new Set([max]);
  for (const v of [1.5, 1.25, 1.0, 0.85]) {
    if (v < max - 0.01) set.add(v);
  }
  dprSteps = [...set].sort((a, b) => b - a);
  // 首次初始化归零；窗口尺寸变化（手机地址栏收放、横竖屏切换）时保留已适配的档位，
  // 避免卡顿设备每次 resize 都被拉回最高分辨率重新掉帧（B4）
  if (keepIndex) dprIdx = clamp(dprIdx, 0, dprSteps.length - 1);
  else dprIdx = 0;
}

function applyDpr() {
  const dpr = dprSteps[dprIdx] ?? 1;
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
}

function onResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  buildDprSteps(true);
  applyDpr();
  camera.aspect = w / h;
  const portrait = h > w;
  const prevRadius = camRadius;
  computeBaseCamera();
  // 首次初始化或横竖屏切换（基础半径变化）时，有效轨道半径同步到新基础值
  if (!camDist || Math.abs(prevRadius - camRadius) > 0.5) camDist = camRadius;
  // 没有手动调过俯仰时跟随屏幕方向使用默认俯仰；调过则保留并夹到合法范围
  if (!camPitchTouched) {
    camPitch = camPitchBase;
    camPitchTarget = camPitchBase;
  } else {
    camPitch = clamp(camPitch, camPitchMin, camPitchMax);
    camPitchTarget = clamp(camPitchTarget, camPitchMin, camPitchMax);
  }
  camFov = portrait ? 52 : 48;
  camera.fov = camFov;
  camera.updateProjectionMatrix();
  fitPreview();
}

function findOwner(obj) {
  let o = obj;
  while (o) {
    if (o.userData && o.userData.owner) return o.userData.owner;
    if (o.userData && o.userData.item) return o.userData.item;
    o = o.parent;
  }
  return null;
}

/** 命中球拾取：把物品的命中球投影到屏幕，点击点落在球内时取"最接近球心"的物品（对小花、食物等小物品更友好） */
function findHitBySpheres(cx, cy, opts = {}) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const focal = h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  let best = null;
  let bestScore = Infinity;
  let bestDist = Infinity;
  for (const it of world.items) {
    if (it.data.word === 'water' || !it.holder.visible) continue;
    // 区域型目标（如沙滩）单独一轮：只有没点中任何具体物品时才生效，避免抢走贝壳等小物品的点击
    const isArea = !!it.data.pickRadius;
    if (opts.onlyArea ? !isArea : isArea) continue;
    const c = it.hitCenter || it.center;
    if (!c) continue;
    tmpV.copy(c).project(camera);
    if (tmpV.z > 1 || tmpV.z < -1) continue;
    const sx = (tmpV.x * 0.5 + 0.5) * w;
    const sy = (-tmpV.y * 0.5 + 0.5) * h;
    const distCam = camera.position.distanceTo(c);
    if (distCam > 46) continue;
    const rpx = ((it.hitRadius || 0.62) / distCam) * focal;
    const d = Math.hypot(sx - cx, sy - cy);
    if (d > rpx) continue;
    const score = d / rpx; // 0 表示正对球心
    // 球心投影几乎重合时（贴墙叠放的窗帘/窗户、浴帘/淋浴等），优先更靠近相机的物品
    const closerTie = Math.abs(score - bestScore) <= 0.12 && distCam < bestDist - 0.25;
    if (score < bestScore - 0.12 || closerTie || (score < bestScore && bestScore - score > 0.12)) {
      bestScore = score;
      bestDist = distCam;
      best = it;
    }
  }
  return best;
}

/** 仅做命中测试（不触发动作）：供浮动摇杆判断按下的位置是否点在物品上 */
function hitTestAt(cx, cy) {
  ndc.set((cx / window.innerWidth) * 2 - 1, -(cy / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(world.holderRoot.children, true);
  for (const hit of hits) {
    const it = findOwner(hit.object);
    if (!it || !it.holder.visible) continue;
    return true;
  }
  return !!findHitBySpheres(cx, cy);
}

/** 屏幕空间容错：找点击点附近最近的物品（水与超大物体不参与） */
function findNearestOnScreen(cx, cy) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const focal = h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  let best = null;
  let bestScore = Infinity;
  for (const it of world.items) {
    if (it.data.word === 'water' || it.data.pickRadius || !it.holder.visible) continue;
    const c = it.center;
    // 只考虑相机前方的物体
    tmpV.copy(c).project(camera);
    if (tmpV.z > 1 || tmpV.z < -1) continue;
    const sx = (tmpV.x * 0.5 + 0.5) * w;
    const sy = (-tmpV.y * 0.5 + 0.5) * h;
    const distCam = camera.position.distanceTo(c);
    if (distCam > 34) continue;
    const rpx = Math.max(clamp((it.radius / distCam) * focal, 26, 58), it.data.hitR || 0);
    // 点击点到物品中心的像素距离
    const d = Math.hypot(sx - cx, sy - cy);
    // 用"超出半径"的量评分，越小越优先
    const score = d - rpx;
    if (score < 0 && score < bestScore) {
      bestScore = score;
      best = it;
    }
  }
  return best;
}

function handleTap(cx, cy, ts) {
  // 场景切换过程中、复习答题中：忽略场景点击（避免误读词、误走路或打断复习语音）
  if (transitioning) return;
  if (review && review.active) return;
  ndc.set((cx / window.innerWidth) * 2 - 1, -(cy / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(world.holderRoot.children, true);
  let item = null;
  for (const hit of hits) {
    const it = findOwner(hit.object);
    if (!it || !it.holder.visible) continue;
    if (it.data.word === 'water') {
      if (!item) item = it; // 水面作为兜底
      continue;
    }
    item = it;
    break;
  }
  if (!item) item = findHitBySpheres(cx, cy);
  // 区域型目标（如沙滩）：只有在没点中任何具体物品时才生效
  if (!item) item = findHitBySpheres(cx, cy, { onlyArea: true });
  if (!item) item = findNearestOnScreen(cx, cy);
  // 靠近门时：没点中物品（或室外点中房子）且点在门附近（屏幕 85px 内）→ 进屋 / 出门
  // 先判物品再判门：避免室内点门垫/门口小物品被传送门抢走（B1）
  if (activePortal && (!item || (world.kind === 'outdoor' && item.data.word === activePortal.word))) {
    const p = activePortal;
    tmpV.set(p.x, 1.2, p.z).project(camera);
    if (tmpV.z < 1 && tmpV.z > -1) {
      const sx = (tmpV.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-tmpV.y * 0.5 + 0.5) * window.innerHeight;
      if (Math.hypot(sx - cx, sy - cy) < 85) {
        usePortal();
        return;
      }
    }
  }
  if (item) {
    activateItem(item, ts);
  } else {
    // 点空地：走过去
    const hit = raycaster.ray.intersectPlane(groundPlane, tmpV);
    if (hit) {
      if (world.bounds && typeof world.bounds === 'object') {
        // 室内：点在墙里/屋外（不属于任何房间）时忽略，避免角色贴墙走到屋外边界（B13）
        const rooms = (world.layout && world.layout.rooms) || null;
        if (rooms && !rooms.some((r) => tmpV.x >= r.minX - 0.05 && tmpV.x <= r.maxX + 0.05 && tmpV.z >= r.minZ - 0.05 && tmpV.z <= r.maxZ + 0.05)) return;
        // 室内：目标点夹在房间内
        tmpV.x = clamp(tmpV.x, world.bounds.minX + 0.55, world.bounds.maxX - 0.55);
        tmpV.z = clamp(tmpV.z, world.bounds.minZ + 0.55, world.bounds.maxZ - 0.55);
      } else {
        const r = Math.hypot(tmpV.x, tmpV.z);
        const lim = world.bounds - 0.4;
        if (r > lim) {
          tmpV.x *= lim / r;
          tmpV.z *= lim / r;
        }
      }
      // A* 寻路：绕开障碍走到目标点
      if (nav) {
        const path = nav.findPath(avatar.position.x, avatar.position.z, tmpV.x, tmpV.z);
        if (path.length) {
          walkPath = path;
          walkIdx = 0;
          stuckCount = 0;
          stuckAcc = 0;
          stuckX = avatar.position.x;
          stuckZ = avatar.position.z;
        }
      }
    }
  }
}

function speakWordAudio(word, tts) {
  const normal = wordRate === 'normal';
  audio.speak(tts || word, { rate: normal ? 0.85 : 0.7, pitch: normal ? 1.1 : 1.18, key: { type: 'word', word, rate: wordRate } });
}

function activateItem(item, ts) {
  const d = item.data;
  const now = ts ?? performance.now();
  // 人物：短时间内再次点击同一人物 → 触发场景对话。
  // 双击窗口 620ms；另外若该人物的单词卡还在屏幕上（3.8s 内），再点一次也视为想聊天，
  // 这样低龄宝宝手速慢、或设备偶尔卡顿时也能顺利触发。
  if (d.kind === 'npc') {
    const card = document.getElementById('wordCard');
    const sameCardShowing = !!(ui._lastWord && ui._lastWord.word === d.word && card.classList.contains('show'));
    if (lastNpcTap.id === d.id && (now - lastNpcTap.t < 620 || sameCardShowing)) {
      lastNpcTap.id = null;
      lastNpcTap.t = 0;
      startDialogue(item);
      return;
    }
    lastNpcTap.id = d.id;
    lastNpcTap.t = now;
  }
  const first = !learned.has(d.word);
  world.pulseItem(item);
  audio.playPop();
  avatar.faceTo(item.baseX, item.baseZ);
  avatar.cheer();

  if (first) {
    learned.add(d.word);
    ui.setStars(learned.size);
    setTimeout(() => audio.playStar(), 260);
    persist();
  }
  addTapStats(d.word);
  speakWordAudio(d.word, d.tts);
  ui.showWord({ word: d.word, zh: d.zh, emoji: d.emoji, cat: d.cat, tts: d.tts || d.word });
  if (first) {
    ui.toast(`⭐ 收集到新单词：${d.word} · ${d.zh}`, 1700);
  } else if (d.kind === 'npc' && !npcHintShown) {
    // 首次单击人物后，提示可以双击聊天
    npcHintShown = true;
    setTimeout(() => {
      if (state === 'world' && lastNpcTap.id === d.id) {
        ui.toast(`再点一下 ${d.word}，和 ${d.zh} 聊聊天吧！`, 2400);
      }
    }, 650);
  }
  ui.refreshCollection();
  if (tutorial) tutorial.onItemTap(item);
  if (quest) quest.onItemTapped(item);
}

/** 对话袋：每个 NPC 的 3 条独白 + 1 个问答随机轮换，避免连续重复 */
function nextDialogueEntry(word) {
  let bag = dialogueBag.get(word);
  if (!bag || !bag.length) {
    bag = ['d0', 'd1', 'd2'];
    if (QUIZZES[word]) bag.push('quiz');
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    const last = dialogueBag.get(word + '#last');
    if (bag.length > 1 && bag[0] === last) [bag[0], bag[1]] = [bag[1], bag[0]];
    dialogueBag.set(word, bag);
  }
  const entry = bag.shift();
  dialogueBag.set(word + '#last', entry);
  return entry;
}

/** 双击人物：随机取一条独白或一个问答，弹出并朗读 */
function startDialogue(item) {
  const d = item.data;
  const list = DIALOGUES[d.word];
  if (!list || !list.length) return;
  const pick = nextDialogueEntry(d.word);

  world.pulseItem(item);
  audio.playPop();
  avatar.faceTo(item.baseX, item.baseZ);
  avatar.cheer();
  if (tutorial) tutorial.onDialogue(item);
  if (quest) quest.onDialogue(item);

  if (pick === 'quiz' && QUIZZES[d.word]) {
    startQuiz(item);
    return;
  }
  const idx = parseInt(pick.slice(1), 10) % list.length;
  const line = list[idx];
  const key = { type: 'dialogue', word: d.word, index: idx };
  audio.speak(line.en, { rate: 0.82, pitch: 1.12, key });
  ui.showDialogue({
    emoji: d.emoji, name: d.word, zhName: d.zh,
    en: line.en, zh: line.zh, tts: line.en, word: d.word, index: idx, key, quiz: false,
  });
}

/** 人物提问：显示问题与 2 个回答选项，等宝宝选择 */
function startQuiz(item) {
  const d = item.data;
  const qz = QUIZZES[d.word];
  if (!qz) return;
  const key = { type: 'quiz', word: d.word, part: 'q' };
  audio.speak(qz.q.en, { rate: 0.82, pitch: 1.12, key });
  ui.showDialogue({
    emoji: d.emoji, name: d.word, zhName: d.zh,
    en: qz.q.en, zh: qz.q.zh, tts: qz.q.en, word: d.word, key, quiz: true,
    options: qz.options.map((o) => ({ en: o.en, zh: o.zh })),
  });
}

/** 宝宝选择了回答：先读回答，再读人物的回应 */
function answerQuiz(i) {
  const dlg = ui._lastDialogue;
  if (!dlg || !dlg.quiz || !dlg.options || dlg.answered) return;
  const qz = QUIZZES[dlg.word];
  const opt = qz && qz.options[i];
  if (!opt) return;
  audio.playPop();
  audio.speak(opt.en, { rate: 0.85, pitch: 1.18, key: { type: 'quiz', word: dlg.word, part: `o${i}` } });
  ui.showQuizAnswer({
    option: opt, reply: opt.reply, npc: dlg.word, npcZh: dlg.zhName, emoji: dlg.emoji,
    key: { type: 'quiz', word: dlg.word, part: `r${i}` },
  });
  setTimeout(() => {
    const cur = ui._lastDialogue;
    if (!cur || !cur.answered || cur.word !== dlg.word) return;
    audio.speak(opt.reply.en, { rate: 0.82, pitch: 1.12, key: { type: 'quiz', word: dlg.word, part: `r${i}` } });
  }, 1400);
}

// ------------------------------------------------------------ 家长门禁 / 家长中心 / 分享报告
function requestSettings() {
  if (gateUnlocked) {
    openParentCenter();
    return;
  }
  const a = 5 + Math.floor(Math.random() * 9); // 5 ~ 13
  const b = 3 + Math.floor(Math.random() * 9); // 3 ~ 11
  gateAnswer = a + b;
  const opts = new Set([gateAnswer]);
  let guard = 0;
  while (opts.size < 3 && guard++ < 40) {
    const d = gateAnswer + (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 4));
    if (d > 0 && d !== gateAnswer) opts.add(d);
  }
  const arr = [...opts].sort(() => Math.random() - 0.5);
  ui.showGate(`${a} + ${b} = ?`, arr);
  audio.playTap();
}

function openParentCenter() {
  if (review && review.active) review.stop(true);
  ui.openSettings(
    { voice: settings.voice, music: settings.music, sfx: settings.sfx, lowPower: settings.lowPower },
    buildReportData()
  );
}

/** 分享学习报告：优先系统分享（文件），否则下载 PNG */
async function shareReport() {
  const data = buildReportData();
  const canvas = ui.buildReportCanvas(data);
  const blob = await new Promise((res) => {
    try { canvas.toBlob((b) => res(b), 'image/png'); } catch (e) { res(null); }
  });
  if (!blob) {
    ui.toast('生成报告图片失败', 1600);
    return;
  }
  try {
    const file = new File([blob], '童话英语学习报告.png', { type: 'image/png' });
    // 仅在移动端尝试系统分享（桌面浏览器直接下载 PNG 更可靠）
    const mobile = /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent || '');
    if (mobile && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await Promise.race([
          navigator.share({ files: [file], title: '童话英语乐园 · 学习报告', text: '宝宝的学习报告' }),
          new Promise((_, rej) => setTimeout(() => rej(new Error('share timeout')), 2500)),
        ]);
        ui.toast('📤 学习报告已分享', 1800);
        return;
      } catch (e) { /* 用户取消、超时或不支持 → 继续走下载 */ }
    }
  } catch (e) { /* 文件构造失败 → 走下载 */ }
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '童话英语学习报告.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    ui.toast('📤 学习报告图片已保存', 1800);
  } catch (e) {
    ui.toast('当前环境无法保存图片', 1600);
  }
}

// ------------------------------------------------------------ 分享给朋友（方案 A：分享卡片 + 二维码 + 安装引导）
let shareCanvas = null;
let shareBusy = false;

function canvasToBlob(canvas) {
  return new Promise((res) => {
    try { canvas.toBlob((b) => res(b), 'image/png'); } catch (e) { res(null); }
  });
}

/** 分享弹窗里的“安装到桌面”提示：按当前环境给出不同引导 */
function shareInstallHint() {
  const plat = detectSharePlatform();
  if (isStandalone()) return { mode: 'done', text: '已经安装到桌面啦，直接分享给朋友吧' };
  if (plat.wx) return { mode: 'wx', text: '点右上角 ⋯ → 在浏览器打开，再安装到桌面' };
  if (plat.ios) return { mode: 'ios', text: '点 Safari 底部 分享 按钮 → 添加到主屏幕' };
  if (installPrompt) return { mode: 'prompt', text: '像 App 一样全屏玩，离线也能用' };
  return { mode: 'generic', text: '在浏览器菜单里选「安装应用 / 添加到主屏幕」' };
}

async function openShare() {
  if (shareBusy) return;
  shareBusy = true;
  try {
    audio.playTap();
    const url = getShareUrl();
    const img = await loadShareImage('./assets/share/og-cover.png');
    const items = (townWorld && townWorld.items) || [];
    shareCanvas = await buildShareCard({
      url,
      image: img,
      stats: { words: ALL_WORDS.length, items: items.length, npcs: items.filter((i) => i.data.kind === 'npc').length + Object.values(INTERIORS).reduce((n, l) => n + l.items.filter((d) => d.kind === 'npc').length, 0) },
    });
    ui.openShare(shareCanvas, url, shareInstallHint());
  } catch (e) {
    ui.toast('生成分享图片失败，可以直接复制链接分享', 2000);
  } finally {
    shareBusy = false;
  }
}

async function sendShare() {
  const url = getShareUrl();
  const title = '童话英语乐园 · Fairy Word Land';
  const text = '🌈 3D 互动英语启蒙：点物品说英语、双击人物聊聊天、听音找物复习，手机平板都能玩～';
  const timeout = () => new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('timeout'), { name: 'TimeoutError' })), 2500));
  // 桌面端：直接复制链接（桌面系统分享面板体验差且不一定可用）
  if (!detectSharePlatform().mobile) { await copyShareLink(); return; }
  // 1) 移动端优先分享图片文件
  try {
    if (shareCanvas && navigator.canShare) {
      const blob = await canvasToBlob(shareCanvas);
      if (blob) {
        const file = new File([blob], '童话英语乐园.png', { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await Promise.race([navigator.share({ files: [file], title, text }), timeout()]);
          ui.toast('📤 已分享，谢谢推荐！', 1800);
          return;
        }
      }
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return; // 用户主动取消
  }
  // 2) 分享链接
  try {
    if (navigator.share) {
      await Promise.race([navigator.share({ title, text, url }), timeout()]);
      ui.toast('📤 已分享，谢谢推荐！', 1800);
      return;
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return;
  }
  // 3) 降级：复制链接
  await copyShareLink();
}

async function copyShareLink() {
  const url = getShareUrl();
  let ok = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(url);
      ok = true;
    }
  } catch (e) { /* ignore */ }
  if (!ok) {
    try {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand('copy');
      ta.remove();
    } catch (e) { ok = false; }
  }
  ui.toast(ok ? '🔗 链接已复制，发给朋友吧' : `链接：${url}`, ok ? 1800 : 3200);
  return ok;
}

async function saveShare() {
  if (!shareCanvas) return;
  const blob = await canvasToBlob(shareCanvas);
  if (!blob) { ui.toast('生成图片失败', 1600); return; }
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '童话英语乐园-分享卡片.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    ui.toast('🖼️ 分享图片已保存', 1800);
  } catch (e) {
    ui.toast('当前环境无法保存图片', 1600);
  }
}

// ------------------------------------------------------------ 跟读录音（纯本地，不上传）
async function startRecording(kind) {
  // 正在录音 → 再点一次即停止
  if (recorder && recorder.active) {
    stopRecording();
    return;
  }
  if (recPending) return; // 正在申请麦克风权限/启动录音，忽略重复点击（B8）
  if (playRecAudio) {
    try { playRecAudio.pause(); } catch (e) { /* ignore */ }
    playRecAudio = null;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof window.MediaRecorder === 'undefined') {
    ui.toast('当前环境不支持录音，可以用嘴巴跟着读一读～', 2200);
    return;
  }
  audio.stopSpeak();
  recPending = true; // B8：申请麦克风/启动期间忽略重复点击，避免并发创建多个录音
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    recPending = false;
    ui.toast('没有拿到麦克风权限，请在系统设置里允许后再试', 2400);
    return;
  }
  let mr;
  try {
    mr = new MediaRecorder(stream);
  } catch (e) {
    recPending = false;
    try { stream.getTracks().forEach((t) => t.stop()); } catch (err) { /* ignore */ }
    ui.toast('当前设备无法录音', 2000);
    return;
  }
  const rec = { active: true, mr, stream, chunks: [], timer: null, kind, url: null };
  recorder = rec;
  mr.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) rec.chunks.push(ev.data);
  };
  mr.onstop = () => {
    rec.active = false;
    clearTimeout(rec.timer);
    try { stream.getTracks().forEach((t) => t.stop()); } catch (e) { /* ignore */ }
    if (recorder === rec) recorder = null;
    const blob = rec.chunks.length ? new Blob(rec.chunks, { type: mr.mimeType || 'audio/webm' }) : null;
    if (!blob || blob.size < 200) {
      ui.setRecBar(null);
      return;
    }
    const url = URL.createObjectURL(blob);
    if (lastRecordingUrl) {
      try { URL.revokeObjectURL(lastRecordingUrl); } catch (e) { /* ignore */ }
    }
    lastRecordingUrl = url;
    rec.url = url;
    // 自动回放给宝宝听
    ui.setRecBar('play', '🔊 回放中… 听听你的声音');
    try {
      const a = new Audio(url);
      playRecAudio = a;
      const done = () => {
        if (playRecAudio === a) {
          playRecAudio = null;
          ui.setRecBar(null);
        }
      };
      a.onended = done;
      a.onerror = done;
      a.play().catch(done);
      setTimeout(() => { if (playRecAudio === a && a.paused) done(); }, 7000);
    } catch (e) {
      ui.setRecBar(null);
    }
    ui.toast('🎤 听听你的声音吧！', 1800);
  };
  try {
    mr.start();
  } catch (e) {
    rec.active = false;
    recorder = null;
    recPending = false;
    try { stream.getTracks().forEach((t) => t.stop()); } catch (err) { /* ignore */ }
    ui.toast('录音启动失败，请重试', 1800);
    return;
  }
  recPending = false;
  ui.setRecBar('rec', '🎤 录音中… 对着麦克风读一读');
  // 最长 5 秒自动结束
  rec.timer = setTimeout(() => {
    if (rec.active) stopRecording();
  }, 5000);
}

function stopRecording() {
  if (!recorder || !recorder.active) return;
  try { recorder.mr.stop(); } catch (e) { /* ignore */ }
}

// ------------------------------------------------------------ 世界更新
function isSheetOpen() {
  return !document.getElementById('collection').classList.contains('hidden') || !document.getElementById('settings').classList.contains('hidden') || !document.getElementById('shareSheet').classList.contains('hidden');
}

const ptrV = new THREE.Vector3();
/** 不同屏幕尺寸下方向指针的安全区域（避开任务条、引导气泡、摇杆与按钮） */
function pointerSafe() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (h < 500) return { pad: 44, top: 176, bottom: 112 };
  if (w < 760) return { pad: 48, top: 216, bottom: 200 };
  return { pad: 56, top: 210, bottom: 190 };
}

/** 计算目标物品的方向指示：屏幕内→目标上方跳动箭头；屏幕外→屏幕边缘方向箭头 + 距离 */
function computePointer(item, safe = { pad: 56, top: 120, bottom: 190 }) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const tx = item.baseX;
  const tz = item.baseZ;
  const ty = (item.center ? item.center.y : 1) + 0.4;
  const pos = avatar.position;
  const dist = Math.hypot(tx - pos.x, tz - pos.z);
  ptrV.set(tx, ty, tz).project(camera);
  const sx = (ptrV.x * 0.5 + 0.5) * w;
  const sy = (-ptrV.y * 0.5 + 0.5) * h;
  const inFront = ptrV.z < 1 && ptrV.z > -1;
  const inside = inFront && sx > safe.pad && sx < w - safe.pad && sy > safe.top && sy < h - safe.bottom;
  if (inside) {
    return { x: sx, y: Math.max(safe.top, sy - 70), angle: 90, onTarget: true, dist };
  }
  // 按镜头当前朝向换算屏幕方向：镜头朝前（默认 -Z）时屏幕右 = +X、屏幕上 = -Z
  const dx = tx - camera.position.x;
  const dz = tz - camera.position.z;
  const cyaw = Math.cos(camYaw);
  const syaw = Math.sin(camYaw);
  let rdx = dx * cyaw - dz * syaw;
  let rdz = dx * syaw + dz * cyaw;
  if (!inFront) { rdx = -rdx; rdz = -rdz; }
  const rlen = Math.hypot(rdx, rdz) || 1;
  const ang = Math.atan2(rdx, -rdz);
  const cx = w / 2;
  const cy = (safe.top + (h - safe.bottom)) / 2;
  const dirX = rdx / rlen;
  const dirY = rdz / rlen;
  const minX = safe.pad;
  const maxX = w - safe.pad;
  const minY = safe.top;
  const maxY = h - safe.bottom;
  let tt = Infinity;
  if (dirX > 0.0001) tt = Math.min(tt, (maxX - cx) / dirX);
  if (dirX < -0.0001) tt = Math.min(tt, (minX - cx) / dirX);
  if (dirY > 0.0001) tt = Math.min(tt, (maxY - cy) / dirY);
  if (dirY < -0.0001) tt = Math.min(tt, (minY - cy) / dirY);
  if (!isFinite(tt)) tt = 0;
  return { x: cx + dirX * tt, y: cy + dirY * tt, angle: (ang * 180) / Math.PI - 90, onTarget: false, dist };
}

/** 角度阻尼：沿最短弧从 cur 平滑靠近 target */
function dampAngle(cur, target, rate, dt) {
  let diff = target - cur;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return cur + diff * (1 - Math.exp(-rate * dt));
}

function updateWorld(dt, t) {
  const pos = avatar.position;
  // 输入合成
  let kx = 0, kz = 0;
  if (keys.has('a') || keys.has('arrowleft')) kx -= 1;
  if (keys.has('d') || keys.has('arrowright')) kx += 1;
  if (keys.has('w') || keys.has('arrowup')) kz -= 1;
  if (keys.has('s') || keys.has('arrowdown')) kz += 1;
  if (kx || kz) walkPath = null;

  let ix = joy.x + kx;
  let iz = joy.y + kz;
  const ilen = Math.hypot(ix, iz);
  if (ilen > 1) {
    ix /= ilen;
    iz /= ilen;
  }
  // 视角旋转后，摇杆与方向键以镜头前方为准（镜头未旋转时与原方向完全一致）
  if (camYaw !== 0 && (ix !== 0 || iz !== 0)) {
    const cy = Math.cos(camYaw);
    const sy = Math.sin(camYaw);
    const wx = ix * cy + iz * sy;
    const wz = -ix * sy + iz * cy;
    ix = wx;
    iz = wz;
  }

  let tvx = 0, tvz = 0;
  const blocked = isSheetOpen() || !!(review && review.active);
  if (!blocked) {
    if (walkPath) {
      // 沿 A* 路点前进
      let wp = walkPath[walkIdx];
      let dx = wp.x - pos.x;
      let dz = wp.z - pos.z;
      let dist = Math.hypot(dx, dz);
      while (dist < 0.38 && walkIdx < walkPath.length - 1) {
        walkIdx++;
        wp = walkPath[walkIdx];
        dx = wp.x - pos.x;
        dz = wp.z - pos.z;
        dist = Math.hypot(dx, dz);
      }
      if (dist < 0.3 && walkIdx >= walkPath.length - 1) {
        walkPath = null;
      } else {
        const sp = Math.min(SPEED, dist * 4.2 + 1.6);
        tvx = (dx / dist) * sp;
        tvz = (dz / dist) * sp;
      }
    } else {
      tvx = ix * SPEED;
      tvz = iz * SPEED;
    }
  }

  velocity.x = damp(velocity.x, tvx, 12, dt);
  velocity.z = damp(velocity.z, tvz, 12, dt);
  if (Math.abs(velocity.x) < 0.02) velocity.x = 0;
  if (Math.abs(velocity.z) < 0.02) velocity.z = 0;

  speedNow = Math.hypot(velocity.x, velocity.z);
  pos.x += velocity.x * dt;
  pos.z += velocity.z * dt;

  // 碰撞：圆形推开
  for (const c of world.colliders) {
    const dx = pos.x - c.x;
    const dz = pos.z - c.z;
    const min = c.r + AVATAR_RADIUS;
    const d2 = dx * dx + dz * dz;
    if (d2 < min * min) {
      const d = Math.sqrt(d2);
      if (d < 0.0001) {
        pos.x = c.x + min;
      } else {
        pos.x = c.x + (dx / d) * min;
        pos.z = c.z + (dz / d) * min;
      }
    }
  }
  // 墙体（室内轴对齐矩形）：把圆形角色推出墙外
  if (world.walls) {
    for (const wseg of world.walls) {
      const nx = clamp(pos.x, wseg.minX, wseg.maxX);
      const nz = clamp(pos.z, wseg.minZ, wseg.maxZ);
      const dx = pos.x - nx;
      const dz = pos.z - nz;
      const d2 = dx * dx + dz * dz;
      if (d2 >= AVATAR_RADIUS * AVATAR_RADIUS) continue;
      if (d2 > 1e-6) {
        const dd = Math.sqrt(d2);
        pos.x = nx + (dx / dd) * AVATAR_RADIUS;
        pos.z = nz + (dz / dd) * AVATAR_RADIUS;
      } else {
        const left = pos.x - wseg.minX;
        const right = wseg.maxX - pos.x;
        const top = pos.z - wseg.minZ;
        const bottom = wseg.maxZ - pos.z;
        const m = Math.min(left, right, top, bottom);
        if (m === left) pos.x = wseg.minX - AVATAR_RADIUS;
        else if (m === right) pos.x = wseg.maxX + AVATAR_RADIUS;
        else if (m === top) pos.z = wseg.minZ - AVATAR_RADIUS;
        else pos.z = wseg.maxZ + AVATAR_RADIUS;
      }
    }
  }
  // 世界边界：室外圆形半径 / 室内矩形
  if (world.bounds && typeof world.bounds === 'object') {
    const b = world.bounds;
    const m = AVATAR_RADIUS + 0.06;
    if (pos.x < b.minX + m) pos.x = b.minX + m;
    if (pos.x > b.maxX - m) pos.x = b.maxX - m;
    if (pos.z < b.minZ + m) pos.z = b.minZ + m;
    if (pos.z > b.maxZ - m) pos.z = b.maxZ - m;
  } else {
    const rr = Math.hypot(pos.x, pos.z);
    if (rr > world.bounds) {
      pos.x *= world.bounds / rr;
      pos.z *= world.bounds / rr;
      walkPath = null;
    }
  }
  // 寻路卡住检测：长时间几乎没移动则放弃当前路径
  if (walkPath) {
    stuckAcc += dt;
    if (stuckAcc > 0.6) {
      const moved = Math.hypot(pos.x - stuckX, pos.z - stuckZ);
      if (moved < 0.08) stuckCount++;
      else stuckCount = 0;
      stuckX = pos.x;
      stuckZ = pos.z;
      stuckAcc = 0;
      if (stuckCount >= 3) walkPath = null;
    }
  }
  pos.y = 0;

  // 角色动画
  avatar.update(dt, t, {
    vx: velocity.x,
    vz: velocity.z,
    moving: speedNow > 0.25,
    speed: speedNow,
  });

  // 视角偏航 / 俯仰 / 缩放：拖动时紧跟手势，松手后保持当前视角（不再自动回正）
  camYaw = dampAngle(camYaw, camYawTarget, camDrag ? 24 : 14, dt);
  if (camYaw > Math.PI) camYaw -= Math.PI * 2;
  else if (camYaw < -Math.PI) camYaw += Math.PI * 2;
  if (Math.abs(camYaw - camYawTarget) < 0.0008) camYaw = camYawTarget;
  camPitch = damp(camPitch, camPitchTarget, camDrag ? 24 : 14, dt);
  if (Math.abs(camPitch - camPitchTarget) < 0.0008) camPitch = camPitchTarget;
  camZoom = damp(camZoom, camZoomTarget, 14, dt);
  if (Math.abs(camZoom - camZoomTarget) < 0.001) camZoom = camZoomTarget;

  // 相机跟随：以人物为球心做轨道运动（水平 360° 偏航 + 上下俯仰 + 双指缩放；默认视角与原越肩视角一致，B7）
  const cp = Math.cos(camPitch);
  const sp = Math.sin(camPitch);
  const dirX = Math.sin(camYaw) * cp;
  const dirZ = Math.cos(camYaw) * cp;
  let wantR = clamp(camRadius * camZoom, camMinDist, camRadius * camZoomMax);
  // 相机避障（B6）：相机点落入树冠 / 房屋等高物体内部时，沿视线把相机拉近到障碍物外
  for (const b of camBlockers) {
    const dx = b.x - pos.x;
    const dz = b.z - pos.z;
    if (Math.abs(dx) > wantR + b.r || Math.abs(dz) > wantR + b.r) continue;
    const hx = dx - dirX * wantR;
    const hz = dz - dirZ * wantR;
    if (hx * hx + hz * hz > b.r * b.r) continue; // 相机点不在该障碍物水平范围内
    if (sp * wantR > b.top + 0.35) continue;     // 相机在障碍物上方，不挡
    const a = dirX * dirX + dirZ * dirZ;
    if (a < 1e-4) continue;
    const bq = dirX * dx + dirZ * dz;
    const c = dx * dx + dz * dz - b.r * b.r;
    const disc = bq * bq - a * c;
    if (disc <= 0) continue;
    // 二次方程 a·t² - 2·bq·t + c = 0 的较小根 = 射线进入障碍物的距离
    const tEnter = (bq - Math.sqrt(disc)) / a;
    if (tEnter > 0.4) wantR = Math.min(wantR, Math.max(camMinDist, tEnter - 0.5));
  }
  camDist = damp(camDist, wantR, camDrag ? 12 : 5, dt);
  if (Math.abs(camDist - wantR) < 0.01) camDist = wantR;
  const desired = tmpV.set(
    pos.x + dirX * camDist,
    sp * camDist,
    pos.z + dirZ * camDist
  );
  // 室内：相机水平位置夹在房间内（俯视娃娃屋视角），避免镜头跑到屋外被墙挡住；
  // 被夹近后把“损失的水平距离”加到高度上，镜头抬高俯视，保持取景范围
  if (camProfile && camProfile.clampRect && world.bounds && typeof world.bounds === 'object') {
    const b = world.bounds;
    const pad = 0.35;
    const rx = desired.x;
    const rz = desired.z;
    const cx = clamp(rx, b.minX + pad, b.maxX - pad);
    const cz = clamp(rz, b.minZ + pad, b.maxZ - pad);
    const lost = Math.hypot(rx - cx, rz - cz);
    desired.x = cx;
    desired.z = cz;
    if (lost > 0.01) desired.y = Math.min(11, desired.y + lost * 0.9);
    desired.y = Math.max(desired.y, 0.9);
  }
  const k = 1 - Math.exp(-(camDrag ? 10 : 4.2) * dt);
  if (camSnap) {
    // 场景切换后的第一帧：相机直接到位
    camPos.copy(desired);
    camLook.set(pos.x, 1.35, pos.z - 0.5);
    camSnap = false;
  } else {
    camPos.lerp(desired, k);
  }
  camera.position.copy(camPos);
  const lookRate = camDrag ? 10 : 5;
  camLook.x = damp(camLook.x, pos.x, lookRate, dt);
  camLook.y = damp(camLook.y, 1.35, 5, dt);
  camLook.z = damp(camLook.z, pos.z - 0.5, lookRate, dt);
  camera.lookAt(camLook);

  // 左上角小地图：随人物位置、朝向与镜头偏航实时刷新
  if (minimap) {
    const marks = [];
    if (quest && quest.active && quest.targetItem) {
      marks.push({ x: quest.targetItem.baseX, z: quest.targetItem.baseZ, core: '#ffc93d', color: 'rgba(255, 190, 60, 0.4)' });
    }
    if (tutorial && tutorial.active && tutorial.targetItem) {
      marks.push({ x: tutorial.targetItem.baseX, z: tutorial.targetItem.baseZ, core: '#6fd0ff', color: 'rgba(110, 208, 255, 0.4)' });
    }
    minimap.update(pos.x, pos.z, camYaw, avatar.heading, marks, t);
  }

  // 当前房间 / 场地小标签（如「🏠 厨房」「📍 童话城堡」）
  updateRoomTag(pos.x, pos.z);

  // 传送门提示（靠近门显示「进屋 / 出门」按钮）
  updatePortalPrompt();

  // 视角偏离默认（水平转了 / 俯仰被调过）时高亮“回正”按钮，提示可以一键回到人物前方视角
  const camDeviated = Math.abs(camYaw) > 0.05 || Math.abs(camPitch - camPitchBase) > 0.05;
  if (camDeviated !== camResetOn) {
    camResetOn = camDeviated;
    const rb = document.getElementById('btnCamReset');
    if (rb) rb.classList.toggle('on', camDeviated);
  }

  // 靠近时把提示淡出
  if (speedNow > 1.5) {
    const hint = document.getElementById('hint');
    if (!hint.classList.contains('fade')) hint.classList.add('fade');
  }
  // 新手引导与听音找物
  if (tutorial) {
    tutorial.onMove(velocity.x * dt, velocity.z * dt);
    tutorial.update();
  }
  if (quest) quest.update(dt);
  // 距离剔除：跟随角色位置，任务/引导目标始终可见
  if (world.culling) {
    world.culling.x = pos.x;
    world.culling.z = pos.z;
    world.culling.keep.clear();
    if (quest && quest.targetItem) world.culling.keep.add(quest.targetItem);
    if (tutorial && tutorial.targetItem) world.culling.keep.add(tutorial.targetItem);
  }
}

function updatePerfHud(rawDt) {
  if (!perfHudEl) {
    perfHudEl = document.createElement('div');
    perfHudEl.className = 'perf-hud';
    document.getElementById('app').appendChild(perfHudEl);
  }
  perfHudAcc += rawDt;
  if (perfHudAcc < 0.4) return;
  perfHudAcc = 0;
  const info = renderer.info.render;
  perfHudEl.textContent = `FPS ${lastFps.toFixed(0)} · DPR ${dprSteps[dprIdx]} · calls ${info.calls} · tris ${(info.triangles / 1000).toFixed(0)}k · items ${world.items.length}`;
}

function updateHomeCamera(t) {
  const a = Math.sin(t * 0.07) * 0.55;
  camera.position.set(Math.sin(a) * 17, 10.2 + Math.sin(t * 0.11) * 0.6, 25.5 + Math.cos(a) * 3.5);
  camera.lookAt(0, 2.4, -7);
}

// ------------------------------------------------------------ 主循环
let lastLoopAt = 0;
let statsFlushAcc = 0;

function safeRender() {
  try {
    const gl = renderer.getContext();
    if (gl && gl.isContextLost && gl.isContextLost()) return;
    const targetScene = (state === 'world' && world && world.scene) ? world.scene : scene;
    renderer.render(targetScene, camera);
  } catch (e) { /* 上下文丢失等异常不影响循环 */ }
}

function loop(now) {
  requestAnimationFrame(loop);
  // 待更新刷新（录音结束后补刷新）
  if (pendingUpdateReload && !(recorder && recorder.active)) {
    pendingUpdateReload = false;
    reloadForUpdate();
  }
  // 省电模式：限制约 30 帧
  if (settings.lowPower && now - lastLoopAt < 31) return;
  lastLoopAt = now;
  const rawDt = (now - lastTime) / 1000;
  let dt = rawDt;
  lastTime = now;
  if (!(dt > 0)) dt = 0.016;
  dt = Math.min(dt, 0.05);
  elapsed += dt;

  // 帧率采样与动态分辨率（每 2 秒评估一次，带滞回避免抖动）
  perfAcc += Math.min(rawDt > 0 ? rawDt : 0.016, 0.25);
  perfFrames++;
  if (perfAcc >= 2) {
    lastFps = perfFrames / perfAcc;
    perfAcc = 0;
    perfFrames = 0;
    if (perfCooldown > 0) {
      perfCooldown--;
    } else if (lastFps < 42 && dprIdx < dprSteps.length - 1) {
      dprIdx++;
      applyDpr();
      perfCooldown = 1;
      perfGood = 0;
    } else if (lastFps > 56 && dprIdx > 0) {
      perfGood++;
      if (perfGood >= 3) {
        dprIdx--;
        applyDpr();
        perfGood = 0;
        perfCooldown = 2;
      }
    } else {
      perfGood = 0;
    }
  }
  if (DEBUG_PERF) updatePerfHud(rawDt);

  // 世界动画在首页/世界状态运行（创建角色时主场景被遮挡，跳过以省电）
  if (state !== 'creator') world.tick(elapsed, dt);

  // 学习时长统计（仅世界内且页面可见时累计）与定期落盘
  if (state === 'world' && !document.hidden) {
    addTimeStats(Math.min(rawDt > 0 ? rawDt : 0.016, 0.25) * 1000);
    statsFlushAcc += rawDt;
    if (statsFlushAcc > 8) {
      statsFlushAcc = 0;
      persist();
    }
  }

  if (state === 'world') {
    updateWorld(dt, elapsed);
    safeRender();
  } else if (state === 'creator') {
    updatePreview(dt, elapsed);
  } else if (state === 'home') {
    updateHomeCamera(elapsed);
    avatar.update(dt, elapsed, { vx: 0, vz: 0, moving: false, speed: 0 });
    safeRender();
  } else {
    // loading：先渲染一帧背景
    updateHomeCamera(elapsed);
    safeRender();
  }
}

// ------------------------------------------------------------ PWA：Service Worker、版本更新与"安装到桌面"提示
const INSTALL_TIP_KEY = 'fairy-word-land-install-tip';
const IOS_HINT_KEY = 'fairy-word-land-ios-hint';
let installPrompt = null;
// 当前页面版本（由 build.mjs 写入 index.html；开发时可为 dev）
const APP_VERSION = (document.querySelector('meta[name="app-version"]') || {}).content || 'dev';
let updateReloading = false;     // 正在为更新刷新页面（防重复/防循环）
let pendingUpdateReload = false; // 正在录音时先记下，等录音结束再刷新
let lastUpdateCheck = 0;

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

/** 发现新版本时刷新页面（录音中则延后到录音结束，避免打断孩子跟读） */
function reloadForUpdate() {
  if (updateReloading) return;
  if (recorder && recorder.active) {
    pendingUpdateReload = true;
    return;
  }
  updateReloading = true;
  try { location.reload(); } catch (e) { updateReloading = false; }
}

/**
 * 主动检查更新：每次打开、回到前台（visibilitychange）、从 bfcache 恢复（pageshow）时调用。
 * 手机浏览器切回旧标签页或恢复后台 PWA 时不会发起新的导航，浏览器自己不会去查 sw.js，
 * 这里显式调用 registration.update() 强制检查；新 SW 激活后通过 controllerchange 自动刷新。
 */
function checkForUpdate(force = false) {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
  const now = Date.now();
  if (!force && now - lastUpdateCheck < 15000) return; // 节流：15 秒内不重复检查
  lastUpdateCheck = now;
  navigator.serviceWorker.getRegistration().then((reg) => {
    if (!reg) return;
    reg.update().catch(() => {});
  }).catch(() => {});
  // 版本清单交叉校验：线上版本与当前页面不同但还没有 SW 接管时（例如首次访问/被清理），直接刷新拿新 HTML
  fetch('./version.json', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((v) => {
      if (!v || !v.version || v.version === APP_VERSION) return;
      if (!navigator.serviceWorker.controller) reloadForUpdate();
      else {
        navigator.serviceWorker.getRegistration().then((reg) => { if (reg) reg.update().catch(() => {}); }).catch(() => {});
      }
    })
    .catch(() => {});
}

function initPWA() {
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    // 页面加载时是否已被旧 SW 控制：首次安装（之前无控制器）不刷新，之后新版本接管才自动刷新
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController) reloadForUpdate();
    });
    navigator.serviceWorker.register('./sw.js').then(() => checkForUpdate()).catch(() => {});
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkForUpdate(); });
    window.addEventListener('pageshow', (e) => { if (e.persisted) checkForUpdate(); });
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installPrompt = e;
    maybeShowInstallTip();
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    ui.hideInstallTip();
    try { localStorage.setItem(INSTALL_TIP_KEY, '1'); } catch (e) { /* ignore */ }
  });
}

function maybeShowInstallTip() {
  if (!ui || state !== 'home' || isStandalone()) return;
  const plat = detectSharePlatform();
  if (plat.wx) return; // 微信内由顶部提示条引导“在浏览器打开”
  if (installPrompt) {
    try { if (localStorage.getItem(INSTALL_TIP_KEY) === '1') return; } catch (e) { /* ignore */ }
    ui.showInstallTip('安装到手机桌面，像 App 一样全屏玩，离线也能用', true);
    return;
  }
  if (plat.ios) {
    try { if (localStorage.getItem(IOS_HINT_KEY) === '1') return; } catch (e) { /* ignore */ }
    ui.showIosInstall();
  }
}

// ------------------------------------------------------------ PWA 快捷方式（manifest shortcuts: ?action=review / ?action=quest）
const launchAction = (() => {
  try { return new URLSearchParams(location.search).get('action') || ''; } catch (e) { return ''; }
})();
let launchPending = launchAction === 'review' || launchAction === 'quest' ? launchAction : '';
function runLaunchAction() {
  if (!launchPending || state !== 'world') return;
  const a = launchPending;
  launchPending = '';
  setTimeout(() => {
    if (state !== 'world') return;
    if (a === 'review') handlers.startReview();
    else if (a === 'quest') {
      if (tutorial && tutorial.active) tutorial.skip();
      if (quest && !quest.active) handlers.toggleQuest();
    }
  }, 350);
}

// ------------------------------------------------------------ 启动
function showWebGLFailure() {
  const ld = document.getElementById('loading');
  if (ld) ld.style.display = 'none';
  const el = document.getElementById('glError');
  if (el) {
    document.getElementById('glEmoji').textContent = '😢';
    document.getElementById('glTitle').textContent = '当前浏览器无法显示 3D 画面';
    document.getElementById('glSub').textContent = '请更换 Chrome / Edge / Safari 浏览器，或在浏览器设置中开启硬件加速后再试。';
    el.classList.remove('hidden');
  }
}

function boot() {
  try {
    init();
  } catch (err) {
    console.error(err);
    showWebGLFailure();
    return;
  }
  // 构建完成，进入首页
  state = 'home';
  ui.updateHome(learned.size);
  ui.showScreen('home');
  initPWA();
  setTimeout(() => ui.hideLoading(), 350);
  setTimeout(() => maybeShowInstallTip(), 1400);
  // 微信内置浏览器：每次会话提示一次“右上角 ⋯ → 在浏览器打开”
  {
    const plat = detectSharePlatform();
    if (plat.wx && !isStandalone()) {
      let seen = false;
      try { seen = sessionStorage.getItem('fwl-wx-tip') === '1'; } catch (e) { /* ignore */ }
      if (!seen) setTimeout(() => { if (state === 'home') ui.showWxTip(); }, 700);
    }
  }
  // 已存档用户通过 PWA 快捷方式进入（?action=review / ?action=quest）：直接进入世界并开始对应功能
  if (launchPending && saved.avatar && Object.keys(saved.avatar).length) {
    setTimeout(() => { try { enterWorld(true); } catch (e) { /* ignore */ } }, 450);
  }

  // 调试 / 自动化测试接口
  window.__fairy = {
    get world() { return world; },
    get avatar() { return avatar; },
    get camera() { return camera; },
    get renderer() { return renderer; },
    get state() { return state; },
    get learned() { return learned; },
    get ui() { return ui; },
    get walkTarget() { return walkPath ? walkPath[walkPath.length - 1] : null; },
    get walkPath() { return walkPath; },
    get nav() { return nav; },
    hitTestAt,
    walkTo(x, z) {
      if (!nav) return 0;
      const path = nav.findPath(avatar.position.x, avatar.position.z, x, z);
      if (path.length) {
        walkPath = path;
        walkIdx = 0;
        stuckCount = 0;
        stuckAcc = 0;
        stuckX = avatar.position.x;
        stuckZ = avatar.position.z;
      }
      return path.length;
    },
    get settings() { return settings; },
    get avatarCfg() { return avatarCfg; },
    get velocity() { return velocity; },
    activateItem,
    handleTap,
    startDialogue,
    DIALOGUES,
    get lastNpcTap() { return lastNpcTap; },
    get quest() { return quest; },
    get tutorial() { return tutorial; },
    get camYaw() { return camYaw; },
    get camYawTarget() { return camYawTarget; },
    get camPitch() { return camPitch; },
    get camPitchTarget() { return camPitchTarget; },
    get camPitchBase() { return camPitchBase; },
    get camRadius() { return camRadius; },
    get camPitchLimits() { return { min: camPitchMin, max: camPitchMax }; },
    get camDrag() { return camDrag; },
    get minimap() { return minimap; },
    get sceneId() { return sceneId; },
    get townWorld() { return townWorld; },
    get interiorWorlds() { return interiorWorlds; },
    get activePortal() { return activePortal; },
    get outdoorSnapshot() { return outdoorSnapshot; },
    get transitioning() { return transitioning; },
    usePortal,
    switchScene,
    get camZoom() { return camZoom; },
    get camZoomTarget() { return camZoomTarget; },
    get camDist() { return camDist; },
    get camBlockers() { return camBlockers; },
    get pinch() { return pinch; },
    get review() { return review; },
    setMinimapExpanded,
    toggleMinimap,
    /** 测试用：直接设置缩放倍率 */
    setCamZoom(v) {
      camZoomTarget = clamp(v, camZoomMin, camZoomMax);
      camZoom = camZoomTarget;
    },
    resetCamView,
    /** 测试用：直接设置动态分辨率档位下标（0 = 最高） */
    setDprIndex(i) {
      dprIdx = clamp(Math.round(i), 0, dprSteps.length - 1);
      applyDpr();
    },
    /** 测试用：直接设置镜头视角（水平偏航 + 可选俯仰） */
    setCamView(yaw, pitch) {
      let a = yaw;
      while (a > Math.PI) a -= Math.PI * 2;
      while (a < -Math.PI) a += Math.PI * 2;
      camYaw = a;
      camYawTarget = a;
      if (typeof pitch === 'number') {
        camPitch = clamp(pitch, camPitchMin, camPitchMax);
        camPitchTarget = camPitch;
        camPitchTouched = true;
      }
    },
    setCamYaw(v) { this.setCamView(v); },
    get progress() { return progress; },
    get allWords() { return ALL_WORDS; },
    get installPrompt() { return installPrompt; },
    get appVersion() { return APP_VERSION; },
    checkForUpdate,
    openShare,
    get shareCanvas() { return shareCanvas; },
    get shareUrl() { return getShareUrl(); },
    get launchAction() { return launchAction; },
    get platform() { return detectSharePlatform(); },
    get stats() { return stats; },
    get wordRate() { return wordRate; },
    get gateAnswer() { return gateAnswer; },
    get recorder() { return recorder; },
    get lastRecordingUrl() { return lastRecordingUrl; },
    get dialogueBag() { return dialogueBag; },
    get handlers() { return handlers; },
    buildReportData,
    QUIZZES,
    get decoMeshes() { return world.decoMeshes; },
    get perf() { return { fps: lastFps, dpr: dprSteps[dprIdx], steps: [...dprSteps] }; },
    computePointer,
    zoneNameOf,
    enterWorld,
    enterCreator,
    audio,
    THREE,
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
