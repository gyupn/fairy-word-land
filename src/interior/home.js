// 温馨小屋（室内场景）布局数据：13 个房间 + 东西向主走廊、墙体与门洞、家具物品、出生点、相机与地图参数
// 户型 28m × 19m（532㎡）：北排 主卧/儿童房/厨房/洗衣房/储藏室，中间主走廊（2.2m 宽），
// 中排 客厅/餐厅/卫生间/书房，南排 阳台/玄关/衣帽间/游戏室；共 161 件物品、19 个门洞
import {
  makeTable, makeChair, makeClock, makeBook, makeTeddy, makeBackpack, makeBall, makeBlocks, makeDoll,
  makeMilk, makeBread,
} from '../props.js';
import {
  makeSofa, makeTV, makeTvStand, makeCoffeeTable, makeCarpet, makeShelf, makeTableLamp, makePicture,
  makePlant, makeRemote, makeTelephone, makePillow, makeBed, makeBlanket, makeNightstand, makeWardrobe,
  makeMirror, makeAlarmClock, makeSlippers, makeFridge, makeStove, makePot, makePan, makeKettle,
  makeMicrowave, makeCabinet, makeSink, makeFaucet, makeBowl, makePlate, makeCup, makeSpoon, makeFork,
  makeKnife, makeChopsticks, makeTrashCan, makeBasket, makeBathtub, makeToilet, makeWashbasin, makeTowel,
  makeToothbrush, makeToothpaste, makeSoap, makeShampoo, makeWashingMachine, makeToiletPaper, makeDoormat,
  makeShoeCabinet, makeCoatRack, makeKey, makeDoor, makeWindow, makeDesk, makeComputer, makeGlobe,
} from './furniture.js';
import {
  makeDressingTable, makeStool, makeCurtain, makePajamas, makeHanger,
  makeBunkBed, makeToyBox, makeNightLight, makeRockingHorse, makePiggyBank, makeEasel,
  makeOven, makeDishwasher, makeRiceCooker, makeBlender, makeCuttingBoard, makeLadle, makeApron, makeToaster, makeKitchenIsland,
  makeDryer, makeLaundryBasket, makeDetergent, makeIron, makeIroningBoard, makeMop, makeVacuumCleaner, makeDryingRack,
  makeFloorLamp, makeSpeaker, makeVase, makeCushion, makeFishTank, makeRobotVacuum, makePhotoFrame,
  makeSideboard, makeTablecloth, makePlacemat, makeFruitPlate, makeCandle, makeHighChair,
  makeShower, makeBathMat, makeShowerCurtain,
  makePrinter, makeNotebook, makePen, makePencil, makeEraser, makeRuler, makeScissors, makeGlue, makeStapler,
  makeShoeBench, makeRaincoat, makeHandbag, makePackage, makeMask,
  makeRockingChair, makeTelescope, makeHammock, makeWindChime, makeBirdcage, makeFlowerStand, makeCatBed,
  makeClothes, makeDress, makeShirt, makePants, makeCoat, makeScarf, makeGloves, makeSocks, makeSuitcase, makeJewelryBox,
  makeComb, makeHairDryer, makeScale, makeBathrobe,
} from './furniture-more.js';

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
    colliders: opts.colliders ?? null,
    tts: opts.tts ?? word,
  };
}

const PI = Math.PI;

// 房间（minX/maxX/minZ/maxZ）：tile=瓷砖地面，open=要求保留的无碰撞空地边长（米）
const ROOMS = [
  // 北排（z -9.5..-1.5）
  { id: 'bedroom', name: '主卧', minX: -14, maxX: -7, minZ: -9.5, maxZ: -1.5, color: 0xf0d6ae, mapColor: '#f6e2c0', open: 2.4 },
  { id: 'kids', name: '儿童房', minX: -7, maxX: -1, minZ: -9.5, maxZ: -1.5, color: 0xf3e3c4, mapColor: '#f8eccf', open: 2.4 },
  { id: 'kitchen', name: '厨房', minX: -1, maxX: 6, minZ: -9.5, maxZ: -1.5, color: 0xdfe9ee, mapColor: '#dbe8ee', tile: true, open: 2.4 },
  { id: 'laundry', name: '洗衣房', minX: 6, maxX: 10, minZ: -9.5, maxZ: -1.5, color: 0xd8e8e2, mapColor: '#d5ebe2', tile: true, open: 1.6 },
  { id: 'storage', name: '储藏室', minX: 10, maxX: 14, minZ: -9.5, maxZ: -1.5, color: 0xe6e0d2, mapColor: '#ece6d8', open: 1.6 },
  // 东西向主走廊（z -1.5..0.7，宽 2.2m）
  { id: 'hall', name: '走廊', minX: -14, maxX: 14, minZ: -1.5, maxZ: 0.7, color: 0xe9d3b0, mapColor: '#f0ddbd', open: 1.6 },
  // 中排（z 0.7..5.7）
  { id: 'living', name: '客厅', minX: -14, maxX: -3, minZ: 0.7, maxZ: 5.7, color: 0xe8c79a, mapColor: '#f0d6a8', open: 2.6 },
  { id: 'dining', name: '餐厅', minX: -3, maxX: 3, minZ: 0.7, maxZ: 5.7, color: 0xe8c79a, mapColor: '#f0d6a8', open: 2.0 },
  { id: 'bathroom', name: '卫生间', minX: 3, maxX: 8, minZ: 0.7, maxZ: 5.7, color: 0xcfe6f2, mapColor: '#cfe8f4', tile: true, open: 1.6 },
  { id: 'study', name: '书房', minX: 8, maxX: 14, minZ: 0.7, maxZ: 5.7, color: 0xe8c79a, mapColor: '#f0d6a8', open: 1.8 },
  // 南排（z 5.7..9.5）
  { id: 'balcony', name: '阳台', minX: -14, maxX: -5, minZ: 5.7, maxZ: 9.5, color: 0xe3e9d8, mapColor: '#e6eedc', tile: true, open: 2.0 },
  { id: 'entry', name: '玄关', minX: -5, maxX: 2, minZ: 5.7, maxZ: 9.5, color: 0xefe2cf, mapColor: '#f3e8d6', tile: true, open: 2.0 },
  { id: 'closet', name: '衣帽间', minX: 2, maxX: 8, minZ: 5.7, maxZ: 9.5, color: 0xeedfd8, mapColor: '#f3e6de', open: 1.8 },
  { id: 'playroom', name: '游戏室', minX: 8, maxX: 14, minZ: 5.7, maxZ: 9.5, color: 0xf6e6c8, mapColor: '#fbefd8', open: 1.8 },
];

