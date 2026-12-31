// 城堡（童话城堡一层探索区）室内布局：28m × 18m（504㎡），6 个房间：
// 门厅 / 王座厅 / 宴会厅 / 守卫室 / 藏宝室 / 公主房
// 新词 11 个（king / queen / prince / dragon / knight / sword / shield / throne / gold / gem / map），其余复用已有词
import {
  makeBench, makeLamp, makeTable, makeChair, makeCake, makeApple, makeBanana, makeOrange, makeClock,
  makeBook, makeDoll, makeTeddy,
} from '../props.js';
import {
  makePlant, makeDoormat, makeDoor, makePicture, makeKey, makeGlobe, makeMirror, makeBed, makePillow,
  makeBlanket, makePlate, makeCup, makeSpoon,
} from './furniture.js';
import { makeVase, makeJewelryBox, makeDress, makeCandle } from './furniture-more.js';
import { makeFlag, makeTreasure, makeCrown } from '../props-expansion.js';
import { makeCoinStack } from './furniture-shop.js';
import {
  makeThrone, makeKingStatue, makeQueenStatue, makePrinceDoll, makeDragonToy, makeKnightArmor, makeSword,
  makeShield, makeGoldPile, makeGem, makeTreasureMap, makeRedCarpet,
} from './furniture-castle.js';

let uid = 0;
function h(word, zh, emoji, cat, make, x, z, opts = {}) {
  return {
    id: `castle_${word}_${++uid}`,
    kind: 'prop',
    word, zh, emoji, cat, make, x, z,
    y: opts.y ?? 0,
    ry: opts.ry ?? 0,
    scale: opts.scale ?? 1,
    collide: opts.collide ?? 0,
    shadow: opts.shadow ?? 0,
    phase: opts.phase ?? 0,
    hitR: opts.hitR ?? 0,
    colliders: opts.colliders ?? null,
    tts: opts.tts ?? word,
  };
}

const PI = Math.PI;

// 房间（x -14..14, z -9..9）
const ROOMS = [
  { id: 'hall', name: '门厅', minX: -5, maxX: 5, minZ: -2, maxZ: 9, color: 0xe8dcc8, mapColor: '#efe4d2', open: 2.4 },
  { id: 'throne', name: '王座厅', minX: -5, maxX: 5, minZ: -9, maxZ: -2, color: 0xe6d8c4, mapColor: '#eedfca', open: 2.0 },
  { id: 'banquet', name: '宴会厅', minX: -14, maxX: -5, minZ: -9, maxZ: 0, color: 0xecd9c0, mapColor: '#f2e2cc', open: 1.8 },
  { id: 'guard', name: '守卫室', minX: -14, maxX: -5, minZ: 0, maxZ: 9, color: 0xd9d6cf, mapColor: '#e0ddd6', tile: true, open: 1.8 },
  { id: 'treasure', name: '藏宝室', minX: 5, maxX: 14, minZ: -9, maxZ: 0, color: 0xe3d6b8, mapColor: '#eadfc4', open: 1.8 },
  { id: 'princess', name: '公主房', minX: 5, maxX: 14, minZ: 0, maxZ: 9, color: 0xf2dfe6, mapColor: '#f7e8ee', open: 1.8 },
];

// 墙体线段 [x1, z1, x2, z2, 高度]
const WALLS = [
  // 外墙（南墙 z=9 留入户门洞 x -0.75..0.75）
  [-14, -9, 14, -9, 2.6],
  [-14, -9, -14, 9, 2.6],
  [14, -9, 14, 9, 2.6],
  [-14, 9, -0.75, 9, 2.6],
  [0.75, 9, 14, 9, 2.6],
  // 门厅 / 王座厅（z = -2；门洞 x -0.9..0.9）
  [-5, -2, -0.9, -2, 2.4],
  [0.9, -2, 5, -2, 2.4],
  // 西侧房间 / 门厅（x = -5；门洞 z -6.2..-4.4 与 z 3.2..5.0）
  [-5, -9, -5, -6.2, 2.4],
  [-5, -4.4, -5, 3.2, 2.4],
  [-5, 5.0, -5, 9, 2.4],
  // 东侧房间 / 门厅（x = 5；门洞 z -6.3..-4.7、-1.8..-0.2、3.0..4.6）
  [5, -9, 5, -6.3, 2.4],
  [5, -4.7, 5, -1.8, 2.4],
  [5, -0.2, 5, 3.0, 2.4],
  [5, 4.6, 5, 9, 2.4],
];

