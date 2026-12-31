// 商店（童话杂货铺）室内布局：20m × 13m（260㎡），3 个区域：营业厅 / 仓库 / 收银角
// 商品整齐摆放在货架（3 层）上；收银角有收银员（cashier，可点读 + 双击对话 / 问答）
// 新词 15 个（candy / chocolate / chips / lollipop / yogurt / tissue / crayon / sticker / cart / counter / money / coin / bag / box / cashier），其余复用已有词
import {
  makeFridge, makeBasket, makeDoormat, makeDoor, makePlant,
} from './furniture.js';
import { makeNotebook, makePencil } from './furniture-more.js';
import {
  makeApple, makeBanana, makeOrange, makeMilk, makeJuice, makeIceCream, makeBall, makeDoll, makeTeddy,
  makeBlocks, makeBalloon, makeBook, makeClock,
} from '../props.js';
import {
  makeCandyJar, makeChocolate, makeChipsBag, makeLollipop, makeYogurtCup, makeTissueBox, makeCrayonBox,
  makeStickerSheet, makeShoppingCart, makeShoppingBag, makeMoney, makeCoinStack, makeCardboardBox,
  makeCheckoutCounter, makeShopShelf,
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

function npc(word, zh, emoji, config, x, z, opts = {}) {
  return {
    id: `shop_${word}_${++uid}`,
    kind: 'npc',
    word, zh, emoji, cat: 'people',
    npc: config, x, z,
    y: 0, ry: opts.ry ?? 0, scale: opts.scale ?? 1,
    collide: 0.42, shadow: 0.55, phase: 0, hitR: 0, colliders: null, tts: opts.tts ?? word,
  };
}

const PI = Math.PI;

// 货架层板顶面高度（与 makeShopShelf 对应）
const SHELF_Y = [0.48, 1.11, 1.74];
/** 货架上的商品位置：货架中心 (sx,sz)、朝向 ry、沿货架宽度偏移 lx、第 level 层 */
function onShelf(sx, sz, ry, lx, level) {
  const cs = Math.cos(ry);
  const sn = Math.sin(ry);
  const lz = 0.03;
  return { x: +(sx + lx * cs + lz * sn).toFixed(2), z: +(sz - lx * sn + lz * cs).toFixed(2), y: SHELF_Y[level], ry };
}
/** 把商品摆到货架层板上（y 由层板决定、不参与地面碰撞、无地面阴影） */
function hShelf(word, zh, emoji, cat, make, sh, lx, level, opts = {}) {
  const p = onShelf(sh.x, sh.z, sh.ry, lx, level);
  return h(word, zh, emoji, cat, make, p.x, p.z, { ...opts, y: p.y, ry: p.ry + (opts.dry || 0) });
}
/** 货架（可点读 shelf，宽 1.9m 三圆碰撞） */
function shelf(x, z, ry) {
  return h('shelf', '货架', '🗄️', 'furniture', makeShopShelf, x, z, {
    ry, collide: 0.42, colliders: [[-0.62, 0, 0.42], [0, 0, 0.42], [0.62, 0, 0.42]], shadow: 0.9,
  });
}

// 区域（x -10..10, z -6.5..6.5）
const ROOMS = [
  { id: 'store', name: '营业厅', minX: -10, maxX: 4, minZ: -1, maxZ: 6.5, color: 0xf3e6cf, mapColor: '#f6e9d4', open: 2.0 },
  { id: 'storage', name: '仓库', minX: -10, maxX: 4, minZ: -6.5, maxZ: -1, color: 0xe3e6ea, mapColor: '#e6e9ed', tile: true, open: 1.8 },
  { id: 'checkout', name: '收银角', minX: 4, maxX: 10, minZ: -6.5, maxZ: 6.5, color: 0xefe2cf, mapColor: '#f3e8d6', open: 1.8 },
];

// 墙体线段 [x1, z1, x2, z2, 高度]
const WALLS = [
  // 外墙（南墙 z=6.5 留入户门洞 x -0.75..0.75）
  [-10, -6.5, 10, -6.5, 2.4],
  [-10, -6.5, -10, 6.5, 2.4],
  [10, -6.5, 10, 6.5, 2.4],
  [-10, 6.5, -0.75, 6.5, 2.4],
  [0.75, 6.5, 10, 6.5, 2.4],
  // 营业厅 / 收银角 + 仓库 / 收银角（x = 4；门洞 z 1.6..3.2 与 z -3.6..-2.0）
  [4, -6.5, 4, -3.6, 2.25],
  [4, -2.0, 4, 1.6, 2.25],
  [4, 3.2, 4, 6.5, 2.25],
  // 营业厅 / 仓库（z = -1；门洞 x -7.0..-5.4）
  [-10, -1, -7.0, -1, 2.25],
  [-5.4, -1, 4, -1, 2.25],
];

// 门洞（x,z 为中心；dir 'h' 开在水平墙，'v' 开在竖直墙）
const DOORS = [
  { x: 0, z: 6.5, w: 1.5, dir: 'h', exterior: true },  // 入户门
  { x: 4, z: 2.4, w: 1.6, dir: 'v' },                  // 营业厅 ↔ 收银角
  { x: 4, z: -2.8, w: 1.6, dir: 'v' },                 // 仓库 ↔ 收银角
  { x: -6.2, z: -1, w: 1.6, dir: 'h' },                // 营业厅 ↔ 仓库
];

// 灯光（4 盏：营业厅 2 暖白 + 仓库 1 + 收银角 1）
const LIGHTS = [
  { x: -6.4, y: 2.3, z: 2.6, color: 0xfff0d8, intensity: 0.9, dist: 22 },
  { x: 0.8, y: 2.3, z: 2.6, color: 0xfff0d8, intensity: 0.9, dist: 22 },
  { x: -4.0, y: 2.3, z: -3.8, color: 0xeaf4ff, intensity: 0.8, dist: 20 },
  { x: 7.2, y: 2.3, z: 0.4, color: 0xfff0d8, intensity: 0.85, dist: 20 },
];

// 货架位置（营业厅北墙 4 组、西墙 3 组；收银角东墙 1 组；仓库北墙 2 组）
const N_Z = -0.66; // 北墙货架中心 z（背靠墙，面向南）
const W_X = -9.64; // 西墙货架中心 x（面向东）
const E_X = 9.64;  // 东墙货架中心 x（面向西）
const S_Z = -6.16; // 仓库北墙货架中心 z
const S1 = { x: -8.3, z: N_Z, ry: 0 };
const S2 = { x: -4.0, z: N_Z, ry: 0 };
const S3 = { x: -1.3, z: N_Z, ry: 0 };
const S4 = { x: 2.6, z: N_Z, ry: 0 };
const S5 = { x: W_X, z: 0.9, ry: PI / 2 };
const S6 = { x: W_X, z: 3.1, ry: PI / 2 };
const S7 = { x: W_X, z: 5.3, ry: PI / 2 };
const S8 = { x: E_X, z: -0.6, ry: -PI / 2 };
const W1 = { x: -8.4, z: S_Z, ry: 0 };
const W2 = { x: -4.6, z: S_Z, ry: 0 };

const ITEMS = [
  // ============================================================ 营业厅：货架（7 组）
  shelf(S1.x, S1.z, S1.ry),
  shelf(S2.x, S2.z, S2.ry),
  shelf(S3.x, S3.z, S3.ry),
  shelf(S4.x, S4.z, S4.ry),
  shelf(S5.x, S5.z, S5.ry),
  shelf(S6.x, S6.z, S6.ry),
  shelf(S7.x, S7.z, S7.ry),

  // ============================================================ 营业厅：货架上的商品（21 件，按层整齐摆放）
  // S1 零食架：糖果 / 巧克力 / 薯片 / 棒棒糖
  hShelf('candy', '糖果', '🍬', 'food', makeCandyJar, S1, -0.58, 1),
  hShelf('chocolate', '巧克力', '🍫', 'food', makeChocolate, S1, 0, 1, { dry: 0.1 }),
  hShelf('chips', '薯片', '🍟', 'food', makeChipsBag, S1, 0.58, 1, { scale: 0.85 }),
  hShelf('lollipop', '棒棒糖', '🍭', 'food', makeLollipop, S1, 0, 2, { scale: 0.62 }),
  // S2 饮品架：牛奶 / 果汁 / 酸奶 / 冰淇淋
  hShelf('milk', '牛奶', '🥛', 'food', makeMilk, S2, -0.58, 1, { scale: 0.62 }),
  hShelf('juice', '果汁', '🧃', 'food', makeJuice, S2, 0.58, 1, { scale: 0.58 }),
  hShelf('yogurt', '酸奶', '🍧', 'food', makeYogurtCup, S2, -0.58, 0),
  hShelf('ice cream', '冰淇淋', '🍦', 'food', makeIceCream, S2, 0.58, 0, { scale: 0.3 }),
  // S3 水果架：苹果 / 香蕉 / 橙子
  hShelf('apple', '苹果', '🍎', 'food', makeApple, S3, -0.58, 1, { scale: 0.66 }),
  hShelf('banana', '香蕉', '🍌', 'food', makeBanana, S3, 0, 1, { scale: 0.9 }),
  hShelf('orange', '橙子', '🍊', 'food', makeOrange, S3, 0.58, 1, { scale: 0.7 }),
  // S4 文具架：笔记本 / 铅笔 / 蜡笔 / 贴纸
  hShelf('notebook', '笔记本', '📒', 'toy', makeNotebook, S4, -0.58, 1, { dry: 0.15 }),
  hShelf('pencil', '铅笔', '✏️', 'toy', makePencil, S4, 0, 1, { dry: 0.35 }),
  hShelf('crayon', '蜡笔', '🖍️', 'toy', makeCrayonBox, S4, 0.58, 1, { dry: 0.1 }),
  hShelf('sticker', '贴纸', '✨', 'toy', makeStickerSheet, S4, -0.58, 0, { dry: -0.15 }),
  // S5 玩具架：皮球 / 积木 / 娃娃
  hShelf('ball', '皮球', '⚽', 'toy', makeBall, S5, -0.55, 1, { scale: 0.5 }),
  hShelf('blocks', '积木', '🧱', 'toy', makeBlocks, S5, 0.3, 1, { scale: 0.45, dry: 0.2 }),
  hShelf('doll', '娃娃', '🪆', 'toy', makeDoll, S5, -0.35, 2, { scale: 0.4 }),
  // S6 玩具架：泰迪熊 / 书
  hShelf('teddy bear', '泰迪熊', '🧸', 'toy', makeTeddy, S6, 0, 2, { scale: 0.35, dry: 0.3 }),
  hShelf('book', '书', '📚', 'toy', makeBook, S6, -0.45, 1, { scale: 0.5, dry: 0.3 }),
  // S7 日用品架：纸巾
  hShelf('tissue', '纸巾', '📄', 'home', makeTissueBox, S7, 0, 1, { dry: 0.2 }),

  // ============================================================ 营业厅：门口与角落（5 件）
  h('cart', '购物车', '🛒', 'home', makeShoppingCart, -2.6, 5.5, { collide: 0.6, shadow: 0.7, ry: 0.3 }),
  h('balloon', '气球', '🎈', 'toy', makeBalloon, 1.9, 5.4, { scale: 0.5, collide: 0.25, shadow: 0.3 }),
  h('plant', '盆栽', '🌿', 'furniture', makePlant, 3.4, 5.9, { collide: 0.35, shadow: 0.5 }),
  h('doormat', '门垫', '🟫', 'home', makeDoormat, 0, 6.05, { y: 0.012 }),
  h('door', '门', '🚪', 'home', makeDoor, 0.95, 6.12, { ry: PI }),

  // ============================================================ 收银角（11 件：收银台 + 台面 3 件 + 收银员 + 冷柜 + 挂钟 + 货架 + 商品 2 件）
  h('counter', '收银台', '🧾', 'furniture', makeCheckoutCounter, 7.3, 1.6, {
    ry: -PI / 2, collide: 0.45, colliders: [[-0.5, 0, 0.45], [0.5, 0, 0.45]], shadow: 1.0,
  }),
  h('money', '钱', '💵', 'home', makeMoney, 7.3, 1.2, { y: 0.97, ry: -PI / 2 + 0.15 }),
  h('coin', '硬币', '🪙', 'home', makeCoinStack, 7.3, 1.55, { y: 0.97, ry: -PI / 2 }),
  h('bag', '购物袋', '🛍️', 'home', makeShoppingBag, 7.3, 1.95, { y: 0.97, ry: -PI / 2 - 0.2 }),
  npc('cashier', '收银员', '🧑‍💼', {
    hairStyle: 'bob', hairColor: 0x4a3426, skin: 0xffdcc2, shirt: 0x8fd8ff, pants: 0x3f4a66,
    hat: 'cap', hatColor: 0xff8fb5, apron: 0xfff4e0,
  }, 8.5, 1.6, { ry: -PI / 2 }),
  h('fridge', '冰箱', '🧊', 'appliance', makeFridge, 5.4, -6.03, { collide: 0.55, shadow: 0.8 }),
  h('clock', '时钟', '🕰️', 'home', makeClock, 9.8, 3.8, { y: 1.7, ry: -PI / 2 }),
  shelf(S8.x, S8.z, S8.ry),
  hShelf('box', '盒子', '📦', 'home', makeCardboardBox, S8, -0.4, 0, { scale: 0.62 }),
  hShelf('box', '盒子', '📦', 'home', makeCardboardBox, S8, 0.35, 1, { scale: 0.62, dry: 0.15 }),

  // ============================================================ 仓库（5 件：2 组货架 + 2 个盒子 + 1 个篮子）
  shelf(W1.x, W1.z, W1.ry),
  shelf(W2.x, W2.z, W2.ry),
  hShelf('box', '盒子', '📦', 'home', makeCardboardBox, W1, -0.4, 0, { scale: 0.7 }),
  hShelf('box', '盒子', '📦', 'home', makeCardboardBox, W1, 0.35, 1, { scale: 0.7, dry: -0.15 }),
  hShelf('basket', '篮子', '🧺', 'kitchen', makeBasket, W2, 0, 1, { scale: 0.9 }),
];

export const SHOP_LAYOUT = {
  id: 'shop',
  name: '童话杂货铺',
  bounds: { minX: -10, maxX: 10, minZ: -6.5, maxZ: 6.5 },
  wallHeight: 2.4,
  wallThick: 0.18,
  rooms: ROOMS,
  walls: WALLS,
  doors: DOORS,
  lights: LIGHTS,
  // 入户门（室内侧）：南墙 z=6.5，x -0.75..0.75
  door: { x: 0, z: 6.5, w: 1.5, h: 2.1 },
  exitPrompt: '出商店',
  spawn: { x: 0, z: 5.5, heading: PI },
  camera: {
    radius: 10.4, radiusPortrait: 12.4,
    pitchBase: 0.68, pitchMin: 0.45, pitchMax: 1.08,
    zoomMin: 0.45, zoomMax: 1.35, minDist: 2.6,
    clampRect: true,
  },
  items: ITEMS,
  map: {
    type: 'interior',
    half: 13.4,
    viewRadius: 8.2,
    mapRadius: 12.6,
    rooms: ROOMS.map((r) => ({ id: r.id, minX: r.minX, maxX: r.maxX, minZ: r.minZ, maxZ: r.maxZ, color: r.mapColor, name: r.name, tile: !!r.tile })),
    walls: WALLS.map((w) => ({ x1: w[0], z1: w[1], x2: w[2], z2: w[3] })),
    door: { x: 0, z: 6.5 },
  },
};