// 墙体线段 [x1, z1, x2, z2, 高度]（轴对齐；门洞处断开）
const WALLS = [
  // 外墙（南墙 z=9.5 留入户门洞 x -2.4..-0.8）
  [-14, -9.5, 14, -9.5, 2.5],
  [-14, -9.5, -14, 9.5, 2.5],
  [14, -9.5, 14, 9.5, 2.5],
  [-14, 9.5, -2.4, 9.5, 2.5],
  [-0.8, 9.5, 14, 9.5, 2.5],
  // 北排房间 / 走廊（z = -1.5）：主卧 / 儿童房 / 厨房 / 洗衣房 / 储藏室 门洞
  [-14, -1.5, -11.3, -1.5, 2.2],
  [-9.7, -1.5, -4.8, -1.5, 2.2],
  [-3.2, -1.5, 1.7, -1.5, 2.2],
  [3.3, -1.5, 7.25, -1.5, 2.2],
  [8.75, -1.5, 11.25, -1.5, 2.2],
  [12.75, -1.5, 14, -1.5, 2.2],
  // 走廊 / 中排（z = 0.7）：客厅 / 餐厅 / 卫生间 / 书房 门洞
  [-14, 0.7, -8.9, 0.7, 2.2],
  [-7.1, 0.7, -0.9, 0.7, 2.2],
  [0.9, 0.7, 4.75, 0.7, 2.2],
  [6.25, 0.7, 10.2, 0.7, 2.2],
  [11.8, 0.7, 14, 0.7, 2.2],
  // 北排房间之间的竖墙
  [-7, -9.5, -7, -6.25, 2.2],
  [-7, -4.75, -7, -1.5, 2.2],
  [-1, -9.5, -1, -1.5, 2.2],
  [6, -9.5, 6, -6.25, 2.2],
  [6, -4.75, 6, -1.5, 2.2],
  [10, -9.5, 10, -6.25, 2.2],
  [10, -4.75, 10, -1.5, 2.2],
  // 中排房间之间的竖墙
  [-3, 0.7, -3, 2.3, 2.2],
  [-3, 4.1, -3, 5.7, 2.2],
  [3, 0.7, 3, 5.7, 2.2],
  [8, 0.7, 8, 9.5, 2.2],
  // 中排 / 南排（z = 5.7）：客厅↔阳台、玄关↔餐厅、书房↔游戏室 门洞
  [-14, 5.7, -10.4, 5.7, 2.2],
  [-8.6, 5.7, -1.4, 5.7, 2.2],
  [0.4, 5.7, 10.25, 5.7, 2.2],
  [11.75, 5.7, 14, 5.7, 2.2],
  // 南排房间之间的竖墙：阳台↔玄关、玄关↔衣帽间（带门洞）
  [-5, 5.7, -5, 6.85, 2.2],
  [-5, 8.35, -5, 9.5, 2.2],
  [2, 5.7, 2, 6.85, 2.2],
  [2, 8.35, 2, 9.5, 2.2],
];