// 门洞
const DOORS = [
  { x: 0, z: 9, w: 1.6, dir: 'h', exterior: true },    // 入户门
  { x: 0, z: -2, w: 1.8, dir: 'h' },                   // 门厅 ↔ 王座厅
  { x: -5, z: -5.3, w: 1.8, dir: 'v' },                // 门厅 ↔ 宴会厅
  { x: -5, z: 4.1, w: 1.8, dir: 'v' },                 // 门厅 ↔ 守卫室
  { x: 5, z: -5.5, w: 1.6, dir: 'v' },                 // 王座厅 ↔ 藏宝室
  { x: 5, z: -1.0, w: 1.6, dir: 'v' },                 // 门厅 ↔ 藏宝室
  { x: 5, z: 3.8, w: 1.6, dir: 'v' },                  // 门厅 ↔ 公主房
];

// 灯光（7 盏暖色点光：门厅 2 / 王座厅 / 宴会厅 / 守卫室 / 藏宝室 / 公主房）
const LIGHTS = [
  { x: 0, y: 2.5, z: 2.6, color: 0xffe2b0, intensity: 0.85, dist: 26 },
  { x: 0, y: 2.5, z: 7.0, color: 0xffe2b0, intensity: 0.8, dist: 24 },
  { x: 0, y: 2.5, z: -5.6, color: 0xffe8c0, intensity: 0.85, dist: 24 },
  { x: -9.5, y: 2.5, z: -4.5, color: 0xffe2b0, intensity: 0.8, dist: 24 },
  { x: -9.5, y: 2.5, z: 4.5, color: 0xffe2b0, intensity: 0.75, dist: 24 },
  { x: 9.5, y: 2.5, z: -4.5, color: 0xffe8c0, intensity: 0.8, dist: 24 },
  { x: 9.5, y: 2.5, z: 4.5, color: 0xfff0d8, intensity: 0.75, dist: 24 },
];

