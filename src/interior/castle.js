// 城堡（童话城堡一层探索区）室内布局：20m × 14m（280㎡），6 个房间：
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

// 房间（x -10..10, z -7..7）
const ROOMS = [
  { id: 'hall', name: '门厅', minX: -4, maxX: 4, minZ: -2, maxZ: 7, color: 0xe8dcc8, mapColor: '#efe4d2', open: 2.0 },
  { id: 'throne', name: '王座厅', minX: -4, maxX: 4, minZ: -7, maxZ: -2, color: 0xe6d8c4, mapColor: '#eedfca', open: 1.6 },
  { id: 'banquet', name: '宴会厅', minX: -10, maxX: -4, minZ: -7, maxZ: 0, color: 0xecd9c0, mapColor: '#f2e2cc', open: 1.6 },
  { id: 'guard', name: '守卫室', minX: -10, maxX: -4, minZ: 0, maxZ: 7, color: 0xd9d6cf, mapColor: '#e0ddd6', tile: true, open: 1.6 },
  { id: 'treasure', name: '藏宝室', minX: 4, maxX: 10, minZ: -7, maxZ: 0, color: 0xe3d6b8, mapColor: '#eadfc4', open: 1.6 },
  { id: 'princess', name: '公主房', minX: 4, maxX: 10, minZ: 0, maxZ: 7, color: 0xf2dfe6, mapColor: '#f7e8ee', open: 1.8 },
];

// 墙体线段 [x1, z1, x2, z2, 高度]
const WALLS = [
  // 外墙（南墙 z=7 留入户门洞 x -0.75..0.75）
  [-10, -7, 10, -7, 2.5],
  [-10, -7, -10, 7, 2.5],
  [10, -7, 10, 7, 2.5],
  [-10, 7, -0.75, 7, 2.5],
  [0.75, 7, 10, 7, 2.5],
  // 门厅 / 王座厅（z = -2；门洞 x -0.75..0.75）
  [-4, -2, -0.75, -2, 2.3],
  [0.75, -2, 4, -2, 2.3],
  // 西侧房间 / 门厅（x = -4；门洞 z -5.5..-4.0 与 z 2.0..3.5）
  [-4, -7, -4, -5.5, 2.3],
  [-4, -4.0, -4, 2.0, 2.3],
  [-4, 3.5, -4, 7, 2.3],
  // 东侧房间 / 门厅（x = 4；门洞 z -5.0..-3.6、-1.5..-0.1、2.2..3.6）
  [4, -7, 4, -5.0, 2.3],
  [4, -3.6, 4, -1.5, 2.3],
  [4, -0.1, 4, 2.2, 2.3],
  [4, 3.6, 4, 7, 2.3],
];

// 门洞
const DOORS = [
  { x: 0, z: 7, w: 1.5, dir: 'h', exterior: true },   // 入户门
  { x: 0, z: -2, w: 1.5, dir: 'h' },                  // 门厅 ↔ 王座厅
  { x: -4, z: -4.75, w: 1.5, dir: 'v' },              // 门厅 ↔ 宴会厅
  { x: -4, z: 2.75, w: 1.5, dir: 'v' },               // 门厅 ↔ 守卫室
  { x: 4, z: -4.3, w: 1.4, dir: 'v' },                // 王座厅 ↔ 藏宝室
  { x: 4, z: -0.8, w: 1.4, dir: 'v' },                // 门厅 ↔ 藏宝室
  { x: 4, z: 2.9, w: 1.4, dir: 'v' },                 // 门厅 ↔ 公主房
];