// 门洞（x,z 为门洞中心；dir 'h' = 开在水平墙上，宽沿 x；'v' = 开在竖直墙上，宽沿 z）
const DOORS = [
  { x: -1.6, z: 9.5, w: 1.6, dir: 'h', exterior: true },  // 入户门（玄关南墙）
  // 北排 ↔ 走廊
  { x: -10.5, z: -1.5, w: 1.6, dir: 'h' },                // 主卧 ↔ 走廊
  { x: -4.0, z: -1.5, w: 1.6, dir: 'h' },                 // 儿童房 ↔ 走廊
  { x: 2.5, z: -1.5, w: 1.6, dir: 'h' },                  // 厨房 ↔ 走廊
  { x: 8.0, z: -1.5, w: 1.5, dir: 'h' },                  // 洗衣房 ↔ 走廊
  { x: 12.0, z: -1.5, w: 1.5, dir: 'h' },                 // 储藏室 ↔ 走廊
  // 中排 ↔ 走廊
  { x: -8.0, z: 0.7, w: 1.8, dir: 'h' },                  // 客厅 ↔ 走廊
  { x: 0.0, z: 0.7, w: 1.8, dir: 'h' },                   // 餐厅 ↔ 走廊
  { x: 5.5, z: 0.7, w: 1.5, dir: 'h' },                   // 卫生间 ↔ 走廊
  { x: 11.0, z: 0.7, w: 1.6, dir: 'h' },                  // 书房 ↔ 走廊
  // 中排内部与南排
  { x: -3.0, z: 3.2, w: 1.8, dir: 'v' },                  // 客厅 ↔ 餐厅
  { x: -9.5, z: 5.7, w: 1.8, dir: 'h' },                  // 客厅 ↔ 阳台
  { x: -0.5, z: 5.7, w: 1.8, dir: 'h' },                  // 玄关 ↔ 餐厅
  { x: -5.0, z: 7.6, w: 1.5, dir: 'v' },                  // 玄关 ↔ 阳台
  { x: 2.0, z: 7.6, w: 1.5, dir: 'v' },                   // 玄关 ↔ 衣帽间
  { x: 11.0, z: 5.7, w: 1.5, dir: 'h' },                  // 书房 ↔ 游戏室
  // 北排房间之间
  { x: -7.0, z: -5.5, w: 1.5, dir: 'v' },                 // 主卧 ↔ 儿童房
  { x: 6.0, z: -5.5, w: 1.5, dir: 'v' },                  // 厨房 ↔ 洗衣房
  { x: 10.0, z: -5.5, w: 1.5, dir: 'v' },                 // 洗衣房 ↔ 储藏室
];

// 室内灯光（8 盏暖色点光源：走廊 2、客厅、餐厅、主卧、儿童房、厨房、南侧）
const LIGHTS = [
  { x: -6.5, y: 2.3, z: -0.4, color: 0xffe8c0, intensity: 0.8, dist: 26 },
  { x: 6.5, y: 2.3, z: -0.4, color: 0xffe8c0, intensity: 0.8, dist: 26 },
  { x: -9.5, y: 2.3, z: 3.2, color: 0xffe2b0, intensity: 0.85, dist: 26 },
  { x: 1.0, y: 2.3, z: 3.2, color: 0xfff0c8, intensity: 0.8, dist: 24 },
  { x: -10.5, y: 2.3, z: -5.5, color: 0xffe8c0, intensity: 0.8, dist: 26 },
  { x: -4.0, y: 2.3, z: -5.5, color: 0xfff0c8, intensity: 0.75, dist: 24 },
  { x: 2.5, y: 2.3, z: -5.5, color: 0xfff0c8, intensity: 0.8, dist: 24 },
  { x: 7.0, y: 2.3, z: 7.4, color: 0xffe8c0, intensity: 0.75, dist: 24 },
];