const ITEMS = [
  // ============================================================ 门厅（12）
  h('carpet', '红毯', '🟥', 'home', makeRedCarpet, 0, 6.4, { ry: 0 }),
  h('carpet', '红毯', '🟥', 'home', makeRedCarpet, 0, 1.6, { ry: 0 }),
  h('knight', '骑士', '⚔️', 'people', makeKnightArmor, -3.7, 7.2, { collide: 0.4, shadow: 0.5, ry: 0.5 }),
  h('flag', '旗帜', '🚩', 'home', makeFlag, -4.3, 8.0, { collide: 0.3, shadow: 0.4, ry: 0.2 }),
  h('flag', '旗帜', '🚩', 'home', makeFlag, 4.3, 8.0, { collide: 0.3, shadow: 0.4, ry: -0.2 }),
  h('lamp', '路灯', '💡', 'home', makeLamp, -4.2, 1.6, { collide: 0.35, shadow: 0.45 }),
  h('lamp', '路灯', '💡', 'home', makeLamp, 4.2, 1.6, { collide: 0.35, shadow: 0.45 }),
  h('plant', '盆栽', '🌿', 'furniture', makePlant, -4.2, 4.4, { collide: 0.35, shadow: 0.5 }),
  h('vase', '花瓶', '🏺', 'home', makeVase, 4.2, 4.2, { collide: 0.3, shadow: 0.35 }),
  h('bench', '长椅', '🪑', 'home', makeBench, 4.2, 6.3, { ry: -PI / 2, collide: 0.7, shadow: 0.9 }),
  h('doormat', '门垫', '🟫', 'home', makeDoormat, 0, 8.3, { y: 0.012 }),
  h('door', '门', '🚪', 'home', makeDoor, 0.95, 8.55, { ry: PI }),

  // ============================================================ 王座厅（9）
  h('throne', '王座', '🪑', 'furniture', makeThrone, 0, -8.3, { collide: 0.7, shadow: 1.0 }),
  h('king', '国王', '🤴', 'people', makeKingStatue, -3.2, -8.3, { collide: 0.45, shadow: 0.6, ry: 0.3 }),
  h('queen', '王后', '👸', 'people', makeQueenStatue, 3.2, -8.3, { collide: 0.45, shadow: 0.6, ry: -0.3 }),
  h('crown', '王冠', '👑', 'toy', makeCrown, 1.1, -7.85, { shadow: 0.25, ry: 0.3, scale: 0.55 }),
  h('globe', '地球仪', '🌍', 'toy', makeGlobe, -3.4, -3.4, { collide: 0.25, shadow: 0.3 }),
  h('clock', '时钟', '🕰️', 'home', makeClock, 4.8, -3.4, { y: 1.7, ry: -PI / 2 }),
  h('picture', '画', '🖼️', 'furniture', makePicture, -4.8, -7.6, { y: 1.5, ry: PI / 2 }),
  h('vase', '花瓶', '🏺', 'home', makeVase, 3.3, -6.6, { collide: 0.3, shadow: 0.35 }),
  h('carpet', '红毯', '🟥', 'home', makeRedCarpet, 0, -5.4, { ry: 0 }),

  // ============================================================ 宴会厅（15）
  h('table', '桌子', '🪵', 'home', makeTable, -9.5, -4.5, { collide: 0.9, shadow: 1.1 }),
  h('chair', '椅子', '🪑', 'home', makeChair, -9.5, -6.2, { ry: 0, collide: 0.25, shadow: 0.3 }),
  h('chair', '椅子', '🪑', 'home', makeChair, -9.5, -2.8, { ry: PI, collide: 0.25, shadow: 0.3 }),
  h('chair', '椅子', '🪑', 'home', makeChair, -11.2, -4.5, { ry: PI / 2, collide: 0.25, shadow: 0.3 }),
  h('chair', '椅子', '🪑', 'home', makeChair, -7.8, -4.5, { ry: -PI / 2, collide: 0.25, shadow: 0.3 }),
  h('cake', '蛋糕', '🎂', 'food', makeCake, -9.5, -4.5, { y: 1.08 }),
  h('apple', '苹果', '🍎', 'food', makeApple, -10.1, -4.5, { y: 1.08 }),
  h('banana', '香蕉', '🍌', 'food', makeBanana, -8.9, -4.5, { y: 1.08 }),
  h('orange', '橙子', '🍊', 'food', makeOrange, -9.5, -5.2, { y: 1.08 }),
  h('plate', '盘子', '🍽️', 'kitchen', makePlate, -8.8, -5.1, { y: 1.08 }),
  h('cup', '杯子', '🥤', 'kitchen', makeCup, -10.25, -5.05, { y: 1.08 }),
  h('spoon', '勺子', '🥄', 'kitchen', makeSpoon, -9.95, -3.85, { y: 1.08, ry: 0.4 }),
  h('candle', '蜡烛', '🕯️', 'home', makeCandle, -10.05, -3.75, { y: 1.08 }),
  h('vase', '花瓶', '🏺', 'home', makeVase, -6.0, -8.2, { collide: 0.3, shadow: 0.35 }),
  h('picture', '画', '🖼️', 'furniture', makePicture, -13.8, -4.5, { y: 1.5, ry: PI / 2 }),

  // ============================================================ 守卫室（8）
  h('sword', '剑', '🗡️', 'home', makeSword, -13.8, 2.8, { y: 1.35, ry: PI / 2 }),
  h('shield', '盾牌', '🛡️', 'home', makeShield, -13.8, 5.2, { y: 1.35, ry: PI / 2 }),
  h('knight', '骑士', '⚔️', 'people', makeKnightArmor, -6.0, 7.8, { collide: 0.4, shadow: 0.5, ry: -0.4 }),
  h('flag', '旗帜', '🚩', 'home', makeFlag, -7.4, 8.3, { collide: 0.3, shadow: 0.4, ry: 0.3 }),
  h('key', '钥匙', '🔑', 'home', makeKey, -13.8, 7.4, { y: 1.55, ry: PI / 2 }),
  h('map', '地图', '🗺️', 'home', makeTreasureMap, -13.8, 1.0, { y: 1.5, ry: PI / 2 }),
  h('lamp', '路灯', '💡', 'home', makeLamp, -5.8, 2.4, { collide: 0.35, shadow: 0.45 }),
  h('bench', '长椅', '🪑', 'home', makeBench, -8.6, 3.2, { collide: 0.7, shadow: 0.9 }),

  // ============================================================ 藏宝室（9）
  h('treasure', '宝箱', '💰', 'toy', makeTreasure, 11.8, -7.4, { collide: 0.7, shadow: 0.9, ry: -0.3 }),
  h('gold', '金子', '🥇', 'home', makeGoldPile, 10.0, -7.9, { collide: 0.3, shadow: 0.4 }),
  h('gem', '宝石', '💎', 'home', makeGem, 13.0, -5.8, { collide: 0.2, shadow: 0.3 }),
  h('coin', '硬币', '🪙', 'home', makeCoinStack, 10.8, -6.2, { shadow: 0.2 }),
  h('dragon', '龙', '🐉', 'animal', makeDragonToy, 7.4, -8.1, { collide: 0.5, shadow: 0.6, ry: 0.4 }),
  h('map', '地图', '🗺️', 'home', makeTreasureMap, 13.8, -8.0, { y: 1.5, ry: -PI / 2 }),
  h('key', '钥匙', '🔑', 'home', makeKey, 11.5, -8.8, { y: 1.45, ry: 0 }),
  h('book', '书', '📚', 'toy', makeBook, 6.4, -3.0, { collide: 0.2, shadow: 0.25, ry: 0.3, scale: 0.9 }),
  h('vase', '花瓶', '🏺', 'home', makeVase, 13.4, -2.2, { collide: 0.3, shadow: 0.35 }),

  // ============================================================ 公主房（12）
  h('bed', '床', '🛏️', 'bedroom', makeBed, 9.8, 7.4, { collide: 1.0, shadow: 1.3 }),
  h('pillow', '枕头', '🛌', 'bedroom', makePillow, 9.8, 7.8, { y: 0.62 }),
  h('blanket', '被子', '💤', 'bedroom', makeBlanket, 9.8, 7.0, { y: 0.63 }),
  h('mirror', '镜子', '🪞', 'bedroom', makeMirror, 13.4, 6.0, { collide: 0.28, shadow: 0.4, ry: -PI / 2 }),
  h('dress', '连衣裙', '👘', 'clothing', makeDress, 13.8, 3.4, { y: 1.35, ry: -PI / 2 }),
  h('jewelry box', '首饰盒', '💍', 'clothing', makeJewelryBox, 12.0, 4.0, { collide: 0.25, shadow: 0.3, ry: -0.2 }),
  h('doll', '娃娃', '🪆', 'toy', makeDoll, 7.0, 3.4, { collide: 0.2, shadow: 0.3, ry: -0.2 }),
  h('teddy bear', '泰迪熊', '🧸', 'toy', makeTeddy, 6.4, 4.6, { collide: 0.25, shadow: 0.35, ry: 0.4, scale: 0.9 }),
  h('prince', '王子', '🫅', 'people', makePrinceDoll, 12.6, 1.8, { collide: 0.3, shadow: 0.4, ry: -0.3 }),
  h('crown', '王冠', '👑', 'toy', makeCrown, 11.0, 5.4, { shadow: 0.2, ry: -0.2, scale: 0.55 }),
  h('chair', '椅子', '🪑', 'home', makeChair, 7.2, 6.4, { ry: -0.6, collide: 0.25, shadow: 0.3 }),
  h('carpet', '红毯', '🟥', 'home', makeRedCarpet, 9.6, 4.2, { ry: 0 }),
];