// 灯光（5 盏暖色点光：门厅 / 王座厅 / 宴会厅 / 藏宝室 / 公主房）
const LIGHTS = [
  { x: 0, y: 2.4, z: 3.5, color: 0xffe2b0, intensity: 0.85, dist: 20 },
  { x: 0, y: 2.4, z: -4.5, color: 0xffe8c0, intensity: 0.85, dist: 18 },
  { x: -7, y: 2.4, z: -3.5, color: 0xffe2b0, intensity: 0.8, dist: 18 },
  { x: 7, y: 2.4, z: -3.5, color: 0xffe8c0, intensity: 0.8, dist: 18 },
  { x: 7, y: 2.4, z: 3.5, color: 0xfff0d8, intensity: 0.75, dist: 18 },
];

const ITEMS = [
  // ============================================================ 门厅（12）
  h('carpet', '红毯', '🟥', 'home', makeRedCarpet, 0, 1.2, { ry: 0 }),
  h('carpet', '红毯', '🟥', 'home', makeRedCarpet, 0, 4.6, { ry: 0 }),
  h('knight', '骑士', '⚔️', 'people', makeKnightArmor, -2.8, 5.3, { collide: 0.4, shadow: 0.5, ry: 0.5 }),
  h('flag', '旗帜', '🚩', 'home', makeFlag, -3.3, 6.3, { collide: 0.3, shadow: 0.4, ry: 0.2 }),
  h('flag', '旗帜', '🚩', 'home', makeFlag, 3.3, 6.3, { collide: 0.3, shadow: 0.4, ry: -0.2 }),
  h('lamp', '路灯', '💡', 'home', makeLamp, -3.4, 1.2, { collide: 0.35, shadow: 0.45 }),
  h('lamp', '路灯', '💡', 'home', makeLamp, 3.4, 1.2, { collide: 0.35, shadow: 0.45 }),
  h('plant', '盆栽', '🌿', 'furniture', makePlant, -3.4, 4.0, { collide: 0.35, shadow: 0.5 }),
  h('vase', '花瓶', '🏺', 'home', makeVase, 3.3, 3.6, { collide: 0.3, shadow: 0.35 }),
  h('bench', '长椅', '🪑', 'home', makeBench, 3.2, 5.2, { ry: -PI / 2, collide: 0.7, shadow: 0.9 }),
  h('doormat', '门垫', '🟫', 'home', makeDoormat, 0, 6.3, { y: 0.012 }),
  h('door', '门', '🚪', 'home', makeDoor, 0.95, 6.55, { ry: PI }),

  // ============================================================ 王座厅（9）
  h('throne', '王座', '🪑', 'furniture', makeThrone, 0, -6.3, { collide: 0.7, shadow: 1.0 }),
  h('king', '国王', '🤴', 'people', makeKingStatue, -2.7, -6.3, { collide: 0.45, shadow: 0.6, ry: 0.3 }),
  h('queen', '王后', '👸', 'people', makeQueenStatue, 2.7, -6.3, { collide: 0.45, shadow: 0.6, ry: -0.3 }),
  h('crown', '王冠', '👑', 'toy', makeCrown, 1.0, -5.85, { shadow: 0.25, ry: 0.3, scale: 0.55 }),
  h('globe', '地球仪', '🌍', 'toy', makeGlobe, -2.9, -3.0, { collide: 0.25, shadow: 0.3 }),
  h('clock', '时钟', '🕰️', 'home', makeClock, 3.78, -3.2, { y: 1.7, ry: -PI / 2 }),
  h('picture', '画', '🖼️', 'furniture', makePicture, -3.82, -6.0, { y: 1.5, ry: PI / 2 }),
  h('vase', '花瓶', '🏺', 'home', makeVase, 2.9, -5.0, { collide: 0.3, shadow: 0.35 }),
  h('carpet', '红毯', '🟥', 'home', makeRedCarpet, 0, -4.4, { ry: 0 }),

  // ============================================================ 宴会厅（15）
  h('table', '桌子', '🪵', 'home', makeTable, -7.0, -3.5, { collide: 0.9, shadow: 1.1 }),
  h('chair', '椅子', '🪑', 'home', makeChair, -7.0, -5.2, { ry: 0, collide: 0.25, shadow: 0.3 }),
  h('chair', '椅子', '🪑', 'home', makeChair, -7.0, -1.8, { ry: PI, collide: 0.25, shadow: 0.3 }),
  h('chair', '椅子', '🪑', 'home', makeChair, -8.7, -3.5, { ry: PI / 2, collide: 0.25, shadow: 0.3 }),
  h('chair', '椅子', '🪑', 'home', makeChair, -5.3, -3.5, { ry: -PI / 2, collide: 0.25, shadow: 0.3 }),
  h('cake', '蛋糕', '🎂', 'food', makeCake, -7.0, -3.5, { y: 1.08 }),
  h('apple', '苹果', '🍎', 'food', makeApple, -7.6, -3.5, { y: 1.08 }),
  h('banana', '香蕉', '🍌', 'food', makeBanana, -6.4, -3.5, { y: 1.08 }),
  h('orange', '橙子', '🍊', 'food', makeOrange, -7.0, -4.2, { y: 1.08 }),
  h('plate', '盘子', '🍽️', 'kitchen', makePlate, -6.3, -4.1, { y: 1.08 }),
  h('cup', '杯子', '🥤', 'kitchen', makeCup, -7.8, -4.1, { y: 1.08 }),
  h('spoon', '勺子', '🥄', 'kitchen', makeSpoon, -7.4, -2.8, { y: 1.08, ry: 0.4 }),
  h('candle', '蜡烛', '🕯️', 'home', makeCandle, -8.0, -2.8, { y: 1.08 }),
  h('vase', '花瓶', '🏺', 'home', makeVase, -5.0, -6.2, { collide: 0.3, shadow: 0.35 }),
  h('picture', '画', '🖼️', 'furniture', makePicture, -9.82, -3.5, { y: 1.5, ry: PI / 2 }),

  // ============================================================ 守卫室（8）
  h('sword', '剑', '🗡️', 'home', makeSword, -9.8, 2.4, { y: 1.35, ry: PI / 2 }),
  h('shield', '盾牌', '🛡️', 'home', makeShield, -9.8, 4.4, { y: 1.35, ry: PI / 2 }),
  h('knight', '骑士', '⚔️', 'people', makeKnightArmor, -5.3, 5.9, { collide: 0.4, shadow: 0.5, ry: -0.4 }),
  h('flag', '旗帜', '🚩', 'home', makeFlag, -6.0, 6.3, { collide: 0.3, shadow: 0.4, ry: 0.3 }),
  h('key', '钥匙', '🔑', 'home', makeKey, -9.8, 5.6, { y: 1.55, ry: PI / 2 }),
  h('map', '地图', '🗺️', 'home', makeTreasureMap, -9.8, 1.2, { y: 1.5, ry: PI / 2 }),
  h('lamp', '路灯', '💡', 'home', makeLamp, -5.0, 2.2, { collide: 0.35, shadow: 0.45 }),
  h('bench', '长椅', '🪑', 'home', makeBench, -6.2, 3.0, { collide: 0.7, shadow: 0.9 }),

  // ============================================================ 藏宝室（9）
  h('treasure', '宝箱', '💰', 'toy', makeTreasure, 8.6, -5.6, { collide: 0.7, shadow: 0.9, ry: -0.3 }),
  h('gold', '金子', '🥇', 'home', makeGoldPile, 7.2, -5.9, { collide: 0.3, shadow: 0.4 }),
  h('gem', '宝石', '💎', 'home', makeGem, 9.4, -4.2, { collide: 0.2, shadow: 0.3 }),
  h('coin', '硬币', '🪙', 'home', makeCoinStack, 7.9, -4.6, { shadow: 0.2 }),
  h('dragon', '龙', '🐉', 'animal', makeDragonToy, 5.9, -6.2, { collide: 0.5, shadow: 0.6, ry: 0.4 }),
  h('map', '地图', '🗺️', 'home', makeTreasureMap, 9.82, -6.2, { y: 1.5, ry: -PI / 2 }),
  h('key', '钥匙', '🔑', 'home', makeKey, 8.6, -6.82, { y: 1.45, ry: 0 }),
  h('book', '书', '📚', 'toy', makeBook, 5.2, -2.2, { collide: 0.2, shadow: 0.25, ry: 0.3, scale: 0.9 }),
  h('vase', '花瓶', '🏺', 'home', makeVase, 9.4, -1.4, { collide: 0.3, shadow: 0.35 }),

  // ============================================================ 公主房（12）
  h('bed', '床', '🛏️', 'bedroom', makeBed, 7.6, 5.9, { collide: 1.0, shadow: 1.3 }),
  h('pillow', '枕头', '🛌', 'bedroom', makePillow, 7.6, 6.3, { y: 0.62 }),
  h('blanket', '被子', '💤', 'bedroom', makeBlanket, 7.6, 5.5, { y: 0.63 }),
  h('mirror', '镜子', '🪞', 'bedroom', makeMirror, 9.5, 4.4, { collide: 0.28, shadow: 0.4, ry: -PI / 2 }),
  h('dress', '连衣裙', '👘', 'clothing', makeDress, 9.8, 2.2, { y: 1.35, ry: -PI / 2 }),
  h('jewelry box', '首饰盒', '💍', 'clothing', makeJewelryBox, 8.6, 3.0, { collide: 0.25, shadow: 0.3, ry: -0.2 }),
  h('doll', '娃娃', '🪆', 'toy', makeDoll, 6.0, 2.8, { collide: 0.2, shadow: 0.3, ry: -0.2 }),
  h('teddy bear', '泰迪熊', '🧸', 'toy', makeTeddy, 5.5, 3.6, { collide: 0.25, shadow: 0.35, ry: 0.4, scale: 0.9 }),
  h('prince', '王子', '🫅', 'people', makePrinceDoll, 8.8, 1.3, { collide: 0.3, shadow: 0.4, ry: -0.3 }),
  h('crown', '王冠', '👑', 'toy', makeCrown, 7.9, 4.3, { shadow: 0.2, ry: -0.2, scale: 0.55 }),
  h('chair', '椅子', '🪑', 'home', makeChair, 6.0, 4.8, { ry: -0.6, collide: 0.25, shadow: 0.3 }),
  h('carpet', '红毯', '🟥', 'home', makeRedCarpet, 7.4, 3.4, { ry: 0 }),
];