// 室内物品：13 个房间 + 走廊共 161 件（原有 150 件 + 11 件复用已有单词的新家具）
const ITEMS = [
  // ============================================================ 主卧（14）
  h('bed', '床', '🛏️', 'bedroom', makeBed, -12.0, -6.4, { collide: 1.1, shadow: 1.4 }),
  h('pillow', '枕头', '🛌', 'bedroom', makePillow, -12.0, -6.9, { y: 0.62 }),
  h('blanket', '被子', '💤', 'bedroom', makeBlanket, -12.0, -5.7, { y: 0.63 }),
  h('nightstand', '床头柜', '🗃️', 'bedroom', makeNightstand, -13.2, -4.5, { collide: 0.38, shadow: 0.5 }),
  h('alarm clock', '闹钟', '⏰', 'bedroom', makeAlarmClock, -13.2, -4.5, { y: 0.62 }),
  h('dressing table', '梳妆台', '🪞', 'bedroom', makeDressingTable, -10.6, -9.0, { collide: 0.5, shadow: 0.8 }),
  h('stool', '凳子', '💺', 'furniture', makeStool, -10.6, -8.0, { collide: 0.25, shadow: 0.35 }),
  h('pajamas', '睡衣', '🩱', 'clothing', makePajamas, -10.1, -9.0, { y: 0.82, ry: 0.2 }),
  h('mirror', '镜子', '🪞', 'bedroom', makeMirror, -9.2, -9.15, { collide: 0.28, shadow: 0.4 }),
  h('wardrobe', '衣柜', '👗', 'bedroom', makeWardrobe, -7.46, -8.3, { ry: -PI / 2, scale: 0.9, collide: 0.6, shadow: 0.9 }),
  h('window', '窗户', '🪟', 'home', makeWindow, -12.0, -9.37, { y: 1.55 }),
  h('curtain', '窗帘', '🪟', 'home', makeCurtain, -12.0, -9.32, { y: 1.55 }),
  h('hanger', '衣架', '🧷', 'clothing', makeHanger, -7.5, -9.38, { y: 1.85 }),
  h('slippers', '拖鞋', '🩴', 'home', makeSlippers, -9.0, -2.2, { ry: 0.3 }),

  // ============================================================ 儿童房（11）
  h('bunk bed', '上下铺', '🛏️', 'bedroom', makeBunkBed, -5.4, -8.1, { collide: 1.0, shadow: 1.3 }),
  h('teddy bear', '泰迪熊', '🧸', 'toy', makeTeddy, -4.9, -7.45, { y: 0.52, ry: 0.4, scale: 0.8 }),
  h('desk', '书桌', '🗒️', 'furniture', makeDesk, -2.6, -9.0, { collide: 0.55, shadow: 0.8 }),
  h('chair', '椅子', '🪑', 'home', makeChair, -2.6, -8.0, { ry: PI, scale: 0.72, collide: 0.25, shadow: 0.45 }),
  h('table lamp', '台灯', '💡', 'furniture', makeTableLamp, -3.02, -9.08, { y: 0.8 }),
  h('book', '书', '📚', 'toy', makeBook, -2.35, -9.02, { y: 0.8, ry: 0.3, scale: 0.8 }),
  h('piggy bank', '存钱罐', '🐷', 'toy', makePiggyBank, -2.75, -8.88, { y: 0.8, ry: 0.3 }),
  h('night light', '小夜灯', '🌙', 'bedroom', makeNightLight, -2.15, -8.85, { y: 0.8 }),
  h('globe', '地球仪', '🌍', 'toy', makeGlobe, -1.7, -8.4, { collide: 0.22, shadow: 0.3 }),
  h('backpack', '背包', '🎒', 'home', makeBackpack, -3.2, -7.2, { ry: 0.4, scale: 0.85, collide: 0.22, shadow: 0.3 }),
  h('easel', '画架', '🎨', 'toy', makeEasel, -1.6, -2.4, { ry: -0.3, collide: 0.35, shadow: 0.4 }),

  // ============================================================ 厨房（22）
  h('fridge', '冰箱', '🧊', 'appliance', makeFridge, 0.0, -9.0, { collide: 0.55, shadow: 0.8 }),
  h('cabinet', '橱柜', '🧰', 'kitchen', makeCabinet, 1.35, -9.1, { collide: 0.75, shadow: 0.9 }),
  h('stove', '灶台', '♨️', 'kitchen', makeStove, 2.75, -9.1, { collide: 0.5, shadow: 0.7 }),
  h('sink', '洗碗池', '🚰', 'kitchen', makeSink, 3.95, -9.1, { collide: 0.45, shadow: 0.6 }),
  h('dishwasher', '洗碗机', '🍽️', 'appliance', makeDishwasher, 4.95, -9.08, { collide: 0.4, shadow: 0.55 }),
  h('microwave', '微波炉', '🍱', 'appliance', makeMicrowave, 1.85, -9.12, { y: 0.9 }),
  h('cutting board', '菜板', '🪵', 'kitchen', makeCuttingBoard, 0.95, -9.1, { y: 0.9 }),
  h('knife', '刀', '🔪', 'kitchen', makeKnife, 0.75, -9.02, { y: 0.9, ry: 0.2, scale: 0.8 }),
  h('chopsticks', '筷子', '🥢', 'kitchen', makeChopsticks, 1.35, -8.96, { y: 0.9, ry: 0.1, scale: 0.8 }),
  h('pot', '锅', '🍲', 'kitchen', makePot, 2.6, -9.1, { y: 0.9 }),
  h('pan', '平底锅', '🍳', 'kitchen', makePan, 3.0, -9.08, { y: 0.9, ry: 0.4 }),
  h('faucet', '水龙头', '💦', 'kitchen', makeFaucet, 3.95, -9.28, { y: 0.9 }),
  h('apron', '围裙', '🧑‍🍳', 'clothing', makeApron, 3.2, -9.36, { y: 1.35 }),
  h('kitchen island', '中岛台', '🪵', 'furniture', makeKitchenIsland, 2.5, -5.6, { collide: 0.85, shadow: 1.0 }),
  h('kettle', '水壶', '🫖', 'kitchen', makeKettle, 1.85, -5.75, { y: 0.9 }),
  h('rice cooker', '电饭煲', '🍚', 'appliance', makeRiceCooker, 2.2, -5.75, { y: 0.9 }),
  h('blender', '榨汁机', '🥤', 'appliance', makeBlender, 2.52, -5.75, { y: 0.9 }),
  h('oven', '烤箱', '🥧', 'appliance', makeOven, 3.04, -5.75, { y: 0.9 }),
  h('bowl', '碗', '🥣', 'kitchen', makeBowl, 1.8, -5.35, { y: 0.9, scale: 0.9 }),
  h('toaster', '烤面包机', '🥐', 'appliance', makeToaster, 2.5, -5.35, { y: 0.9 }),
  h('ladle', '汤勺', '🥘', 'kitchen', makeLadle, 2.95, -5.32, { y: 0.9, ry: 0.3 }),
  h('trash can', '垃圾桶', '🗑️', 'home', makeTrashCan, 5.5, -1.95, { collide: 0.28, shadow: 0.4 }),

  // ============================================================ 洗衣房（8）
  h('washing machine', '洗衣机', '🌀', 'appliance', makeWashingMachine, 7.3, -9.0, { collide: 0.45, shadow: 0.6 }),
  h('dryer', '烘干机', '🌀', 'appliance', makeDryer, 8.3, -9.0, { collide: 0.45, shadow: 0.6 }),
  h('detergent', '洗衣液', '🧴', 'home', makeDetergent, 7.4, -9.05, { y: 0.96, ry: 0.2 }),
  h('mop', '拖把', '🧹', 'home', makeMop, 6.5, -9.0, { ry: 0.15, scale: 0.8, shadow: 0.2 }),
  h('drying rack', '晾衣架', '🧺', 'home', makeDryingRack, 9.55, -7.6, { ry: -PI / 2, collide: 0.3, colliders: [[-0.32, 0, 0.34], [0.32, 0, 0.34]], shadow: 0.7 }),
  h('ironing board', '熨衣板', '🧼', 'home', makeIroningBoard, 9.53, -3.2, { ry: -PI / 2, collide: 0.45, colliders: [[-0.36, 0, 0.32], [0.36, 0, 0.32]], shadow: 0.6 }),
  h('iron', '熨斗', '🧼', 'home', makeIron, 9.53, -3.05, { y: 0.78, ry: -PI / 2 }),
  h('laundry basket', '洗衣篮', '🧺', 'home', makeLaundryBasket, 6.5, -2.0, { collide: 0.35, shadow: 0.45 }),

  // ============================================================ 储藏室（6：2 货架 + 3 新件 + 1 搬入）
  h('shelf', '货架', '📚', 'furniture', makeShelf, 11.3, -9.15, { collide: 0.5, shadow: 0.8 }),
  h('shelf', '货架', '📚', 'furniture', makeShelf, 13.2, -9.15, { collide: 0.5, shadow: 0.8 }),
  h('package', '快递盒', '📦', 'home', makePackage, 11.3, -8.2, { ry: -0.2, collide: 0.25, shadow: 0.35 }),
  h('basket', '篮子', '🧺', 'kitchen', makeBasket, 13.2, -8.2, { collide: 0.3, shadow: 0.4 }),
  h('suitcase', '行李箱', '🧳', 'home', makeSuitcase, 12.2, -6.8, { ry: -0.2, collide: 0.4, shadow: 0.55 }),
  h('vacuum cleaner', '吸尘器', '🧹', 'home', makeVacuumCleaner, 13.3, -2.6, { collide: 0.3, shadow: 0.45 }),

  // ============================================================ 客厅（17）
  h('tv stand', '电视柜', '🗄️', 'furniture', makeTvStand, -13.55, 3.0, { ry: PI / 2, collide: 0.5, shadow: 0.9 }),
  h('TV', '电视', '📺', 'appliance', makeTV, -13.52, 3.0, { y: 0.66, ry: PI / 2 }),
  h('vase', '花瓶', '🏺', 'home', makeVase, -13.52, 3.72, { y: 0.66, ry: 0.2 }),
  h('speaker', '音箱', '🔊', 'appliance', makeSpeaker, -13.5, 4.1, { collide: 0.28, shadow: 0.35 }),
  h('shelf', '书架', '📚', 'furniture', makeShelf, -12.6, 1.05, { collide: 0.5, shadow: 0.8 }),
  h('sofa', '沙发', '🛋️', 'furniture', makeSofa, -8.6, 3.0, { ry: -PI / 2, collide: 1.0, shadow: 1.5 }),
  h('cushion', '抱枕', '🪶', 'furniture', makeCushion, -8.55, 3.65, { y: 0.76, ry: -PI / 2, scale: 0.8 }),
  h('carpet', '地毯', '🟦', 'furniture', makeCarpet, -10.7, 3.0, { y: 0.015, scale: 1.15 }),
  h('coffee table', '茶几', '🟫', 'furniture', makeCoffeeTable, -10.7, 3.0, { ry: PI / 2, collide: 0.45, shadow: 0.7 }),
  h('remote', '遥控器', '🎛️', 'appliance', makeRemote, -10.75, 2.72, { y: 0.5, ry: 0.5 }),
  h('telephone', '电话', '☎️', 'appliance', makeTelephone, -10.65, 3.32, { y: 0.5, ry: 0.3 }),
  h('floor lamp', '落地灯', '🪔', 'furniture', makeFloorLamp, -6.4, 1.4, { collide: 0.3, shadow: 0.45 }),
  h('robot vacuum', '扫地机器人', '🤖', 'appliance', makeRobotVacuum, -6.2, 4.6, { collide: 0.3, shadow: 0.35 }),
  h('fish tank', '鱼缸', '🐠', 'home', makeFishTank, -12.2, 5.2, { ry: PI, collide: 0.45, shadow: 0.7 }),
  h('picture', '画', '🖼️', 'furniture', makePicture, -11.5, 0.86, { y: 1.5 }),
  h('photo frame', '相框', '📸', 'home', makePhotoFrame, -10.5, 0.86, { y: 1.5 }),
  h('window', '窗户', '🪟', 'home', makeWindow, -5.0, 5.55, { y: 1.5, ry: PI }),

  // ============================================================ 餐厅（16）
  h('table', '桌子', '🪵', 'home', makeTable, 1.4, 3.4, { scale: 0.55, collide: 0.5, shadow: 0.9 }),
  h('chair', '椅子', '🪑', 'home', makeChair, 1.4, 2.4, { ry: 0, scale: 0.72, collide: 0.26, shadow: 0.45 }),
  h('chair', '椅子', '🪑', 'home', makeChair, 1.4, 4.4, { ry: PI, scale: 0.72, collide: 0.26, shadow: 0.45 }),
  h('chair', '椅子', '🪑', 'home', makeChair, 2.7, 3.4, { ry: -PI / 2, scale: 0.72, collide: 0.26, shadow: 0.45 }),
  h('tablecloth', '桌布', '🧺', 'home', makeTablecloth, 1.4, 3.4, { y: 0.62 }),
  h('placemat', '餐垫', '🟫', 'kitchen', makePlacemat, 1.22, 3.25, { y: 0.635 }),
  h('plate', '盘子', '🍽️', 'kitchen', makePlate, 1.22, 3.25, { y: 0.65, scale: 0.8 }),
  h('bread', '面包', '🍞', 'food', makeBread, 1.02, 3.57, { y: 0.65, scale: 0.72 }),
  h('milk', '牛奶', '🥛', 'food', makeMilk, 1.7, 3.6, { y: 0.65, scale: 0.72 }),
  h('cup', '杯子', '☕', 'kitchen', makeCup, 1.8, 3.27, { y: 0.65, scale: 0.85 }),
  h('spoon', '勺子', '🥄', 'kitchen', makeSpoon, 1.04, 3.07, { y: 0.65, ry: 0.3, scale: 0.9 }),
  h('fork', '叉子', '🍴', 'kitchen', makeFork, 1.6, 3.01, { y: 0.65, ry: -0.3, scale: 0.9 }),
  h('fruit plate', '果盘', '🥝', 'kitchen', makeFruitPlate, 1.4, 3.07, { y: 0.65 }),
  h('candle', '蜡烛', '🕯️', 'home', makeCandle, 1.38, 3.77, { y: 0.65 }),
  h('sideboard', '餐边柜', '🗄️', 'furniture', makeSideboard, -2.6, 2.0, { ry: PI / 2, collide: 0.5, shadow: 0.7 }),
  h('high chair', '宝宝餐椅', '🍼', 'furniture', makeHighChair, -2.0, 4.8, { ry: 0.5, collide: 0.4, shadow: 0.5 }),

  // ============================================================ 卫生间（13）
  h('shower', '淋浴', '🚿', 'bathroom', makeShower, 7.25, 4.95, { collide: 0.5, shadow: 0.8 }),
  h('bathtub', '浴缸', '🛁', 'bathroom', makeBathtub, 5.8, 5.05, { collide: 0.85, shadow: 1.1 }),
  h('toilet', '马桶', '🚽', 'bathroom', makeToilet, 7.35, 1.9, { ry: -PI / 2, collide: 0.4, shadow: 0.55 }),
  h('washbasin', '洗手台', '🧽', 'bathroom', makeWashbasin, 3.9, 5.2, { collide: 0.4, shadow: 0.5 }),
  h('mirror', '镜子', '🪞', 'bedroom', makeMirror, 3.9, 5.52, { y: 0.35 }),
  h('toothbrush', '牙刷', '🪥', 'bathroom', makeToothbrush, 3.92, 5.3, { y: 0.86, ry: 0.2, scale: 0.9 }),
  h('toothpaste', '牙膏', '🦷', 'bathroom', makeToothpaste, 4.04, 5.13, { y: 0.86, ry: 0.3, scale: 0.9 }),
  h('soap', '肥皂', '🧼', 'bathroom', makeSoap, 3.76, 5.1, { y: 0.86, scale: 0.9 }),
  h('shampoo', '洗发水', '🧴', 'bathroom', makeShampoo, 6.55, 4.7, { y: 0.72, scale: 0.9 }),
  h('towel', '毛巾', '🧻', 'bathroom', makeTowel, 3.14, 4.4, { y: 1.3, ry: PI / 2 }),
  h('toilet paper', '卫生纸', '🧻', 'bathroom', makeToiletPaper, 7.82, 2.3, { y: 0.78, ry: -PI / 2 }),
  h('bath mat', '浴垫', '🟦', 'bathroom', makeBathMat, 6.2, 3.9, { y: 0.015, ry: 0.05, shadow: 0.15 }),
  h('shower curtain', '浴帘', '🛀', 'bathroom', makeShowerCurtain, 6.3, 5.45, { y: 1.45, scale: 0.55 }),

  // ============================================================ 书房（12）
  h('desk', '书桌', '🗒️', 'furniture', makeDesk, 13.5, 3.2, { ry: -PI / 2, scale: 1.1, collide: 0.55, shadow: 0.8 }),
  h('chair', '椅子', '🪑', 'home', makeChair, 12.45, 3.2, { ry: PI / 2, scale: 0.72, collide: 0.25, shadow: 0.45 }),
  h('computer', '电脑', '💻', 'appliance', makeComputer, 13.7, 3.45, { y: 0.87, ry: -PI / 2 }),
  h('printer', '打印机', '🖨️', 'appliance', makePrinter, 13.62, 2.78, { y: 0.87, ry: -PI / 2 }),
  h('notebook', '笔记本', '📒', 'toy', makeNotebook, 13.28, 3.84, { y: 0.87, ry: 0.5 }),
  h('pen', '钢笔', '🖊️', 'toy', makePen, 13.36, 3.7, { y: 0.87, ry: 0.5 }),
  h('pencil', '铅笔', '✏️', 'toy', makePencil, 13.32, 3.54, { y: 0.87, ry: -0.3 }),
  h('eraser', '橡皮', '🧽', 'toy', makeEraser, 13.24, 3.38, { y: 0.87, ry: 0.2 }),
  h('ruler', '尺子', '📏', 'toy', makeRuler, 13.26, 3.1, { y: 0.87, ry: PI / 2 }),
  h('scissors', '剪刀', '✂️', 'toy', makeScissors, 13.25, 2.92, { y: 0.87, ry: 0.3 }),
  h('glue', '胶水', '🧴', 'toy', makeGlue, 13.4, 2.6, { y: 0.87 }),
  h('stapler', '订书机', '📎', 'toy', makeStapler, 13.38, 3.28, { y: 0.87, ry: 0.2 }),

  // ============================================================ 阳台（10）
  h('telescope', '望远镜', '🔭', 'toy', makeTelescope, -13.4, 6.3, { collide: 0.3, shadow: 0.45 }),
  h('flower stand', '花架', '💐', 'home', makeFlowerStand, -13.4, 8.7, { ry: PI / 2, collide: 0.35, shadow: 0.45 }),
  h('rocking chair', '摇椅', '🎠', 'furniture', makeRockingChair, -11.6, 8.9, { ry: 0.6, collide: 0.45, shadow: 0.6 }),
  h('cat bed', '猫窝', '🐱', 'home', makeCatBed, -10.2, 9.0, { collide: 0.3, shadow: 0.35 }),
  h('hammock', '吊床', '🛏️', 'toy', makeHammock, -7.8, 8.9, { collide: 0.45, colliders: [[-0.55, 0, 0.38], [0.55, 0, 0.38]], shadow: 0.7 }),
  h('wind chime', '风铃', '🎐', 'home', makeWindChime, -7.8, 8.4, { y: 1.55 }),
  h('table', '桌子', '🪵', 'home', makeTable, -12.2, 6.2, { scale: 0.45, collide: 0.4, shadow: 0.6 }),
  h('basket', '篮子', '🧺', 'kitchen', makeBasket, -7.4, 6.4, { collide: 0.3, shadow: 0.4 }),
  h('plant', '盆栽', '🌿', 'furniture', makePlant, -5.9, 9.0, { collide: 0.35, shadow: 0.5 }),
  h('birdcage', '鸟笼', '🐤', 'home', makeBirdcage, -5.9, 6.2, { collide: 0.3, shadow: 0.4 }),

  // ============================================================ 玄关（10）
  h('doormat', '门垫', '🟫', 'home', makeDoormat, -1.6, 8.8, { y: 0.012 }),
  h('shoe cabinet', '鞋柜', '👞', 'home', makeShoeCabinet, 0.9, 9.2, { ry: PI, collide: 0.45, shadow: 0.6 }),
  h('key', '钥匙', '🔑', 'home', makeKey, 0.8, 9.08, { y: 0.64, ry: 0.4, scale: 0.9 }),
  h('mask', '口罩', '😷', 'home', makeMask, 1.1, 9.16, { y: 0.62, ry: -0.2 }),
  h('coat rack', '衣帽架', '🧥', 'home', makeCoatRack, -3.9, 9.0, { collide: 0.28, shadow: 0.4 }),
  h('door', '门', '🚪', 'home', makeDoor, -0.65, 9.05, { ry: PI }),
  h('shoe bench', '换鞋凳', '🥾', 'furniture', makeShoeBench, -4.0, 6.3, { collide: 0.4, shadow: 0.55 }),
  h('raincoat', '雨衣', '🌧️', 'clothing', makeRaincoat, -4.0, 6.1, { y: 1.4 }),
  h('handbag', '手提包', '👜', 'clothing', makeHandbag, -4.2, 6.35, { y: 0.48, ry: 0.3 }),
  h('package', '快递盒', '📦', 'home', makePackage, 0.05, 9.1, { ry: -0.2, collide: 0.25, shadow: 0.35 }),

  // ============================================================ 衣帽间（14）
  h('clothes', '衣服', '👕', 'clothing', makeClothes, 2.8, 8.6, { ry: 0.1, shadow: 0.25 }),
  h('gloves', '手套', '🧤', 'clothing', makeGloves, 3.5, 8.8, { ry: 0.3 }),
  h('socks', '袜子', '🧦', 'clothing', makeSocks, 4.1, 8.4, { ry: 0.2 }),
  h('dress', '连衣裙', '👘', 'clothing', makeDress, 2.9, 5.82, { y: 1.3 }),
  h('shirt', '衬衫', '👔', 'clothing', makeShirt, 3.6, 5.82, { y: 1.35 }),
  h('coat', '外套', '🥼', 'clothing', makeCoat, 4.3, 5.82, { y: 1.3 }),
  h('pants', '裤子', '👖', 'clothing', makePants, 5.6, 5.82, { y: 1.35 }),
  h('scarf', '围巾', '🧣', 'clothing', makeScarf, 6.2, 5.82, { y: 1.4 }),
  h('bathrobe', '浴袍', '🧖', 'clothing', makeBathrobe, 6.8, 5.82, { y: 1.35 }),
  h('comb', '梳子', '💇', 'bathroom', makeComb, 7.75, 7.0, { ry: -PI / 2 }),
  h('hair dryer', '吹风机', '💨', 'appliance', makeHairDryer, 7.75, 6.6, { ry: -PI / 2 }),
  h('scale', '体重秤', '⚖️', 'bathroom', makeScale, 5.2, 9.0, { collide: 0.2, shadow: 0.2 }),
  h('suitcase', '行李箱', '🧳', 'home', makeSuitcase, 7.2, 8.9, { ry: -0.2, collide: 0.4, shadow: 0.55 }),
  h('jewelry box', '首饰盒', '💍', 'clothing', makeJewelryBox, 7.2, 8.9, { y: 0.87, ry: -0.2 }),

  // ============================================================ 游戏室（8：2 件从儿童房搬入 + 6 件新件）
  h('carpet', '地毯', '🟦', 'furniture', makeCarpet, 11.0, 7.6, { y: 0.015, scale: 1.15 }),
  h('cushion', '抱枕', '🪶', 'furniture', makeCushion, 10.4, 7.4, { y: 0.03, ry: 0.4 }),
  h('toy box', '玩具箱', '🎁', 'toy', makeToyBox, 9.3, 8.9, { ry: 0.1, collide: 0.45, shadow: 0.6 }),
  h('rocking horse', '摇摇马', '🐴', 'toy', makeRockingHorse, 11.2, 8.7, { ry: 0.4, collide: 0.45, shadow: 0.55 }),
  h('ball', '皮球', '⚽', 'toy', makeBall, 12.8, 8.6, { collide: 0.42, shadow: 0.5 }),
  h('blocks', '积木', '🧱', 'toy', makeBlocks, 12.9, 6.8, { scale: 0.55, collide: 0.3, shadow: 0.4, ry: 0.2 }),
  h('doll', '娃娃', '🪆', 'toy', makeDoll, 9.4, 7.3, { collide: 0.2, shadow: 0.3, ry: -0.2 }),
  h('teddy bear', '泰迪熊', '🧸', 'toy', makeTeddy, 9.4, 6.2, { collide: 0.25, shadow: 0.35, ry: 0.3, scale: 0.9 }),
];

