// 温馨小屋（室内场景）布局数据：房间、墙体、门窗、家具物品、出生点、相机与地图参数
import {
  makeTable, makeChair, makeClock, makeBook, makeTeddy, makeBackpack, makeUmbrella,
  makeMilk, makeBread, makeEgg, makeApple, makeBanana, makeOrange, makeBlocks, makeBroom,
} from '../props.js';
import { makeShoes } from '../layout.js';
import {
  makeSofa, makeTV, makeTvStand, makeCoffeeTable, makeCarpet, makeShelf, makeTableLamp, makePicture,
  makePlant, makeRemote, makeTelephone, makePillow, makeBed, makeBlanket, makeNightstand, makeWardrobe,
  makeMirror, makeAlarmClock, makeSlippers, makeFridge, makeStove, makePot, makePan, makeKettle,
  makeMicrowave, makeCabinet, makeSink, makeFaucet, makeBowl, makePlate, makeCup, makeSpoon, makeFork,
  makeKnife, makeChopsticks, makeTrashCan, makeBasket, makeBathtub, makeToilet, makeWashbasin, makeTowel,
  makeToothbrush, makeToothpaste, makeSoap, makeShampoo, makeWashingMachine, makeToiletPaper, makeDoormat,
  makeShoeCabinet, makeCoatRack, makeKey, makeDoor, makeWindow, makeDesk, makeComputer, makeGlobe,
} from './furniture.js';

let uid = 0;
function h(word, zh, emoji, cat, make, x, z, opts = {}) {
  return {
    id: `home_${word}_${++uid}`,
    kind: 'prop',
    word, zh, emoji, cat, make, x, z,
    y: opts.y ?? 0,
    ry: opts.ry ?? 0,
    scale: opts.scale ?? 1,
    collide: opts.collide ?? 0,
    shadow: opts.shadow ?? 0,
    phase: opts.phase ?? 0,
    hitR: opts.hitR ?? 0,
    tts: opts.tts ?? word,
  };
}

// 房间（x/z 为左上角范围，cx/cz 为中心）：用于地板与室内小地图
const ROOMS = [
  { id: 'living', name: '客厅', minX: -6.2, maxX: -0.4, minZ: -0.9, maxZ: 4.6, color: 0xe8c79a, mapColor: '#f0d6a8' },
  { id: 'bedroom', name: '卧室', minX: -6.2, maxX: -0.4, minZ: -4.6, maxZ: -0.9, color: 0xf0d6ae, mapColor: '#f6e2c0' },
  { id: 'kitchen', name: '厨房', minX: -0.4, maxX: 6.2, minZ: -4.6, maxZ: -1.1, color: 0xdfe9ee, mapColor: '#dbe8ee' },
  { id: 'dining', name: '餐厅', minX: -0.4, maxX: 3.0, minZ: -1.1, maxZ: 1.4, color: 0xe8c79a, mapColor: '#f0d6a8' },
  { id: 'bathroom', name: '卫生间', minX: 3.0, maxX: 6.2, minZ: -1.1, maxZ: 2.2, color: 0xcfe6f2, mapColor: '#cfe8f4' },
  { id: 'entry', name: '玄关', minX: -0.4, maxX: 3.0, minZ: 1.4, maxZ: 4.6, color: 0xefe2cf, mapColor: '#f3e8d6' },
  { id: 'study', name: '书房角', minX: 3.0, maxX: 6.2, minZ: 2.2, maxZ: 4.6, color: 0xe8c79a, mapColor: '#f0d6a8' },
];

