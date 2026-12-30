// 温馨小屋（室内场景）布局数据：11 个房间、墙体与门洞、家具物品、出生点、相机与地图参数
// 户型 19.6m × 13.2m（约 258.7㎡）：北排 主卧/儿童房/厨房/洗衣房，中排 客厅/餐厅/卫生间/书房，南排 阳台/玄关/衣帽间
import {
  makeTable, makeChair, makeClock, makeBook, makeTeddy, makeBackpack,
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

// 房间（minX/maxX/minZ/maxZ 为左上角范围）：tile=瓷砖地面，open=要求保留的无碰撞空地边长（米）
const ROOMS = [
  { id: 'bedroom', name: '主卧', minX: -9.8, maxX: -5.0, minZ: -6.6, maxZ: -1.6, color: 0xf0d6ae, mapColor: '#f6e2c0', open: 1.8 },
  { id: 'kids', name: '儿童房', minX: -5.0, maxX: 1.0, minZ: -6.6, maxZ: -1.6, color: 0xf3e3c4, mapColor: '#f8eccf', open: 2.0 },
  { id: 'kitchen', name: '厨房', minX: 1.0, maxX: 7.0, minZ: -6.6, maxZ: -1.6, color: 0xdfe9ee, mapColor: '#dbe8ee', tile: true, open: 2.0 },
  { id: 'laundry', name: '洗衣房', minX: 7.0, maxX: 9.8, minZ: -6.6, maxZ: -1.6, color: 0xd8e8e2, mapColor: '#d5ebe2', tile: true, open: 1.0 },
  { id: 'living', name: '客厅', minX: -9.8, maxX: -1.4, minZ: -1.6, maxZ: 3.2, color: 0xe8c79a, mapColor: '#f0d6a8', open: 2.0 },
  { id: 'dining', name: '餐厅', minX: -1.4, maxX: 3.4, minZ: -1.6, maxZ: 3.2, color: 0xe8c79a, mapColor: '#f0d6a8', open: 1.6 },
  { id: 'bathroom', name: '卫生间', minX: 3.4, maxX: 9.8, minZ: -1.6, maxZ: 1.0, color: 0xcfe6f2, mapColor: '#cfe8f4', tile: true, open: 1.0 },
  { id: 'study', name: '书房', minX: 3.4, maxX: 9.8, minZ: 1.0, maxZ: 3.2, color: 0xe8c79a, mapColor: '#f0d6a8', open: 1.2 },
  { id: 'balcony', name: '阳台', minX: -9.8, maxX: -1.4, minZ: 3.2, maxZ: 6.6, color: 0xe3e9d8, mapColor: '#e6eedc', tile: true, open: 1.8 },
  { id: 'entry', name: '玄关', minX: -1.4, maxX: 3.4, minZ: 3.2, maxZ: 6.6, color: 0xefe2cf, mapColor: '#f3e8d6', tile: true, open: 1.6 },
  { id: 'closet', name: '衣帽间', minX: 3.4, maxX: 9.8, minZ: 3.2, maxZ: 6.6, color: 0xeedfd8, mapColor: '#f3e6de', open: 1.6 },
];

// 墙体线段 [x1, z1, x2, z2, 高度]（轴对齐；门洞处断开，共 30 段）
const WALLS = [
  // 外墙
  [-9.8, -6.6, 9.8, -6.6, 2.4],
  [-9.8, -6.6, -9.8, 6.6, 2.4],
  [9.8, -6.6, 9.8, 6.6, 2.4],
  [-9.8, 6.6, 0.55, 6.6, 2.4],   // 入户门洞 x 0.55~2.05
  [2.05, 6.6, 9.8, 6.6, 2.4],
  // 北排房间 / 中排（z = -1.6）
  [-9.8, -1.6, -7.0, -1.6, 2.15],
  [-5.4, -1.6, -1.0, -1.6, 2.15],
  [0.4, -1.6, 1.2, -1.6, 2.15],
  [3.0, -1.6, 9.8, -1.6, 2.15],
  // 卫生间 / 书房（z = 1.0）
  [3.4, 1.0, 4.2, 1.0, 2.15],
  [5.6, 1.0, 9.8, 1.0, 2.15],
  // 中排 / 南排（z = 3.2）
  [-9.8, 3.2, -6.4, 3.2, 2.15],
  [-4.6, 3.2, 0.6, 3.2, 2.15],
  [2.2, 3.2, 6.2, 3.2, 2.15],
  [7.6, 3.2, 9.8, 3.2, 2.15],
  // 主卧 / 儿童房（x = -5.0）
  [-5.0, -6.6, -5.0, -4.4, 2.15],
  [-5.0, -3.0, -5.0, -1.6, 2.15],
  // 儿童房 / 厨房（x = 1.0）
  [1.0, -6.6, 1.0, -4.6, 2.15],
  [1.0, -3.0, 1.0, -1.6, 2.15],
  // 厨房 / 洗衣房（x = 7.0）
  [7.0, -6.6, 7.0, -4.8, 2.15],
  [7.0, -3.4, 7.0, -1.6, 2.15],
  // 客厅 / 餐厅（x = -1.4）
  [-1.4, -1.6, -1.4, 0.2, 2.15],
  [-1.4, 2.0, -1.4, 3.2, 2.15],
  // 餐厅 / 卫生间 + 书房（x = 3.4）
  [3.4, -1.6, 3.4, -0.8, 2.15],
  [3.4, 0.6, 3.4, 1.2, 2.15],
  [3.4, 2.6, 3.4, 3.2, 2.15],
  // 玄关 / 衣帽间（x = 3.4）
  [3.4, 3.2, 3.4, 4.2, 2.15],
  [3.4, 5.6, 3.4, 6.6, 2.15],
  // 阳台 / 玄关（x = -1.4）
  [-1.4, 3.2, -1.4, 4.2, 2.15],
  [-1.4, 5.6, -1.4, 6.6, 2.15],
];

// 门洞（x,z 为门洞中心；dir 'h' = 开在水平墙上，宽沿 x；'v' = 开在竖直墙上，宽沿 z）
const DOORS = [
  { x: 1.3, z: 6.6, w: 1.5, dir: 'h', exterior: true },   // 入户门
  { x: 1.4, z: 3.2, w: 1.6, dir: 'h' },                    // 玄关 ↔ 餐厅
  { x: -1.4, z: 4.9, w: 1.4, dir: 'v' },                   // 玄关 ↔ 阳台
  { x: 3.4, z: 4.9, w: 1.4, dir: 'v' },                    // 玄关 ↔ 衣帽间
  { x: -1.4, z: 1.1, w: 1.8, dir: 'v' },                   // 餐厅 ↔ 客厅
  { x: -0.3, z: -1.6, w: 1.4, dir: 'h' },                  // 餐厅 ↔ 儿童房
  { x: 2.1, z: -1.6, w: 1.8, dir: 'h' },                   // 餐厅 ↔ 厨房
  { x: 3.4, z: -0.1, w: 1.4, dir: 'v' },                   // 餐厅 ↔ 卫生间
  { x: 3.4, z: 1.9, w: 1.4, dir: 'v' },                    // 餐厅 ↔ 书房
  { x: -6.2, z: -1.6, w: 1.6, dir: 'h' },                  // 客厅 ↔ 主卧
  { x: -5.0, z: -3.7, w: 1.4, dir: 'v' },                  // 主卧 ↔ 儿童房
  { x: 1.0, z: -3.8, w: 1.6, dir: 'v' },                   // 儿童房 ↔ 厨房
  { x: 7.0, z: -4.1, w: 1.4, dir: 'v' },                   // 厨房 ↔ 洗衣房
  { x: 4.9, z: 1.0, w: 1.4, dir: 'h' },                    // 卫生间 ↔ 书房
  { x: 6.9, z: 3.2, w: 1.4, dir: 'h' },                    // 书房 ↔ 衣帽间
  { x: -5.5, z: 3.2, w: 1.8, dir: 'h' },                   // 客厅 ↔ 阳台
];

// 室内灯光（4 盏暖色点光源）
const LIGHTS = [
  { x: -5.4, y: 2.3, z: 0.8, color: 0xffe2b0, intensity: 0.85, dist: 20 },
  { x: 3.6, y: 2.3, z: -3.6, color: 0xfff0c8, intensity: 0.85, dist: 20 },
  { x: -4.4, y: 2.3, z: -4.0, color: 0xffe8c0, intensity: 0.75, dist: 18 },
  { x: 6.4, y: 2.3, z: 2.4, color: 0xfff0c8, intensity: 0.75, dist: 18 },
];

// 室内物品：11 个房间共 150 件（79 个新词 + 原有 56 个室内词全部保留）
const ITEMS = [
  // ============================================================ 主卧（14）
  h('bed', '床', '🛏️', 'bedroom', makeBed, -8.45, -4.85, { collide: 1.1, shadow: 1.4 }),
  h('pillow', '枕头', '🛌', 'bedroom', makePillow, -8.45, -5.35, { y: 0.62 }),
  h('blanket', '被子', '💤', 'bedroom', makeBlanket, -8.45, -4.15, { y: 0.63 }),
  h('nightstand', '床头柜', '🗃️', 'bedroom', makeNightstand, -9.42, -3.05, { collide: 0.38, shadow: 0.5 }),
  h('alarm clock', '闹钟', '⏰', 'bedroom', makeAlarmClock, -9.42, -3.05, { y: 0.62 }),
  h('dressing table', '梳妆台', '🪞', 'bedroom', makeDressingTable, -7.7, -6.2, { collide: 0.5, shadow: 0.8 }),
  h('stool', '凳子', '💺', 'furniture', makeStool, -7.7, -5.15, { collide: 0.25, shadow: 0.35 }),
  h('pajamas', '睡衣', '🩱', 'clothing', makePajamas, -7.2, -6.2, { y: 0.82, ry: 0.2 }),
  h('mirror', '镜子', '🪞', 'bedroom', makeMirror, -6.55, -6.15, { collide: 0.28, shadow: 0.4 }),
  h('wardrobe', '衣柜', '👗', 'bedroom', makeWardrobe, -5.55, -5.5, { ry: -PI / 2, scale: 0.9, collide: 0.6, shadow: 0.9 }),
  h('window', '窗户', '🪟', 'home', makeWindow, -8.45, -6.47, { y: 1.55 }),
  h('curtain', '窗帘', '🪟', 'home', makeCurtain, -8.45, -6.42, { y: 1.55 }),
  h('hanger', '衣架', '🧷', 'clothing', makeHanger, -5.6, -6.46, { y: 1.85 }),
  h('slippers', '拖鞋', '🩴', 'home', makeSlippers, -7.4, -2.1, { ry: 0.3 }),

  // ============================================================ 儿童房（13）
  h('bunk bed', '上下铺', '🛏️', 'bedroom', makeBunkBed, -3.9, -5.4, { collide: 1.0, shadow: 1.3 }),
  h('teddy bear', '泰迪熊', '🧸', 'toy', makeTeddy, -3.4, -4.75, { y: 0.52, ry: 0.4, scale: 0.8 }),
  h('desk', '书桌', '🗒️', 'furniture', makeDesk, -1.0, -6.2, { collide: 0.55, shadow: 0.8 }),
  h('chair', '椅子', '🪑', 'home', makeChair, -1.0, -5.3, { ry: PI, scale: 0.72, collide: 0.25, shadow: 0.45 }),
  h('table lamp', '台灯', '💡', 'furniture', makeTableLamp, -1.42, -6.28, { y: 0.8 }),
  h('book', '书', '📚', 'toy', makeBook, -0.75, -6.22, { y: 0.8, ry: 0.3, scale: 0.8 }),
  h('piggy bank', '存钱罐', '🐷', 'toy', makePiggyBank, -1.15, -6.08, { y: 0.8, ry: 0.3 }),
  h('night light', '小夜灯', '🌙', 'bedroom', makeNightLight, -0.55, -6.05, { y: 0.8 }),
  h('globe', '地球仪', '🌍', 'toy', makeGlobe, -0.1, -5.55, { collide: 0.22, shadow: 0.3 }),
  h('backpack', '背包', '🎒', 'home', makeBackpack, -1.7, -4.9, { ry: 0.4, scale: 0.85, collide: 0.22, shadow: 0.3 }),
  h('toy box', '玩具箱', '🎁', 'toy', makeToyBox, -4.4, -2.2, { ry: 0.1, collide: 0.45, shadow: 0.6 }),
  h('rocking horse', '摇摇马', '🐴', 'toy', makeRockingHorse, -3.0, -3.7, { ry: 0.4, collide: 0.45, shadow: 0.55 }),
  h('easel', '画架', '🎨', 'toy', makeEasel, 0.45, -2.35, { ry: -0.3, collide: 0.35, shadow: 0.4 }),

  // ============================================================ 厨房（22）
  h('fridge', '冰箱', '🧊', 'appliance', makeFridge, 1.58, -6.1, { collide: 0.55, shadow: 0.8 }),
  h('cabinet', '橱柜', '🧰', 'kitchen', makeCabinet, 2.95, -6.2, { collide: 0.75, shadow: 0.9 }),
  h('stove', '灶台', '♨️', 'kitchen', makeStove, 4.3, -6.2, { collide: 0.5, shadow: 0.7 }),
  h('sink', '洗碗池', '🚰', 'kitchen', makeSink, 5.5, -6.2, { collide: 0.45, shadow: 0.6 }),
  h('dishwasher', '洗碗机', '🍽️', 'appliance', makeDishwasher, 6.35, -6.18, { collide: 0.4, shadow: 0.55 }),
  h('microwave', '微波炉', '🍱', 'appliance', makeMicrowave, 3.45, -6.22, { y: 0.9 }),
  h('cutting board', '菜板', '🪵', 'kitchen', makeCuttingBoard, 2.55, -6.2, { y: 0.9 }),
  h('knife', '刀', '🔪', 'kitchen', makeKnife, 2.35, -6.12, { y: 0.9, ry: 0.2, scale: 0.8 }),
  h('chopsticks', '筷子', '🥢', 'kitchen', makeChopsticks, 2.95, -6.06, { y: 0.9, ry: 0.1, scale: 0.8 }),
  h('pot', '锅', '🍲', 'kitchen', makePot, 4.15, -6.2, { y: 0.9 }),
  h('pan', '平底锅', '🍳', 'kitchen', makePan, 4.55, -6.18, { y: 0.9, ry: 0.4 }),
  h('faucet', '水龙头', '💦', 'kitchen', makeFaucet, 5.5, -6.38, { y: 0.9 }),
  h('apron', '围裙', '🧑‍🍳', 'clothing', makeApron, 4.75, -6.46, { y: 1.35 }),
  h('kitchen island', '中岛台', '🪵', 'furniture', makeKitchenIsland, 3.6, -3.4, { collide: 0.85, shadow: 1.0 }),
  h('kettle', '水壶', '🫖', 'kitchen', makeKettle, 2.95, -3.55, { y: 0.9 }),
  h('rice cooker', '电饭煲', '🍚', 'appliance', makeRiceCooker, 3.3, -3.55, { y: 0.9 }),
  h('blender', '榨汁机', '🥤', 'appliance', makeBlender, 3.62, -3.55, { y: 0.9 }),
  h('oven', '烤箱', '🥧', 'appliance', makeOven, 4.14, -3.55, { y: 0.9 }),
  h('bowl', '碗', '🥣', 'kitchen', makeBowl, 2.9, -3.15, { y: 0.9, scale: 0.9 }),
  h('toaster', '烤面包机', '🥐', 'appliance', makeToaster, 3.6, -3.15, { y: 0.9 }),
  h('ladle', '汤勺', '🥘', 'kitchen', makeLadle, 4.05, -3.12, { y: 0.9, ry: 0.3 }),
  h('trash can', '垃圾桶', '🗑️', 'home', makeTrashCan, 6.55, -1.95, { collide: 0.28, shadow: 0.4 }),

  // ============================================================ 洗衣房（9）
  h('washing machine', '洗衣机', '🌀', 'appliance', makeWashingMachine, 7.85, -6.15, { collide: 0.45, shadow: 0.6 }),
  h('dryer', '烘干机', '🌀', 'appliance', makeDryer, 8.65, -6.15, { collide: 0.45, shadow: 0.6 }),
  h('detergent', '洗衣液', '🧴', 'home', makeDetergent, 7.95, -6.2, { y: 0.96, ry: 0.2 }),
  h('mop', '拖把', '🧹', 'home', makeMop, 7.28, -6.2, { ry: 0.15, scale: 0.8, shadow: 0.2 }),
  h('drying rack', '晾衣架', '🧺', 'home', makeDryingRack, 9.4, -4.8, { ry: -PI / 2, collide: 0.3, colliders: [[-0.32, 0, 0.34], [0.32, 0, 0.34]], shadow: 0.7 }),
  h('ironing board', '熨衣板', '🧼', 'home', makeIroningBoard, 9.38, -2.6, { ry: -PI / 2, collide: 0.45, colliders: [[-0.36, 0, 0.32], [0.36, 0, 0.32]], shadow: 0.6 }),
  h('iron', '熨斗', '🧼', 'home', makeIron, 9.38, -2.45, { y: 0.78, ry: -PI / 2 }),
  h('laundry basket', '洗衣篮', '🧺', 'home', makeLaundryBasket, 7.55, -2.05, { collide: 0.35, shadow: 0.45 }),
  h('vacuum cleaner', '吸尘器', '🧹', 'home', makeVacuumCleaner, 7.55, -3.0, { collide: 0.3, shadow: 0.45 }),

  // ============================================================ 客厅（17）
  h('tv stand', '电视柜', '🗄️', 'furniture', makeTvStand, -9.45, 0.6, { ry: PI / 2, collide: 0.5, shadow: 0.9 }),
  h('TV', '电视', '📺', 'appliance', makeTV, -9.42, 0.6, { y: 0.66, ry: PI / 2 }),
  h('vase', '花瓶', '🏺', 'home', makeVase, -9.42, 1.32, { y: 0.66, ry: 0.2 }),
  h('speaker', '音箱', '🔊', 'appliance', makeSpeaker, -9.4, 1.72, { collide: 0.28, shadow: 0.35 }),
  h('shelf', '书架', '📚', 'furniture', makeShelf, -8.6, -1.25, { collide: 0.5, shadow: 0.8 }),
  h('sofa', '沙发', '🛋️', 'furniture', makeSofa, -5.25, 0.6, { ry: -PI / 2, collide: 1.0, shadow: 1.5 }),
  h('cushion', '抱枕', '🪶', 'furniture', makeCushion, -5.2, 1.25, { y: 0.76, ry: -PI / 2, scale: 0.8 }),
  h('carpet', '地毯', '🟦', 'furniture', makeCarpet, -7.3, 0.6, { y: 0.015, scale: 1.15 }),
  h('coffee table', '茶几', '🟫', 'furniture', makeCoffeeTable, -7.3, 0.6, { ry: PI / 2, collide: 0.45, shadow: 0.7 }),
  h('remote', '遥控器', '🎛️', 'appliance', makeRemote, -7.35, 0.32, { y: 0.5, ry: 0.5 }),
  h('telephone', '电话', '☎️', 'appliance', makeTelephone, -7.25, 0.92, { y: 0.5, ry: 0.3 }),
  h('floor lamp', '落地灯', '🪔', 'furniture', makeFloorLamp, -4.85, -0.95, { collide: 0.3, shadow: 0.45 }),
  h('robot vacuum', '扫地机器人', '🤖', 'appliance', makeRobotVacuum, -2.3, -0.6, { collide: 0.3, shadow: 0.35 }),
  h('fish tank', '鱼缸', '🐠', 'home', makeFishTank, -8.9, 2.7, { ry: PI, collide: 0.45, shadow: 0.7 }),
  h('picture', '画', '🖼️', 'furniture', makePicture, -2.6, -1.46, { y: 1.5 }),
  h('photo frame', '相框', '📸', 'home', makePhotoFrame, -3.5, -1.46, { y: 1.5 }),
  h('window', '窗户', '🪟', 'home', makeWindow, -7.7, 3.05, { y: 1.5, ry: PI }),

  // ============================================================ 餐厅（16）
  h('table', '桌子', '🪵', 'home', makeTable, 1.0, 0.75, { scale: 0.55, collide: 0.5, shadow: 0.9 }),
  h('chair', '椅子', '🪑', 'home', makeChair, 1.0, -0.25, { ry: 0, scale: 0.72, collide: 0.26, shadow: 0.45 }),
  h('chair', '椅子', '🪑', 'home', makeChair, 1.0, 1.75, { ry: PI, scale: 0.72, collide: 0.26, shadow: 0.45 }),
  h('chair', '椅子', '🪑', 'home', makeChair, 2.3, 0.75, { ry: -PI / 2, scale: 0.72, collide: 0.26, shadow: 0.45 }),
  h('tablecloth', '桌布', '🧺', 'home', makeTablecloth, 1.0, 0.75, { y: 0.62 }),
  h('placemat', '餐垫', '🟫', 'kitchen', makePlacemat, 0.82, 0.6, { y: 0.635 }),
  h('plate', '盘子', '🍽️', 'kitchen', makePlate, 0.82, 0.6, { y: 0.65, scale: 0.8 }),
  h('bread', '面包', '🍞', 'food', makeBread, 0.62, 0.92, { y: 0.65, scale: 0.72 }),
  h('milk', '牛奶', '🥛', 'food', makeMilk, 1.3, 0.95, { y: 0.65, scale: 0.72 }),
  h('cup', '杯子', '☕', 'kitchen', makeCup, 1.4, 0.62, { y: 0.65, scale: 0.85 }),
  h('spoon', '勺子', '🥄', 'kitchen', makeSpoon, 0.64, 0.42, { y: 0.65, ry: 0.3, scale: 0.9 }),
  h('fork', '叉子', '🍴', 'kitchen', makeFork, 1.2, 0.36, { y: 0.65, ry: -0.3, scale: 0.9 }),
  h('fruit plate', '果盘', '🥝', 'kitchen', makeFruitPlate, 1.0, 0.42, { y: 0.65 }),
  h('candle', '蜡烛', '🕯️', 'home', makeCandle, 0.98, 1.12, { y: 0.65 }),
  h('sideboard', '餐边柜', '🗄️', 'furniture', makeSideboard, -1.03, 2.55, { ry: PI / 2, collide: 0.5, shadow: 0.7 }),
  h('high chair', '宝宝餐椅', '🍼', 'furniture', makeHighChair, 0.15, 2.45, { ry: 0.5, collide: 0.4, shadow: 0.5 }),

  // ============================================================ 卫生间（13）
  h('shower', '淋浴', '🚿', 'bathroom', makeShower, 6.55, -1.0, { collide: 0.5, shadow: 0.8 }),
  h('bathtub', '浴缸', '🛁', 'bathroom', makeBathtub, 8.3, -0.92, { collide: 0.85, shadow: 1.1 }),
  h('toilet', '马桶', '🚽', 'bathroom', makeToilet, 5.15, -1.12, { collide: 0.4, shadow: 0.55 }),
  h('washbasin', '洗手台', '🧽', 'bathroom', makeWashbasin, 4.0, -1.18, { collide: 0.4, shadow: 0.5 }),
  h('mirror', '镜子', '🪞', 'bedroom', makeMirror, 4.0, -1.42, { y: 0.35 }),
  h('toothbrush', '牙刷', '🪥', 'bathroom', makeToothbrush, 4.02, -1.08, { y: 0.86, ry: 0.2, scale: 0.9 }),
  h('toothpaste', '牙膏', '🦷', 'bathroom', makeToothpaste, 4.14, -1.25, { y: 0.86, ry: 0.3, scale: 0.9 }),
  h('soap', '肥皂', '🧼', 'bathroom', makeSoap, 3.86, -1.28, { y: 0.86, scale: 0.9 }),
  h('shampoo', '洗发水', '🧴', 'bathroom', makeShampoo, 9.0, -0.62, { y: 0.72, scale: 0.9 }),
  h('towel', '毛巾', '🧻', 'bathroom', makeTowel, 8.1, -1.46, { y: 1.3 }),
  h('toilet paper', '卫生纸', '🧻', 'bathroom', makeToiletPaper, 5.55, -1.45, { y: 0.78 }),
  h('bath mat', '浴垫', '🟦', 'bathroom', makeBathMat, 7.35, -0.2, { y: 0.015, ry: 0.05, shadow: 0.15 }),
  h('shower curtain', '浴帘', '🛀', 'bathroom', makeShowerCurtain, 6.02, -0.5, { y: 1.45, scale: 0.6 }),

  // ============================================================ 书房（12）
  h('desk', '书桌', '🗒️', 'furniture', makeDesk, 9.3, 2.1, { ry: -PI / 2, scale: 1.1, collide: 0.55, shadow: 0.8 }),
  h('chair', '椅子', '🪑', 'home', makeChair, 8.25, 2.1, { ry: PI / 2, scale: 0.72, collide: 0.25, shadow: 0.45 }),
  h('computer', '电脑', '💻', 'appliance', makeComputer, 9.5, 2.35, { y: 0.87, ry: -PI / 2 }),
  h('printer', '打印机', '🖨️', 'appliance', makePrinter, 9.42, 1.68, { y: 0.87, ry: -PI / 2 }),
  h('notebook', '笔记本', '📒', 'toy', makeNotebook, 9.08, 2.74, { y: 0.87, ry: 0.5 }),
  h('pen', '钢笔', '🖊️', 'toy', makePen, 9.16, 2.6, { y: 0.87, ry: 0.5 }),
  h('pencil', '铅笔', '✏️', 'toy', makePencil, 9.12, 2.44, { y: 0.87, ry: -0.3 }),
  h('eraser', '橡皮', '🧽', 'toy', makeEraser, 9.04, 2.28, { y: 0.87, ry: 0.2 }),
  h('ruler', '尺子', '📏', 'toy', makeRuler, 9.06, 2.0, { y: 0.87, ry: PI / 2 }),
  h('scissors', '剪刀', '✂️', 'toy', makeScissors, 9.05, 1.82, { y: 0.87, ry: 0.3 }),
  h('glue', '胶水', '🧴', 'toy', makeGlue, 9.2, 1.5, { y: 0.87 }),
  h('stapler', '订书机', '📎', 'toy', makeStapler, 9.18, 2.18, { y: 0.87, ry: 0.2 }),

  // ============================================================ 玄关（10）
  h('doormat', '门垫', '🟫', 'home', makeDoormat, 1.3, 6.05, { y: 0.012 }),
  h('shoe cabinet', '鞋柜', '👞', 'home', makeShoeCabinet, 2.55, 6.32, { ry: PI, collide: 0.45, shadow: 0.6 }),
  h('key', '钥匙', '🔑', 'home', makeKey, 2.45, 6.2, { y: 0.64, ry: 0.4, scale: 0.9 }),
  h('mask', '口罩', '😷', 'home', makeMask, 2.75, 6.28, { y: 0.62, ry: -0.2 }),
  h('coat rack', '衣帽架', '🧥', 'home', makeCoatRack, -0.85, 6.05, { collide: 0.28, shadow: 0.4 }),
  h('door', '门', '🚪', 'home', makeDoor, 0.0, 6.45, { ry: PI }),
  h('shoe bench', '换鞋凳', '🥾', 'furniture', makeShoeBench, -0.35, 3.52, { collide: 0.4, shadow: 0.55 }),
  h('raincoat', '雨衣', '🌧️', 'clothing', makeRaincoat, -0.35, 3.31, { y: 1.4 }),
  h('handbag', '手提包', '👜', 'clothing', makeHandbag, -0.55, 3.55, { y: 0.48, ry: 0.3 }),
  h('package', '快递盒', '📦', 'home', makePackage, 2.5, 5.85, { ry: -0.2, collide: 0.25, shadow: 0.35 }),

  // ============================================================ 阳台（10）
  h('telescope', '望远镜', '🔭', 'toy', makeTelescope, -9.15, 3.95, { collide: 0.3, shadow: 0.45 }),
  h('flower stand', '花架', '💐', 'home', makeFlowerStand, -9.05, 5.6, { ry: PI / 2, collide: 0.35, shadow: 0.45 }),
  h('rocking chair', '摇椅', '🎠', 'furniture', makeRockingChair, -7.3, 5.5, { ry: 0.6, collide: 0.45, shadow: 0.6 }),
  h('cat bed', '猫窝', '🐱', 'home', makeCatBed, -5.7, 5.85, { collide: 0.3, shadow: 0.35 }),
  h('hammock', '吊床', '🛏️', 'toy', makeHammock, -4.0, 5.65, { collide: 0.45, colliders: [[-0.55, 0, 0.38], [0.55, 0, 0.38]], shadow: 0.7 }),
  h('wind chime', '风铃', '🎐', 'home', makeWindChime, -4.6, 5.2, { y: 1.55 }),
  h('table', '桌子', '🪵', 'home', makeTable, -4.0, 4.1, { scale: 0.45, collide: 0.4, shadow: 0.6 }),
  h('basket', '篮子', '🧺', 'kitchen', makeBasket, -2.9, 4.2, { collide: 0.3, shadow: 0.4 }),
  h('plant', '盆栽', '🌿', 'furniture', makePlant, -2.15, 3.7, { collide: 0.35, shadow: 0.5 }),
  h('birdcage', '鸟笼', '🐤', 'home', makeBirdcage, -2.4, 5.9, { collide: 0.3, shadow: 0.4 }),

  // ============================================================ 衣帽间（14）
  h('clothes', '衣服', '👕', 'clothing', makeClothes, 3.8, 5.9, { ry: 0.1, shadow: 0.25 }),
  h('gloves', '手套', '🧤', 'clothing', makeGloves, 4.55, 6.05, { ry: 0.3 }),
  h('socks', '袜子', '🧦', 'clothing', makeSocks, 4.6, 5.5, { ry: 0.2 }),
  h('dress', '连衣裙', '👘', 'clothing', makeDress, 4.1, 3.32, { y: 1.3 }),
  h('shirt', '衬衫', '👔', 'clothing', makeShirt, 4.8, 3.32, { y: 1.35 }),
  h('coat', '外套', '🥼', 'clothing', makeCoat, 5.5, 3.32, { y: 1.3 }),
  h('pants', '裤子', '👖', 'clothing', makePants, 7.95, 3.32, { y: 1.35 }),
  h('scarf', '围巾', '🧣', 'clothing', makeScarf, 8.55, 3.32, { y: 1.4 }),
  h('bathrobe', '浴袍', '🧖', 'clothing', makeBathrobe, 9.2, 3.32, { y: 1.35 }),
  h('comb', '梳子', '💇', 'bathroom', makeComb, 9.45, 4.75, { ry: -PI / 2 }),
  h('hair dryer', '吹风机', '💨', 'appliance', makeHairDryer, 9.45, 4.4, { ry: -PI / 2 }),
  h('scale', '体重秤', '⚖️', 'bathroom', makeScale, 8.3, 6.1, { collide: 0.2, shadow: 0.2 }),
  h('suitcase', '行李箱', '🧳', 'home', makeSuitcase, 9.2, 5.9, { ry: -0.2, collide: 0.4, shadow: 0.55 }),
  h('jewelry box', '首饰盒', '💍', 'clothing', makeJewelryBox, 9.2, 5.9, { y: 0.87, ry: -0.2 }),
];

export const HOME_LAYOUT = {
  id: 'home',
  name: '温馨小屋',
  bounds: { minX: -9.8, maxX: 9.8, minZ: -6.6, maxZ: 6.6 },
  wallHeight: 2.4,
  wallThick: 0.18,
  rooms: ROOMS,
  walls: WALLS,
  doors: DOORS,
  lights: LIGHTS,
  // 入户门（室内侧）：门洞在 x 0.55~2.05, z = 6.6；portal 在 main 里按 portal.id 匹配
  door: { x: 1.3, z: 6.6, w: 1.5, h: 2.1 },
  spawn: { x: 0.5, z: 5.4, heading: PI }, // 进屋站位：玄关左侧，面向房间内（-Z）
  camera: {
    radius: 8.8, radiusPortrait: 10.4,
    pitchBase: 0.66, pitchMin: 0.45, pitchMax: 1.05,
    zoomMin: 0.5, zoomMax: 1.3, minDist: 2.4,
    clampRect: true,
  },
  items: ITEMS,
  map: {
    type: 'interior',
    half: 12.6,       // 静态底图覆盖 ±12.6 米
    viewRadius: 7.6,  // 局部雷达半径
    mapRadius: 11.8,  // 全图展开时标记可贴边范围
    rooms: ROOMS.map((r) => ({ id: r.id, minX: r.minX, maxX: r.maxX, minZ: r.minZ, maxZ: r.maxZ, color: r.mapColor, name: r.name, tile: !!r.tile })),
    walls: WALLS.map((w) => ({ x1: w[0], z1: w[1], x2: w[2], z2: w[3] })),
    door: { x: 1.3, z: 6.6 },
  },
};

export const INTERIORS = { home: HOME_LAYOUT };

// 所有室内布局的物品扁平列表（供单词表导出 / 音频生成）
export const INTERIOR_ITEMS = Object.values(INTERIORS).flatMap((l) => l.items);