export const HOME_LAYOUT = {
  id: 'home',
  name: '温馨小屋',
  bounds: { minX: -14, maxX: 14, minZ: -9.5, maxZ: 9.5 },
  wallHeight: 2.5,
  wallThick: 0.18,
  rooms: ROOMS,
  walls: WALLS,
  doors: DOORS,
  lights: LIGHTS,
  // 入户门（室内侧）：南墙 z=9.5，x -2.4..-0.8
  door: { x: -1.6, z: 9.5, w: 1.6, h: 2.1 },
  spawn: { x: -1.6, z: 8.0, heading: PI }, // 进屋站位：玄关内、门内 1.15m（在出口传送门半径 1.0 外，走近门才出现「出门」按钮）
  camera: {
    radius: 13.0, radiusPortrait: 15.0,
    pitchBase: 0.68, pitchMin: 0.45, pitchMax: 1.1,
    zoomMin: 0.45, zoomMax: 1.4, minDist: 3.0,
    clampRect: true,
  },
  items: ITEMS,
  map: {
    type: 'interior',
    half: 18.4,       // 静态底图覆盖 ±18.4 米
    viewRadius: 10.5, // 局部雷达半径
    mapRadius: 17.4,  // 全图展开时标记可贴边范围
    rooms: ROOMS.map((r) => ({ id: r.id, minX: r.minX, maxX: r.maxX, minZ: r.minZ, maxZ: r.maxZ, color: r.mapColor, name: r.name, tile: !!r.tile })),
    walls: WALLS.map((w) => ({ x1: w[0], z1: w[1], x2: w[2], z2: w[3] })),
    door: { x: -1.6, z: 9.5 },
  },
};