export const CASTLE_LAYOUT = {
  id: 'castle',
  name: '童话城堡',
  bounds: { minX: -10, maxX: 10, minZ: -7, maxZ: 7 },
  wallHeight: 2.5,
  wallThick: 0.18,
  rooms: ROOMS,
  walls: WALLS,
  doors: DOORS,
  lights: LIGHTS,
  // 入户门（室内侧）：南墙 z=7，x -0.75..0.75
  door: { x: 0, z: 7, w: 1.5, h: 2.1 },
  exitPrompt: '出城堡',
  spawn: { x: 0, z: 5.8, heading: PI },
  camera: {
    radius: 9.6, radiusPortrait: 11.2,
    pitchBase: 0.68, pitchMin: 0.45, pitchMax: 1.08,
    zoomMin: 0.5, zoomMax: 1.35, minDist: 2.6,
    clampRect: true,
  },
  items: ITEMS,
  map: {
    type: 'interior',
    half: 13.4,
    viewRadius: 8.8,
    mapRadius: 12.6,
    rooms: ROOMS.map((r) => ({ id: r.id, minX: r.minX, maxX: r.maxX, minZ: r.minZ, maxZ: r.maxZ, color: r.mapColor, name: r.name, tile: !!r.tile })),
    walls: WALLS.map((w) => ({ x1: w[0], z1: w[1], x2: w[2], z2: w[3] })),
    door: { x: 0, z: 7 },
  },
};