// 墙体线段 [x1, z1, x2, z2, 高度]（轴对齐；门洞处断开）
const WALLS = [
  // 外墙
  [-6.2, -4.6, 6.2, -4.6, 2.4],   // 北
  [-6.2, -4.6, -6.2, 4.6, 2.4],   // 西
  [6.2, -4.6, 6.2, 4.6, 2.4],     // 东
  [-6.2, 4.6, 0.55, 4.6, 2.4],    // 南（左，到入户门洞 x 0.55~2.05）
  [2.05, 4.6, 6.2, 4.6, 2.4],     // 南（右）
  // 内墙：卧室 / 客厅（门洞 x -5.0 ~ -3.3）
  [-6.2, -0.9, -5.0, -0.9, 2.15],
  [-3.3, -0.9, -0.4, -0.9, 2.15],
  // 卧室 / 厨房
  [-0.4, -4.6, -0.4, -0.9, 2.15],
  // 客厅 / 餐厅+玄关（开口 z 2.6 ~ 4.4）
  [-0.4, -0.9, -0.4, 2.6, 2.15],
  [-0.4, 4.4, -0.4, 4.6, 2.15],
  // 厨房 / 餐厅（开口 x 0.8 ~ 2.6）
  [-0.4, -1.1, 0.8, -1.1, 2.15],
  [2.6, -1.1, 3.0, -1.1, 2.15],
  // 餐厅 / 卫生间（门洞 z -0.1 ~ 1.6）
  [3.0, -1.1, 3.0, -0.1, 2.15],
  [3.0, 1.6, 3.0, 2.2, 2.15],
  // 厨房 / 卫生间
  [3.0, -1.1, 6.2, -1.1, 2.15],
  // 卫生间 / 书房角
  [3.0, 2.2, 6.2, 2.2, 2.15],
];

const PI = Math.PI;