export const CASTLE_LAYOUT = {
  id: 'castle',
  name: '童话城堡',
  bounds: { minX: -14, maxX: 14, minZ: -9, maxZ: 9 },
  wallHeight: 2.6,
  wallThick: 0.18,
  rooms: ROOMS,
  walls: WALLS,
  doors: DOORS,
  lights: LIGHTS,
  // 入户门（室内侧）：南墙 z=9，x -0.75..0.75
  door: { x: 0, z: 9, w: 1.6, h: 2.1 },
  exitPrompt: '出城堡',
  spawn: { x: 0, z: 7.8, heading: PI },
  camera: {
    radius: 12.6, radiusPortrait: 14.6,
    pitchBase: 0.7, pitchMin: 0.45, pitchMax: 1.1,
    zoomMin: 0.45, zoomMax: 1.4, minDist: 3.0,
    clampRect: true,
  },
  items: ITEMS,
  map: {
    type: 'interior',
    half: 18.4,
    viewRadius: 10.5,
    mapRadius: 17.4,
    rooms: ROOMS.map((r) => ({ id: r.id, minX: r.minX, maxX: r.maxX, minZ: r.minZ, maxZ: r.maxZ, color: r.mapColor, name: r.name, tile: !!r.tile })),
    walls: WALLS.map((w) => ({ x1: w[0], z1: w[1], x2: w[2], z2: w[3] })),
    door: { x: 0, z: 9 },
  },
};
