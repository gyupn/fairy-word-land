// 商店（童话杂货铺）室内布局：12m × 8m（96㎡），3 个区域：营业厅 / 仓库 / 收银角
// 新词 13 个（candy / chocolate / chips / lollipop / yogurt / tissue / crayon / sticker / cart / bag / money / coin / box），其余复用已有词
import {
  makeShelf, makeFridge, makeBasket, makeDoormat, makeDoor, makePlant,
} from './furniture.js';
import { makeNotebook, makePencil } from './furniture-more.js';
import {
  makeApple, makeBanana, makeOrange, makeMilk, makeJuice, makeIceCream, makeBall, makeDoll, makeTeddy,
  makeBlocks, makeBalloon, makeBook, makeClock,
} from '../props.js';
import {
  makeCandyJar, makeChocolate, makeChipsBag, makeLollipop, makeYogurtCup, makeTissueBox, makeCrayonBox,
  makeStickerSheet, makeShoppingCart, makeShoppingBag, makeMoney, makeCoinStack, makeCardboardBox, makeCheckoutCounter,
} from './furniture-shop.js';

let uid = 0;
function h(word, zh, emoji, cat, make, x, z, opts = {}) {
  return {
    id: `shop_${word}_${++uid}`,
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

// 区域（x -6..6, z -4..4）
const ROOMS = [
  { id: 'store', name: '营业厅', minX: -6, maxX: 2, minZ: -0.5, maxZ: 4, color: 0xf3e6cf, mapColor: '#f6e9d4', open: 1.6 },
  { id: 'storage', name: '仓库', minX: -6, maxX: 2, minZ: -4, maxZ: -0.5, color: 0xe3e6ea, mapColor: '#e6e9ed', tile: true, open: 1.4 },
  { id: 'checkout', name: '收银角', minX: 2, maxX: 6, minZ: -4, maxZ: 4, color: 0xefe2cf, mapColor: '#f3e8d6', open: 1.4 },
];

// 墙体线段 [x1, z1, x2, z2, 高度]
const WALLS = [
  // 外墙（南墙 z=4 留入户门洞 x -0.75..0.75）
  [-6, -4, 6, -4, 2.3],
  [-6, -4, -6, 4, 2.3],
  [6, -4, 6, 4, 2.3],
  [-6, 4, -0.75, 4, 2.3],
  [0.75, 4, 6, 4, 2.3],
  // 营业厅 / 收银角 + 仓库 / 收银角（x = 2；门洞 z 1.7..3.3 与 z -2.9..-1.5）
  [2, -4, 2, -2.9, 2.15],
  [2, -1.5, 2, 1.7, 2.15],
  [2, 3.3, 2, 4, 2.15],
  // 营业厅 / 仓库（z = -0.5；门洞 x -2.25..-0.75）
  [-6, -0.5, -2.25, -0.5, 2.15],
  [-0.75, -0.5, 2, -0.5, 2.15],
];

// 门洞（x,z 为中心；dir 'h' 开在水平墙，'v' 开在竖直墙）
const DOORS = [
  { x: 0, z: 4, w: 1.5, dir: 'h', exterior: true },   // 入户门
  { x: 2, z: 2.5, w: 1.6, dir: 'v' },                 // 营业厅 ↔ 收银角
  { x: 2, z: -2.2, w: 1.4, dir: 'v' },                // 仓库 ↔ 收银角
  { x: -1.5, z: -0.5, w: 1.5, dir: 'h' },             // 营业厅 ↔ 仓库
];

// 灯光（3 盏：营业厅 2 暖白 + 仓库/收银 1 冷白）
const LIGHTS = [
  { x: -3.0, y: 2.2, z: 1.8, color: 0xfff0d8, intensity: 0.9, dist: 16 },
  { x: 4.2, y: 2.2, z: 1.0, color: 0xfff0d8, intensity: 0.85, dist: 16 },
  { x: -1.8, y: 2.2, z: -2.4, color: 0xeaf4ff, intensity: 0.8, dist: 14 },
];

const ITEMS = [
  // ============================================================ 营业厅（28）
  // 货架与零食
  h('shelf', '货架', '🗄️', 'furniture', makeShelf, -4.9, 0.0, { collide: 0.5, shadow: 0.8 }),
  h('shelf', '货架', '🗄️', 'furniture', makeShelf, -3.4, 0.0, { collide: 0.5, shadow: 0.8 }),
  h('candy', '糖果', '🍬', 'food', makeCandyJar, -4.9, 0.72, { scale: 1.0 }),
  h('chocolate', '巧克力', '🍫', 'food', makeChocolate, -4.35, 0.72, { ry: 0.2 }),
  h('chips', '薯片', '🍟', 'food', makeChipsBag, -3.4, 0.72, { ry: -0.1 }),
  h('lollipop', '棒棒糖', '🍭', 'food', makeLollipop, -2.85, 0.72, {}),
  // 冷柜与饮品
  h('fridge', '冰箱', '🧊', 'appliance', makeFridge, -5.45, 2.5, { ry: PI / 2, collide: 0.55, shadow: 0.8 }),
  h('yogurt', '酸奶', '🍧', 'food', makeYogurtCup, -4.9, 2.2, { ry: 0.2 }),
  h('milk', '牛奶', '🥛', 'food', makeMilk, -4.9, 2.75, { ry: -0.1 }),
  h('juice', '果汁', '🧃', 'food', makeJuice, -4.55, 3.3, { ry: 0.3 }),
  h('ice cream', '冰淇淋', '🍦', 'food', makeIceCream, -5.25, 3.35, {}),
  // 水果
  h('apple', '苹果', '🍎', 'food', makeApple, -3.65, 2.3, { ry: 0.2 }),
  h('banana', '香蕉', '🍌', 'food', makeBanana, -3.15, 2.4, { ry: -0.3 }),
  h('orange', '橙子', '🍊', 'food', makeOrange, -2.65, 2.3, { ry: 0.4 }),
  // 玩具
  h('ball', '皮球', '⚽', 'toy', makeBall, -1.9, 1.9, { collide: 0.42, shadow: 0.5 }),
  h('doll', '娃娃', '🪆', 'toy', makeDoll, -1.45, 2.55, { collide: 0.2, shadow: 0.3, ry: -0.2 }),
  h('teddy bear', '泰迪熊', '🧸', 'toy', makeTeddy, -1.0, 1.7, { collide: 0.25, shadow: 0.35, ry: 0.3, scale: 0.9 }),
  h('blocks', '积木', '🧱', 'toy', makeBlocks, -1.5, 3.2, { collide: 0.3, shadow: 0.4, ry: 0.2 }),
  h('balloon', '气球', '🎈', 'toy', makeBalloon, 1.5, 2.6, { scale: 0.55, collide: 0.3, shadow: 0.3 }),
  // 文具
  h('notebook', '笔记本', '📒', 'toy', makeNotebook, 0.35, 0.35, { ry: 0.15 }),
  h('pencil', '铅笔', '✏️', 'toy', makePencil, 0.75, 0.3, { ry: 0.5 }),
  h('crayon', '蜡笔', '🖍️', 'toy', makeCrayonBox, 0.6, 1.05, { ry: 0.1 }),
  h('sticker', '贴纸', '✨', 'toy', makeStickerSheet, 1.1, 1.05, { ry: -0.15 }),
  h('book', '书', '📚', 'toy', makeBook, 1.45, 1.45, { collide: 0.2, shadow: 0.25, ry: 0.3, scale: 0.9 }),
  // 门口
  h('cart', '购物车', '🛒', 'home', makeShoppingCart, -2.4, 3.3, { collide: 0.6, shadow: 0.7, ry: 0.3 }),
  h('plant', '盆栽', '🌿', 'furniture', makePlant, 1.4, 3.5, { collide: 0.35, shadow: 0.5 }),
  h('doormat', '门垫', '🟫', 'home', makeDoormat, 0, 3.7, { y: 0.012 }),
  h('door', '门', '🚪', 'home', makeDoor, 0.95, 3.62, { ry: PI }),

  // ============================================================ 收银角（8）
  h('counter', '收银台', '🧾', 'furniture', makeCheckoutCounter, 4.4, 1.6, { collide: 0.9, shadow: 1.0 }),
  h('money', '钱', '💵', 'home', makeMoney, 4.0, 1.6, { y: 0.97, ry: 0.15 }),
  h('coin', '硬币', '🪙', 'home', makeCoinStack, 4.35, 1.6, { y: 0.97 }),
  h('bag', '购物袋', '🛍️', 'home', makeShoppingBag, 4.75, 1.6, { y: 0.97, ry: -0.2 }),
  h('tissue', '纸巾', '📄', 'home', makeTissueBox, 5.2, 2.5, { collide: 0.2, shadow: 0.25, ry: 0.2 }),
  h('clock', '时钟', '🕰️', 'home', makeClock, 5.78, -2.2, { y: 1.7, ry: -PI / 2 }),
  h('shelf', '货架', '🗄️', 'furniture', makeShelf, 5.35, -3.2, { ry: -PI / 2, collide: 0.5, shadow: 0.8 }),
  h('box', '盒子', '📦', 'home', makeCardboardBox, 4.5, -3.2, { collide: 0.4, shadow: 0.5, ry: 0.15 }),

  // ============================================================ 仓库（5）
  h('shelf', '货架', '🗄️', 'furniture', makeShelf, -4.8, -3.55, { collide: 0.5, shadow: 0.8 }),
  h('box', '盒子', '📦', 'home', makeCardboardBox, -3.8, -3.2, { collide: 0.4, shadow: 0.5, ry: -0.2 }),
  h('box', '盒子', '📦', 'home', makeCardboardBox, -3.05, -3.5, { collide: 0.4, shadow: 0.5, ry: 0.25 }),
  h('box', '盒子', '📦', 'home', makeCardboardBox, -1.2, -3.4, { collide: 0.4, shadow: 0.5, ry: 0.1 }),
  h('basket', '篮子', '🧺', 'kitchen', makeBasket, -2.0, -2.6, { collide: 0.3, shadow: 0.4 }),
];

export const SHOP_LAYOUT = {
  id: 'shop',
  name: '童话杂货铺',
  bounds: { minX: -6, maxX: 6, minZ: -4, maxZ: 4 },
  wallHeight: 2.3,
  wallThick: 0.18,
  rooms: ROOMS,
  walls: WALLS,
  doors: DOORS,
  lights: LIGHTS,
  // 入户门（室内侧）：南墙 z=4，x -0.75..0.75
  door: { x: 0, z: 4, w: 1.5, h: 2.1 },
  exitPrompt: '出商店',
  spawn: { x: 0, z: 3.0, heading: PI },
  camera: {
    radius: 7.6, radiusPortrait: 9.0,
    pitchBase: 0.66, pitchMin: 0.45, pitchMax: 1.05,
    zoomMin: 0.55, zoomMax: 1.3, minDist: 2.2,
    clampRect: true,
  },
  items: ITEMS,
  map: {
    type: 'interior',
    half: 8.6,
    viewRadius: 5.8,
    mapRadius: 8.2,
    rooms: ROOMS.map((r) => ({ id: r.id, minX: r.minX, maxX: r.maxX, minZ: r.minZ, maxZ: r.maxZ, color: r.mapColor, name: r.name, tile: !!r.tile })),
    walls: WALLS.map((w) => ({ x1: w[0], z1: w[1], x2: w[2], z2: w[3] })),
    door: { x: 0, z: 4 },
  },
};