// 室内物品：约 78 个家具与生活用品（尽量常见；部分词与室外复用）
const ITEMS = [
  // ============================================================ 客厅（电视/沙发组靠北，西侧留出通往卧室的过道）
  h('carpet', '地毯', '🟦', 'furniture', makeCarpet, -1.6, 0.7, { y: 0.015, scale: 1.0 }),
  h('sofa', '沙发', '🛋️', 'furniture', makeSofa, -1.6, 1.5, { ry: PI, collide: 1.0, shadow: 1.5 }),
  h('tv stand', '电视柜', '🗄️', 'furniture', makeTvStand, -1.6, -0.62, { collide: 0.5, shadow: 0.9 }),
  h('TV', '电视', '📺', 'appliance', makeTV, -1.6, -0.62, { y: 0.55 }),
  h('coffee table', '茶几', '🟫', 'furniture', makeCoffeeTable, -1.6, 0.35, { collide: 0.45, shadow: 0.7 }),
  h('remote', '遥控器', '🎛️', 'appliance', makeRemote, -1.45, 0.42, { y: 0.47, ry: 0.5 }),
  h('telephone', '电话', '☎️', 'appliance', makeTelephone, -1.8, 0.38, { y: 0.47, ry: 0.3 }),
  h('pillow', '枕头', '🛌', 'bedroom', makePillow, -2.2, 1.42, { y: 0.62, ry: 0.4 }),
  h('table lamp', '台灯', '💡', 'furniture', makeTableLamp, -5.0, 4.2, { collide: 0.28, shadow: 0.45 }),
  h('shelf', '书架', '📚', 'furniture', makeShelf, -2.6, 4.35, { ry: PI, collide: 0.5, shadow: 0.8 }),
  h('plant', '盆栽', '🌿', 'furniture', makePlant, -5.9, 3.6, { collide: 0.35, shadow: 0.5 }),
  h('picture', '画', '🖼️', 'furniture', makePicture, -6.06, 1.6, { y: 1.4, ry: PI / 2 }),
  h('clock', '时钟', '🕰️', 'home', makeClock, -5.82, 2.6, { ry: PI / 2, scale: 0.55, collide: 0.32, shadow: 0.5 }),
  h('window', '窗户', '🪟', 'home', makeWindow, -4.6, 4.5, { y: 1.45, ry: PI }),

  // ============================================================ 卧室
  h('bed', '床', '🛏️', 'bedroom', makeBed, -5.05, -2.9, { ry: PI / 2, collide: 1.1, shadow: 1.4 }),
  h('pillow', '枕头', '🛌', 'bedroom', makePillow, -5.7, -2.9, { y: 0.57, ry: PI / 2 }),
  h('blanket', '被子', '💤', 'bedroom', makeBlanket, -4.48, -2.9, { y: 0.58, ry: PI / 2 }),
  h('teddy bear', '泰迪熊', '🧸', 'toy', makeTeddy, -5.0, -2.42, { y: 0.58, ry: 0.4, scale: 0.8 }),
  h('nightstand', '床头柜', '🗃️', 'bedroom', makeNightstand, -5.85, -1.45, { collide: 0.38, shadow: 0.5 }),
  h('alarm clock', '闹钟', '⏰', 'bedroom', makeAlarmClock, -5.85, -1.45, { y: 0.62 }),
  h('book', '书', '📚', 'toy', makeBook, -5.7, -1.55, { y: 0.62, ry: 0.3, scale: 0.8 }),
  h('wardrobe', '衣柜', '👗', 'bedroom', makeWardrobe, -1.1, -3.55, { ry: -PI / 2, collide: 0.7, shadow: 1.0 }),
  h('mirror', '镜子', '🪞', 'bedroom', makeMirror, -0.76, -1.75, { ry: -PI / 2, collide: 0.32, shadow: 0.4 }),
  h('slippers', '拖鞋', '🩴', 'home', makeSlippers, -4.6, -1.3, { ry: 0.3 }),
  h('window', '窗户', '🪟', 'home', makeWindow, -3.6, -4.5, { y: 1.45 }),
  h('door', '门', '🚪', 'home', makeDoor, -1.9, -1.02, { ry: 0.1, shadow: 0.3 }),

  // ============================================================ 厨房
  h('fridge', '冰箱', '🧊', 'appliance', makeFridge, 5.5, -4.05, { collide: 0.55, shadow: 0.8 }),
  h('stove', '灶台', '🔥', 'kitchen', makeStove, 4.3, -4.22, { collide: 0.5, shadow: 0.7 }),
  h('pot', '锅', '🍲', 'kitchen', makePot, 4.15, -4.22, { y: 0.9 }),
  h('pan', '平底锅', '🍳', 'kitchen', makePan, 4.52, -4.2, { y: 0.9, ry: 0.4 }),
  h('cabinet', '橱柜', '🧰', 'kitchen', makeCabinet, 2.6, -4.25, { collide: 0.75, shadow: 0.9 }),
  h('kettle', '水壶', '🫖', 'kitchen', makeKettle, 2.05, -4.22, { y: 0.9 }),
  h('microwave', '微波炉', '🍱', 'appliance', makeMicrowave, 2.98, -4.25, { y: 0.9 }),
  h('bowl', '碗', '🥣', 'kitchen', makeBowl, 2.5, -4.18, { y: 0.9, scale: 0.9 }),
  h('egg', '鸡蛋', '🥚', 'food', makeEgg, 2.28, -4.12, { y: 0.9, scale: 0.7 }),
  h('knife', '刀', '🔪', 'kitchen', makeKnife, 2.36, -4.36, { y: 0.9, ry: 0.2, scale: 0.8 }),
  h('chopsticks', '筷子', '🥢', 'kitchen', makeChopsticks, 2.42, -4.05, { y: 0.9, ry: 0.1, scale: 0.8 }),
  h('sink', '洗碗池', '🚰', 'kitchen', makeSink, 0.55, -4.25, { collide: 0.45, shadow: 0.6 }),
  h('faucet', '水龙头', '💦', 'kitchen', makeFaucet, 0.55, -4.44, { y: 0.9 }),
  h('trash can', '垃圾桶', '🗑️', 'home', makeTrashCan, 0.15, -1.55, { collide: 0.28, shadow: 0.4 }),
  h('broom', '扫帚', '🧹', 'home', makeBroom, -0.08, -1.25, { ry: 0.25, scale: 0.75, shadow: 0.2 }),
  h('basket', '篮子', '🧺', 'kitchen', makeBasket, 4.95, -3.25, { collide: 0.3, shadow: 0.4 }),
  h('apple', '苹果', '🍎', 'food', makeApple, 4.85, -3.2, { y: 0.2, scale: 0.6 }),
  h('banana', '香蕉', '🍌', 'food', makeBanana, 5.03, -3.36, { y: 0.18, scale: 0.6 }),
  h('orange', '橙子', '🍊', 'food', makeOrange, 5.08, -3.2, { y: 0.2, scale: 0.6 }),

  // ============================================================ 餐厅（餐桌靠西，东侧留出通道）
  h('table', '桌子', '🪵', 'home', makeTable, 0.35, 0.15, { scale: 0.55, collide: 0.55, shadow: 0.9 }),
  h('chair', '椅子', '🪑', 'home', makeChair, 0.35, -0.72, { scale: 0.72, collide: 0.28, shadow: 0.45 }),
  h('chair', '椅子', '🪑', 'home', makeChair, 0.35, 1.02, { ry: PI, scale: 0.72, collide: 0.28, shadow: 0.45 }),
  h('plate', '盘子', '🍽️', 'kitchen', makePlate, 0.35, 0.15, { y: 0.6, scale: 0.8 }),
  h('bread', '面包', '🍞', 'food', makeBread, 0.14, 0.3, { y: 0.6, scale: 0.72 }),
  h('milk', '牛奶', '🥛', 'food', makeMilk, 0.6, 0.3, { y: 0.6, scale: 0.72 }),
  h('cup', '杯子', '☕', 'kitchen', makeCup, 0.72, 0.04, { y: 0.6, scale: 0.85 }),
  h('spoon', '勺子', '🥄', 'kitchen', makeSpoon, 0.08, 0.04, { y: 0.6, ry: 0.4, scale: 0.9 }),
  h('fork', '叉子', '🍴', 'kitchen', makeFork, 0.62, -0.14, { y: 0.6, ry: -0.3, scale: 0.9 }),

  // ============================================================ 卫生间
  h('bathtub', '浴缸', '🛁', 'bathroom', makeBathtub, 5.25, 1.55, { collide: 0.85, shadow: 1.1 }),
  h('washing machine', '洗衣机', '🌀', 'appliance', makeWashingMachine, 5.75, -0.62, { collide: 0.45, shadow: 0.6 }),
  h('toilet', '马桶', '🚽', 'bathroom', makeToilet, 3.45, 1.62, { ry: PI / 2, collide: 0.4, shadow: 0.55 }),
  h('washbasin', '洗手台', '🧽', 'bathroom', makeWashbasin, 3.45, -0.5, { ry: PI / 2, collide: 0.4, shadow: 0.5 }),
  h('towel', '毛巾', '🧻', 'bathroom', makeTowel, 4.05, 2.12, { y: 1.25, ry: PI }),
  h('toothbrush', '牙刷', '🪥', 'bathroom', makeToothbrush, 3.5, -0.42, { y: 0.86, ry: 0.2, scale: 0.9 }),
  h('toothpaste', '牙膏', '🧴', 'bathroom', makeToothpaste, 3.58, -0.56, { y: 0.86, ry: 0.3, scale: 0.9 }),
  h('soap', '肥皂', '🧼', 'bathroom', makeSoap, 3.42, -0.6, { y: 0.86, scale: 0.9 }),
  h('shampoo', '洗发水', '🧴', 'bathroom', makeShampoo, 5.15, 1.86, { y: 0.68, scale: 0.9 }),
  h('toilet paper', '卫生纸', '🧻', 'bathroom', makeToiletPaper, 3.12, 1.78, { y: 0.78, ry: PI / 2 }),

  // ============================================================ 玄关 / 书房角
  h('doormat', '门垫', '🟫', 'home', makeDoormat, 1.3, 4.0, { y: 0.012 }),
  h('shoe cabinet', '鞋柜', '👞', 'home', makeShoeCabinet, 2.2, 4.32, { ry: PI, collide: 0.5, shadow: 0.7 }),
  h('key', '钥匙', '🔑', 'home', makeKey, 2.08, 4.3, { y: 0.66, ry: 0.4, scale: 0.9 }),
  h('shoes', '鞋子', '👟', 'home', makeShoes, 2.35, 3.92, { ry: 0.2, scale: 0.8, shadow: 0.3 }),
  h('umbrella', '雨伞', '☂️', 'home', makeUmbrella, -0.05, 4.25, { ry: 0.2, scale: 0.5, collide: 0.22, shadow: 0.3 }),
  h('coat rack', '衣帽架', '🧥', 'home', makeCoatRack, -0.02, 1.75, { collide: 0.28, shadow: 0.4 }),
  h('desk', '书桌', '🗒️', 'furniture', makeDesk, 5.55, 3.0, { ry: -PI / 2, collide: 0.6, shadow: 0.8 }),
  h('chair', '椅子', '🪑', 'home', makeChair, 4.65, 3.0, { ry: PI / 2, scale: 0.72, collide: 0.32, shadow: 0.45 }),
  h('computer', '电脑', '💻', 'appliance', makeComputer, 5.58, 3.0, { y: 0.78, ry: -PI / 2 }),
  h('book', '书', '📚', 'toy', makeBook, 5.45, 3.38, { y: 0.78, ry: 0.3, scale: 0.8 }),
  h('globe', '地球仪', '🌍', 'toy', makeGlobe, 5.3, 4.22, { collide: 0.22, shadow: 0.35 }),
  h('backpack', '背包', '🎒', 'home', makeBackpack, 4.3, 4.28, { ry: 0.4, scale: 0.85, collide: 0.22, shadow: 0.35 }),
  h('blocks', '积木', '🧱', 'toy', makeBlocks, 3.4, 2.42, { ry: 0.5, scale: 0.9, collide: 0.22, shadow: 0.4 }),
  h('window', '窗户', '🪟', 'home', makeWindow, 4.6, 4.5, { y: 1.45, ry: PI }),
];

export const HOME_LAYOUT = {
  id: 'home',
  name: '温馨小屋',
  bounds: { minX: -6.2, maxX: 6.2, minZ: -4.6, maxZ: 4.6 },
  wallHeight: 2.4,
  wallThick: 0.18,
  rooms: ROOMS,
  walls: WALLS,
  // 入户门（室内侧）：门洞在 x 0.65~1.95, z = 4.6；portal 在 main 里按 portal.id 匹配
  door: { x: 1.3, z: 4.6, w: 1.5, h: 2.1 },
  spawn: { x: 0.5, z: 3.3, heading: Math.PI }, // 进屋站位：玄关左侧，面向房间内（-Z）；与门口保持一点距离
  camera: {
    radius: 7.4, radiusPortrait: 8.8,
    pitchBase: 0.62, pitchMin: 0.42, pitchMax: 1.02,
    zoomMin: 0.5, zoomMax: 1.25, minDist: 2.0,
    clampRect: true,
  },
  items: ITEMS,
  map: {
    type: 'interior',
    half: 7.6,        // 静态底图覆盖 ±7.6 米
    viewRadius: 6.4,  // 局部雷达半径
    mapRadius: 7.2,   // 全图展开时标记可贴边范围
    rooms: ROOMS.map((r) => ({ minX: r.minX, maxX: r.maxX, minZ: r.minZ, maxZ: r.maxZ, color: r.mapColor, name: r.name })),
    walls: WALLS.map((w) => ({ x1: w[0], z1: w[1], x2: w[2], z2: w[3] })),
    door: { x: 1.3, z: 4.6 },
  },
};

export const INTERIORS = { home: HOME_LAYOUT };

// 所有室内布局的物品扁平列表（供单词表导出 / 音频生成）
export const INTERIOR_ITEMS = Object.values(INTERIORS).flatMap((l) => l.items);
