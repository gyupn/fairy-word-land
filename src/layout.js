// 童话世界布局：所有可点击物品、NPC 与摆放位置
import {
  makeTree, makeFlower, makeMushroom, makeRock, makeBush, makeHouse, makeFence, makeBench, makeLamp, makeMailbox,
  makeChair, makeTable, makeUmbrella, makeBucket, makeBroom, makeClock, makeBook, makeBall, makeBalloon, makeKite,
  makeBike, makeCar, makeBus, makeTrain, makeBoat, makeTeddy, makeBlocks, makeDoll, makeDrum, makeWindmill,
  makeApple, makeBanana, makeOrange, makeStrawberry, makeWatermelon, makeIceCream, makeCookie, makeCake, makeMilk,
  makeBread, makeEgg, makeCarrot, makePumpkin,
  makeRabbit, makeCat, makeDog, makeBear, makeSheep, makePig, makeCow, makeElephant, makeMonkey, makeLion, makePanda,
  makeFox, makeOwl, makeBird, makeChicken, makeDuck, makeFish, makeFrog, makeTurtle, makeButterfly, makeBee, makeSnail, makeHorse,
  makeSlide, makeSwing, makeSeesaw, makeSandcastle, makeXylophone, makeTent, makeCampfire, makeGuitar, makeBackpack, makeLantern,
  makeCamera, makeLog, makeShop, makeFountain, makeBusStop, makeTrafficLight, makeSign, makePiano, makeGoal, makeHoop,
  makeSkateboard, makeScooter, makeTrophy, makeTractor, makeHay, makeSquirrel, makeDeer, makeHedgehog, makeSwan,
  makeSandwich, makeJuice, makeCheese, makeRobot, makePuzzle, makeRocket, makeTruck,
} from './props.js';
import {
  makeCastle, makeTower, makeGate, makeFlag, makeCrown, makeTreasure, makeBridge, makeCarriage, makeUnicorn,
  makeWand, makeHotAirBalloon, makeFireworks,
  makePearTree, makePeachTree, makeCherryTree, makeGrapeTrellis, makeLemonTree, makeTomato, makeCorn, makePotato,
  makeSunflower, makeRose, makeTulip, makeWateringCan, makeScarecrow, makeWell,
  makeGiraffe, makeZebra, makeHippo, makeKangaroo, makeKoala, makePenguin, makeTiger, makeCamel, makePeacock, makeParrot,
  makeBeach, makeShell, makeStarfish, makeCrab, makeSeagull, makeSurfboard, makeLighthouse, makeSunglasses, makeSpade,
  makePuppet, makeSpinningTop, makeYoYo, makeMarble,
} from './props-expansion.js';
import { group, part, C, TAU, geo } from './core.js';
import * as THREE from 'three';

export const CATEGORIES = {
  nature: { name: '大自然', color: '#6fcf6a' },
  animal: { name: '小动物', color: '#ffa64d' },
  food: { name: '好吃的', color: '#ff7b7b' },
  home: { name: '家与家具', color: '#6cb8ff' },
  furniture: { name: '家具', color: '#c59bff' },
  appliance: { name: '家电', color: '#5fd0c8' },
  kitchen: { name: '厨房', color: '#ffb066' },
  bathroom: { name: '卫浴', color: '#7fd0f0' },
  bedroom: { name: '卧室', color: '#ff9ec4' },
  clothing: { name: '衣服', color: '#f78fb3' },
  toy: { name: '玩具', color: '#b39ddb' },
  people: { name: '人物', color: '#ff9ec4' },
  transport: { name: '交通工具', color: '#ffd166' },
};

let uid = 0;
function it(word, zh, emoji, cat, make, x, z, opts = {}) {
  return {
    id: `${word}_${++uid}`,
    kind: 'prop',
    word, zh, emoji, cat, make, x, z,
    y: opts.y ?? 0,
    ry: opts.ry ?? 0,
    scale: opts.scale ?? 1,
    collide: opts.collide ?? 0,
    shadow: opts.shadow ?? 0,
    phase: opts.phase ?? 0,
    hitR: opts.hitR ?? 0, // 屏幕空间点击容错半径（px），0 表示默认
    colliders: opts.colliders ?? null, // 可选：多碰撞圆 [[dx,dz,r],...]（按 ry 旋转），用于大矩形物件
    pickRadius: opts.pickRadius ?? 0, // 区域型目标（如沙滩）的 3D 命中半径（米），仅在没有点中具体物品时生效
    tts: opts.tts ?? word,
  };
}

function npc(word, zh, emoji, config, x, z, opts = {}) {
  return {
    id: `${word}_${++uid}`,
    kind: 'npc',
    word, zh, emoji, cat: 'people',
    npc: config, x, z,
    y: 0, ry: opts.ry ?? 0, scale: opts.scale ?? 1,
    collide: 0.42, shadow: 0.55, phase: opts.phase ?? 0, hitR: 0, tts: opts.tts ?? word,
  };
}

export const ITEMS = [
  // ============================================================ 中央广场
  it('tree', '大树', '🌳', 'nature', () => makeTree('round'), -1.4, -2.4, { scale: 1.35, collide: 0.95, shadow: 1.5, ry: 0.3 }),
  it('bench', '长椅', '🪑', 'home', makeBench, 3.6, 0.4, { ry: -Math.PI / 2, collide: 0.75, shadow: 0.9 }),
  it('bench', '长椅', '🪑', 'home', makeBench, -4.9, -5.0, { ry: Math.PI / 2, collide: 0.75, shadow: 0.9 }),
  it('lamp', '路灯', '💡', 'home', makeLamp, -5.0, 1.6, { collide: 0.35, shadow: 0.45 }),
  it('lamp', '路灯', '💡', 'home', makeLamp, 4.9, -4.4, { collide: 0.35, shadow: 0.45 }),
  it('flower', '花', '🌸', 'nature', () => makeFlower(0xff8fb5), -3.4, 0.8, { scale: 1.15 }),
  it('flower', '花', '🌸', 'nature', () => makeFlower(0xffd166), 1.9, 1.8, { scale: 1.1 }),
  it('butterfly', '蝴蝶', '🦋', 'animal', makeButterfly, -3.0, 2.6, { y: 1.1, phase: 0.3 }),
  it('butterfly', '蝴蝶', '🦋', 'animal', makeButterfly, 4.2, 3.4, { y: 1.3, phase: 2.1 }),
  npc('teacher', '老师', '👩‍🏫', { hairStyle: 'bob', hairColor: 0x4a3426, skin: 0xffdcc2, shirt: 0x9b8cff, pants: 0x3f4a66, glasses: true, hat: 'none' }, 2.6, -1.4, { ry: 0.1 }),

  // ============================================================ 北侧森林
  it('tree', '大树', '🌳', 'nature', () => makeTree('round'), -7.2, -9.6, { scale: 1.1, collide: 0.75, shadow: 1.3, ry: 1.2 }),
  it('tree', '松树', '🌲', 'nature', () => makeTree('pine'), -11.5, -12.2, { scale: 1.12, collide: 0.7, shadow: 1.1, ry: 0.5 }),
  it('tree', '苹果树', '🍎', 'nature', () => makeTree('apple'), -15.4, -8.4, { scale: 1.06, collide: 0.75, shadow: 1.3, ry: 2.0 }),
  it('tree', '樱花树', '🌸', 'nature', () => makeTree('blossom'), -4.2, -13.4, { scale: 1.15, collide: 0.75, shadow: 1.3, ry: 0.8 }),
  it('tree', '大树', '🌳', 'nature', () => makeTree('round'), 2.4, -11.4, { scale: 0.98, collide: 0.72, shadow: 1.2, ry: 2.6 }),
  it('tree', '松树', '🌲', 'nature', () => makeTree('pine'), 7.4, -13.2, { scale: 1.2, collide: 0.72, shadow: 1.1, ry: 1.0 }),
  it('tree', '苹果树', '🍎', 'nature', () => makeTree('apple'), -9.4, -17.2, { scale: 1.0, collide: 0.72, shadow: 1.2, ry: 0.2 }),
  it('tree', '松树', '🌲', 'nature', () => makeTree('pine'), -18.4, -14.2, { scale: 1.0, collide: 0.7, shadow: 1.1, ry: 2.2 }),
  it('tree', '樱花树', '🌸', 'nature', () => makeTree('blossom'), -15.2, -19.4, { scale: 1.1, collide: 0.75, shadow: 1.3, ry: 1.4 }),
  it('tree', '樱花树', '🌸', 'nature', () => makeTree('blossom'), 11.4, -18.2, { scale: 1.1, collide: 0.75, shadow: 1.3, ry: 0.4 }),
  it('tree', '大树', '🌳', 'nature', () => makeTree('round'), 16.4, -15.2, { scale: 1.0, collide: 0.72, shadow: 1.2, ry: 0.9 }),
  it('mushroom', '蘑菇', '🍄', 'nature', makeMushroom, -9.8, -6.4, { scale: 1.15, collide: 0.45, shadow: 0.55, ry: 0.4 }),
  it('mushroom', '蘑菇', '🍄', 'nature', () => makeMushroom(0xff9a4a), -5.2, -7.6, { scale: 0.9, collide: 0.35, shadow: 0.45, ry: 2.0 }),
  it('rock', '石头', '🪨', 'nature', makeRock, -13.8, -5.0, { scale: 1.1, collide: 0.65, shadow: 0.8, ry: 0.8 }),
  it('flower', '花', '🌷', 'nature', () => makeFlower(0xff8fb5), -2.4, -8.0, { scale: 1.2 }),
  it('flower', '花', '🌷', 'nature', () => makeFlower(0xb39ddb), -13.0, -10.2, { scale: 1.15 }),
  it('flower', '花', '🌷', 'nature', () => makeFlower(0xffd166), 5.0, -8.8, { scale: 1.1 }),
  it('rabbit', '兔子', '🐰', 'animal', makeRabbit, -8.2, -4.4, { scale: 1.1, collide: 0.4, shadow: 0.55, ry: 0.3 }),
  it('fox', '狐狸', '🦊', 'animal', makeFox, -17.4, -11.0, { scale: 1.15, collide: 0.45, shadow: 0.65, ry: 1.4 }),
  it('owl', '猫头鹰', '🦉', 'animal', makeOwl, -6.6, -16.0, { scale: 1.25, collide: 0.4, shadow: 0.5, ry: 0.1 }),
  it('bird', '小鸟', '🐦', 'animal', makeBird, 3.6, -7.8, { scale: 1.15, collide: 0.3, shadow: 0.35, ry: 0.2 }),
  it('bird', '小鸟', '🐦', 'animal', makeBird, 9.2, -9.6, { scale: 1.1, collide: 0.3, shadow: 0.35, ry: -0.4, phase: 1.5 }),
  it('bee', '蜜蜂', '🐝', 'animal', makeBee, -10.6, -6.8, { y: 1.9, scale: 1.5, phase: 0.6 }),
  it('elephant', '大象', '🐘', 'animal', makeElephant, -21.6, -2.6, { scale: 1.05, collide: 1.05, shadow: 1.4, ry: 1.45 }),
  it('bear', '小熊', '🐻', 'animal', makeBear, 8.8, -6.8, { scale: 1.15, collide: 0.6, shadow: 0.85, ry: -0.3 }),
  it('monkey', '猴子', '🐒', 'animal', makeMonkey, -11.6, -15.0, { scale: 1.2, collide: 0.45, shadow: 0.55, ry: 0.5 }),
  it('lion', '狮子', '🦁', 'animal', makeLion, 14.2, -9.4, { scale: 1.05, collide: 0.8, shadow: 1.0, ry: -1.2 }),
  it('panda', '熊猫', '🐼', 'animal', makePanda, -21.8, -9.2, { scale: 1.15, collide: 0.6, shadow: 0.85, ry: 1.2 }),
  it('snail', '蜗牛', '🐌', 'animal', makeSnail, -6.6, -6.4, { scale: 1.25, collide: 0, shadow: 0.3, ry: 0.4 }),

  // ============================================================ 东侧小屋与农场
  it('house', '房子', '🏠', 'home', makeHouse, 18.4, -2.2, { ry: -0.85, collide: 2.7, shadow: 3.0 }),
  it('fence', '栅栏', '🪵', 'home', makeFence, 12.4, 5.6, { ry: 0.08, collide: 1.1, shadow: 0.5 }),
  it('fence', '栅栏', '🪵', 'home', makeFence, 14.9, 5.8, { ry: 0.08, collide: 1.1, shadow: 0.5 }),
  it('fence', '栅栏', '🪵', 'home', makeFence, 17.4, 6.0, { ry: 0.08, collide: 1.1, shadow: 0.5 }),
  it('fence', '栅栏', '🪵', 'home', makeFence, 19.9, 6.2, { ry: 0.08, collide: 1.1, shadow: 0.5 }),
  it('mailbox', '信箱', '📮', 'home', makeMailbox, 23.0, 1.2, { ry: -Math.PI / 2, collide: 0.35, shadow: 0.4 }),
  it('clock', '时钟', '🕰️', 'home', makeClock, 11.2, -3.6, { ry: -0.5, collide: 0.55, shadow: 0.65 }),
  it('bucket', '水桶', '🪣', 'home', makeBucket, 14.4, -3.4, { collide: 0.4, shadow: 0.45, ry: 0.4 }),
  it('broom', '扫帚', '🧹', 'home', makeBroom, 15.0, -0.6, { collide: 0.3, shadow: 0.4, ry: 0.5 }),
  it('hat', '帽子', '🧢', 'home', makeHat, 15.6, 0.9, { collide: 0, shadow: 0.3, ry: 0.6 }),
  it('shoes', '鞋子', '👟', 'home', makeShoes, 16.6, 1.4, { collide: 0, shadow: 0.3, ry: -0.3 }),
  it('sheep', '绵羊', '🐑', 'animal', makeSheep, 21.8, 8.4, { scale: 1.15, collide: 0.6, shadow: 0.85, ry: -1.4 }),
  it('pig', '小猪', '🐷', 'animal', makePig, 23.6, 4.8, { scale: 1.15, collide: 0.55, shadow: 0.75, ry: -2.0 }),
  it('cow', '奶牛', '🐮', 'animal', makeCow, 22.4, -5.6, { scale: 1.05, collide: 0.85, shadow: 1.1, ry: -1.5 }),
  it('horse', '小马', '🐴', 'animal', makeHorse, 20.4, -8.8, { scale: 1.0, collide: 0.75, shadow: 1.1, ry: -1.5 }),
  it('chicken', '小鸡', '🐔', 'animal', makeChicken, 15.4, 8.6, { scale: 1.25, collide: 0.3, shadow: 0.38, ry: 0.6 }),
  it('chicken', '小鸡', '🐔', 'animal', makeChicken, 17.0, 9.4, { scale: 1.15, collide: 0.3, shadow: 0.38, ry: -0.8, phase: 1.7 }),
  it('carrot', '胡萝卜', '🥕', 'food', makeCarrot, 13.8, 9.4, { scale: 1.15, collide: 0, shadow: 0.3 }),
  it('pumpkin', '南瓜', '🎃', 'food', makePumpkin, 12.6, 7.6, { scale: 1.1, collide: 0.45, shadow: 0.55, ry: 0.5 }),
  it('windmill', '风车', '🌬️', 'home', makeWindmill, 25.6, -8.6, { ry: -0.7, collide: 1.6, shadow: 1.8, scale: 0.92 }),
  it('tree', '苹果树', '🍎', 'nature', () => makeTree('apple'), 13.6, 11.6, { scale: 1.0, collide: 0.72, shadow: 1.2, ry: 1.1 }),
  it('tree', '大树', '🌳', 'nature', () => makeTree('round'), 24.0, 11.4, { scale: 1.05, collide: 0.72, shadow: 1.2, ry: 0.2 }),
  it('flower', '花', '🌻', 'nature', () => makeFlower(0xffd166), 19.6, 11.4, { scale: 1.15 }),

  // ============================================================ 西侧池塘
  it('water', '池塘', '💧', 'nature', makeWater, -15.0, 4.6, { y: 0.12, hitR: 70 }),
  it('duck', '鸭子', '🦆', 'animal', makeDuck, -12.4, 3.0, { y: 0.12, scale: 1.15, collide: 0, shadow: 0.45, ry: 0.5 }),
  it('fish', '小鱼', '🐟', 'animal', makeFish, -16.8, 5.4, { y: 0.1, scale: 1.3, phase: 0.0 }),
  it('fish', '小鱼', '🐠', 'animal', makeFish, -14.2, 6.4, { y: 0.1, scale: 1.15, phase: 2.2 }),
  it('fish', '小鱼', '🐟', 'animal', makeFish, -17.4, 3.0, { y: 0.1, scale: 1.2, phase: 4.1 }),
  it('boat', '小船', '⛵', 'transport', makeBoat, -14.8, 5.2, { y: 0.08, scale: 0.95, collide: 0, shadow: 0.9, ry: -0.5 }),
  it('frog', '青蛙', '🐸', 'animal', makeFrog, -9.2, 8.6, { scale: 1.25, collide: 0.4, shadow: 0.5, ry: 2.2 }),
  it('turtle', '乌龟', '🐢', 'animal', makeTurtle, -19.4, 6.2, { y: 0.1, scale: 1.2, collide: 0, shadow: 0.55, ry: 1.3 }),
  it('rock', '石头', '🪨', 'nature', makeRock, -21.8, 1.6, { scale: 1.15, collide: 0.65, shadow: 0.8, ry: 1.8 }),
  it('flower', '花', '🌷', 'nature', () => makeFlower(0xff8fb5), -8.8, 5.0, { scale: 1.15 }),
  it('tree', '大树', '🌳', 'nature', () => makeTree('round'), -24.6, -0.8, { scale: 1.15, collide: 0.75, shadow: 1.3, ry: 0.7 }),
  it('bench', '长椅', '🪑', 'home', makeBench, -8.2, -0.8, { ry: -Math.PI / 2, collide: 0.75, shadow: 0.9 }),
  it('snail', '蜗牛', '🐌', 'animal', makeSnail, -22.8, 12.8, { scale: 1.3, collide: 0, shadow: 0.3, ry: 0.8 }),
  it('cat', '猫咪', '🐱', 'animal', makeCat, -7.6, 10.6, { scale: 1.2, collide: 0.42, shadow: 0.55, ry: 0.5 }),
  it('bee', '蜜蜂', '🐝', 'animal', makeBee, -12.2, 11.4, { y: 1.9, scale: 1.5, phase: 1.2 }),
  npc('mom', '妈妈', '👩', { hairStyle: 'long', hairColor: 0x4a3426, skin: 0xffdcc2, shirt: 0xff8fb0, pants: 0xff8fb0, skirt: true, hat: 'none' }, -5.0, 6.0, { ry: 0.4 }),
  npc('grandma', '奶奶', '👵', { hairStyle: 'bob', hairColor: 0xd4d6e0, skin: 0xffdcc2, shirt: 0xb39ddb, pants: 0x9b86c9, skirt: true, glasses: true, hat: 'none' }, -8.6, 12.6, { ry: 0.5 }),

  // ============================================================ 南侧野餐与玩具区
  it('table', '桌子', '🪵', 'home', makeTable, -1.8, 14.6, { collide: 0.95, shadow: 1.1 }),
  it('chair', '椅子', '🪑', 'home', makeChair, -3.2, 16.2, { ry: 0.6, collide: 0.45, shadow: 0.55 }),
  it('chair', '椅子', '🪑', 'home', makeChair, -0.4, 16.3, { ry: -0.5, collide: 0.45, shadow: 0.55 }),
  it('umbrella', '雨伞', '☂️', 'home', makeUmbrella, 10.4, 13.2, { collide: 0.5, shadow: 0.7 }),
  // 野餐食物
  it('cake', '蛋糕', '🎂', 'food', makeCake, 3.0, 13.0, { y: 0.02, collide: 0, shadow: 0.5 }),
  it('milk', '牛奶', '🥛', 'food', makeMilk, 4.3, 12.9, { y: 0.02, collide: 0, shadow: 0.3 }),
  it('bread', '面包', '🍞', 'food', makeBread, 5.6, 13.2, { y: 0.02, collide: 0, shadow: 0.45 }),
  it('cookie', '饼干', '🍪', 'food', makeCookie, 35.8, 30.0, { y: 0.02, collide: 0, shadow: 0.35 }),
  it('apple', '苹果', '🍎', 'food', makeApple, 2.6, 14.6, { y: 0.02, collide: 0, shadow: 0.3 }),
  it('watermelon', '西瓜', '🍉', 'food', makeWatermelon, 3.9, 14.7, { y: 0.02, collide: 0, shadow: 0.4, ry: 0.2 }),
  it('ice cream', '冰淇淋', '🍦', 'food', makeIceCream, 5.2, 14.7, { y: 0.02, collide: 0, shadow: 0.3 }),
  it('banana', '香蕉', '🍌', 'food', makeBanana, 6.5, 15.0, { y: 0.02, collide: 0, shadow: 0.3 }),
  it('orange', '橙子', '🍊', 'food', makeOrange, 3.1, 16.0, { y: 0.02, collide: 0, shadow: 0.3 }),
  it('strawberry', '草莓', '🍓', 'food', makeStrawberry, 4.4, 16.1, { y: 0.02, collide: 0, shadow: 0.3 }),
  it('egg', '鸡蛋', '🥚', 'food', makeEgg, 5.7, 16.1, { y: 0.02, collide: 0, shadow: 0.3 }),
  // 玩具
  it('ball', '皮球', '⚽', 'toy', makeBall, 10.2, 14.6, { collide: 0.42, shadow: 0.5 }),
  it('bicycle', '自行车', '🚲', 'transport', makeBike, 12.8, 20.4, { ry: -0.6, collide: 0.7, shadow: 0.8 }),
  it('car', '小汽车', '🚗', 'transport', makeCar, 15.6, 15.4, { ry: -0.35, collide: 1.15, shadow: 1.4 }),
  it('bus', '公交车', '🚌', 'transport', makeBus, 19.4, 18.2, { ry: -0.25, collide: 1.45, shadow: 1.7 }),
  it('train', '小火车', '🚂', 'transport', makeTrain, 23.2, 13.8, { ry: 0.35, collide: 1.3, shadow: 1.5 }),
  it('dog', '小狗', '🐶', 'animal', makeDog, 4.8, 9.0, { scale: 1.12, collide: 0.5, shadow: 0.65, ry: Math.PI }),
  it('butterfly', '蝴蝶', '🦋', 'animal', makeButterfly, 9.8, 19.4, { y: 1.2, phase: 4.0 }),
  it('bee', '蜜蜂', '🐝', 'animal', makeBee, 11.6, 16.6, { y: 1.7, scale: 1.5, phase: 2.6 }),
  it('flower', '花', '🌼', 'nature', () => makeFlower(0xffd166), 9.2, 20.4, { scale: 1.15 }),
  it('flower', '花', '🌼', 'nature', () => makeFlower(0xff8fb5), -6.6, 21.2, { scale: 1.15 }),
  it('tree', '大树', '🌳', 'nature', () => makeTree('round'), -9.2, 19.6, { scale: 1.05, collide: 0.72, shadow: 1.2, ry: 1.6 }),
  it('tree', '松树', '🌲', 'nature', () => makeTree('pine'), 13.2, 23.0, { scale: 1.0, collide: 0.7, shadow: 1.1, ry: 0.3 }),
  it('tree', '苹果树', '🍎', 'nature', () => makeTree('apple'), 20.4, 21.6, { scale: 1.0, collide: 0.72, shadow: 1.2, ry: 2.4 }),
  npc('dad', '爸爸', '👨', { hairStyle: 'short', hairColor: 0x2b2523, skin: 0xf6c39c, shirt: 0x6cb8ff, pants: 0x3f4a66, hat: 'none' }, 9.6, 9.0, { ry: 0.3 }),
  npc('friend', '朋友', '🧒', { hairStyle: 'buns', hairColor: 0xe8b24a, skin: 0xf6c39c, shirt: 0xffd166, pants: 0x5b7fd6, hat: 'bow', hatColor: 0xff6b6b }, -6.4, 17.2, { ry: 1.2 }),
  npc('grandpa', '爷爷', '👴', { hairStyle: 'short', hairColor: 0xd4d6e0, skin: 0xf6c39c, shirt: 0x7dd87d, pants: 0x6b7280, glasses: true, hat: 'none' }, -9.6, 15.4, { ry: 0.9 }),

  // ============================================================ 小镇（西南）
  it('fountain', '喷泉', '⛲', 'home', makeFountain, -26.0, 21.0, { collide: 1.8, shadow: 1.9 }),
  it('shop', '商店', '🏪', 'home', makeShop, -32.5, 15.5, { ry: 0.87, collide: 2.7, shadow: 3.0 }),
  it('bus stop', '公交站', '🚏', 'transport', makeBusStop, -19.5, 17.0, { ry: -1.02, collide: 1.0, shadow: 1.2 }),
  it('traffic light', '红绿灯', '🚦', 'transport', makeTrafficLight, -18.2, 24.5, { ry: -0.9, collide: 0.3, shadow: 0.4 }),
  it('sign', '路牌', '🪧', 'home', makeSign, -27.5, 14.0, { ry: 0.6, collide: 0.3, shadow: 0.35 }),
  it('piano', '钢琴', '🎹', 'toy', makePiano, -31.5, 25.5, { ry: 2.26, collide: 0.95, shadow: 1.1 }),
  it('bench', '长椅', '🪑', 'home', makeBench, -21.5, 26.5, { ry: -2.45, collide: 0.75, shadow: 0.9 }),
  it('lamp', '路灯', '💡', 'home', makeLamp, -31.0, 21.5, { collide: 0.35, shadow: 0.45 }),
  it('lamp', '路灯', '💡', 'home', makeLamp, -24.0, 14.2, { collide: 0.35, shadow: 0.45 }),
  it('tree', '大树', '🌳', 'nature', () => makeTree('round'), -35.0, 21.0, { scale: 1.05, collide: 0.75, shadow: 1.3, ry: 0.5 }),
  it('tree', '苹果树', '🍎', 'nature', () => makeTree('apple'), -29.0, 29.5, { scale: 1.0, collide: 0.72, shadow: 1.2, ry: 2.2 }),
  it('tree', '樱花树', '🌸', 'nature', () => makeTree('blossom'), -20.0, 12.5, { scale: 1.05, collide: 0.75, shadow: 1.3, ry: 1.1 }),
  it('flower', '花', '🌷', 'nature', () => makeFlower(0xff8fb5), -23.5, 27.2, { scale: 1.15 }),
  it('flower', '花', '🌻', 'nature', () => makeFlower(0xffd166), -29.6, 13.4, { scale: 1.15 }),
  it('balloon', '气球', '🎈', 'toy', makeBalloon, -22.5, 19.5, { collide: 0.3, shadow: 0.35 }),
  it('book', '书', '📚', 'toy', makeBook, -29.5, 23.5, { scale: 1.1, collide: 0, shadow: 0.45, ry: 0.2 }),
  npc('doctor', '医生', '👨‍⚕️', { hairStyle: 'short', hairColor: 0x2b2523, skin: 0xffdcc2, shirt: 0xf7f7f2, pants: 0x5b7fd6, glasses: true, hat: 'none' }, -25.5, 23.6, { ry: 0.2 }),
  npc('nurse', '护士', '👩‍⚕️', { hairStyle: 'buns', hairColor: 0xe8b24a, skin: 0xffdcc2, shirt: 0xffb3c6, pants: 0xffd6e2, skirt: true, hat: 'bow', hatColor: 0xffffff }, -23.8, 22.6, { ry: -0.2 }),
  npc('baker', '面包师', '👩‍🍳', { hairStyle: 'curly', hairColor: 0x4a3426, skin: 0xf6c39c, shirt: 0xfff4e0, pants: 0x8a5a3a, hat: 'cap', hatColor: 0xffffff, apron: 0xffffff }, -29.0, 17.6, { ry: 0.8 }),
  npc('driver', '司机', '🧑‍✈️', { hairStyle: 'short', hairColor: 0x2b2523, skin: 0xf6c39c, shirt: 0x4a90e2, pants: 0x3f4a66, hat: 'cap', hatColor: 0x4a90e2 }, -20.4, 19.0, { ry: -1.3 }),
  npc('police officer', '警察', '👮', { hairStyle: 'short', hairColor: 0x2b2523, skin: 0xffdcc2, shirt: 0x3f5fa8, pants: 0x2f3f6a, hat: 'cap', hatColor: 0x3f5fa8 }, -19.2, 22.4, { ry: -1.0 }),
  npc('artist', '画家', '👩‍🎨', { hairStyle: 'bob', hairColor: 0xd9623a, skin: 0xf6c39c, shirt: 0xffd166, pants: 0x6b5bd2, hat: 'cap', hatColor: 0xff6b6b, apron: 0xffffff }, -20.8, 28.6, { ry: -2.4 }),

  // ============================================================ 游乐场（东南）
  it('slide', '滑梯', '🛝', 'toy', makeSlide, 25.0, 26.0, { ry: 2.6, collide: 1.0, shadow: 1.3 }),
  it('swing', '秋千', '🎡', 'toy', makeSwing, 30.5, 25.0, { ry: -0.6, collide: 1.25, shadow: 1.4 }),
  it('seesaw', '跷跷板', '🤸', 'toy', makeSeesaw, 27.5, 31.0, { ry: 0.3, collide: 1.0, shadow: 1.2 }),
  it('xylophone', '木琴', '🎵', 'toy', makeXylophone, 29.8, 29.6, { ry: -0.5, collide: 0.45, shadow: 0.55 }),
  it('ball', '皮球', '⚽', 'toy', makeBall, 22.0, 27.2, { collide: 0.42, shadow: 0.5 }),
  it('balloon', '气球', '🎈', 'toy', makeBalloon, 30.8, 29.8, { collide: 0.3, shadow: 0.35 }),
  it('bench', '长椅', '🪑', 'home', makeBench, 32.2, 27.2, { ry: -Math.PI / 2, collide: 0.75, shadow: 0.9 }),
  it('lamp', '路灯', '💡', 'home', makeLamp, 21.5, 24.0, { collide: 0.35, shadow: 0.45 }),
  it('tree', '大树', '🌳', 'nature', () => makeTree('round'), 34.0, 24.0, { scale: 1.0, collide: 0.72, shadow: 1.2, ry: 0.9 }),
  it('tree', '樱花树', '🌸', 'nature', () => makeTree('blossom'), 19.0, 33.0, { scale: 1.05, collide: 0.75, shadow: 1.3, ry: 0.4 }),
  it('tree', '苹果树', '🍎', 'nature', () => makeTree('apple'), 18.0, 28.0, { scale: 1.0, collide: 0.72, shadow: 1.2, ry: 1.7 }),
  it('flower', '花', '🌷', 'nature', () => makeFlower(0xff8fb5), 20.5, 30.5, { scale: 1.15 }),
  it('flower', '花', '🌼', 'nature', () => makeFlower(0xffd166), 24.2, 34.0, { scale: 1.15 }),
  npc('brother', '哥哥', '👦', { hairStyle: 'spiky', hairColor: 0x4a3426, skin: 0xf6c39c, shirt: 0x6cb8ff, pants: 0x5b7fd6, hat: 'none' }, 26.0, 28.8, { ry: 0.1 }),
  npc('sister', '姐姐', '👧', { hairStyle: 'buns', hairColor: 0x4a3426, skin: 0xffdcc2, shirt: 0xff9ec4, pants: 0xff8fb0, skirt: true, hat: 'bow', hatColor: 0xffd166 }, 28.4, 28.4, { ry: -0.2 }),

  // ============================================================ 露营区（西北）
  it('tent', '帐篷', '⛺', 'home', makeTent, -28.0, -28.0, { ry: 0.7, collide: 1.85, shadow: 2.1 }),
  it('campfire', '篝火', '🔥', 'home', makeCampfire, -24.5, -25.0, { collide: 0.7, shadow: 0.85 }),
  it('guitar', '吉他', '🎸', 'toy', makeGuitar, -22.2, -23.4, { ry: 0.4, collide: 0.35, shadow: 0.4 }),
  it('backpack', '背包', '🎒', 'home', makeBackpack, -26.2, -23.8, { ry: 0.3, collide: 0.35, shadow: 0.4 }),
  it('lantern', '提灯', '🏮', 'home', makeLantern, -25.6, -27.2, { collide: 0.25, shadow: 0.3 }),
  it('camera', '相机', '📷', 'home', makeCamera, -23.6, -29.2, { ry: 0.5, collide: 0.25, shadow: 0.35 }),
  it('log', '圆木', '🪵', 'nature', makeLog, -21.4, -27.6, { ry: 0.3, collide: 0.75, shadow: 0.9 }),
  it('lamp', '路灯', '💡', 'home', makeLamp, -22.0, -21.5, { collide: 0.35, shadow: 0.45 }),
  it('tree', '松树', '🌲', 'nature', () => makeTree('pine'), -32.5, -24.5, { scale: 1.15, collide: 0.72, shadow: 1.1, ry: 0.5 }),
  it('tree', '松树', '🌲', 'nature', () => makeTree('pine'), -31.0, -30.6, { scale: 1.05, collide: 0.7, shadow: 1.1, ry: 1.6 }),
  it('tree', '大树', '🌳', 'nature', () => makeTree('round'), -21.5, -31.0, { scale: 1.0, collide: 0.72, shadow: 1.2, ry: 0.8 }),
  it('tree', '樱花树', '🌸', 'nature', () => makeTree('blossom'), -31.8, -27.0, { scale: 1.05, collide: 0.75, shadow: 1.3, ry: 2.1 }),
  it('flower', '花', '🌷', 'nature', () => makeFlower(0xb39ddb), -27.5, -22.5, { scale: 1.15 }),
  it('flower', '花', '🌼', 'nature', () => makeFlower(0xffd166), -19.8, -29.6, { scale: 1.15 }),
  it('deer', '小鹿', '🦌', 'animal', makeDeer, -34.0, -21.0, { collide: 0.55, shadow: 0.7, ry: 1.3 }),
  it('squirrel', '松鼠', '🐿️', 'animal', makeSquirrel, -20.5, -23.5, { scale: 1.15, collide: 0.35, shadow: 0.4, ry: 0.3 }),
  it('hedgehog', '刺猬', '🦔', 'animal', makeHedgehog, -29.0, -22.0, { scale: 1.3, collide: 0.4, shadow: 0.5, ry: 0.6 }),
  npc('singer', '歌手', '👩‍🎤', { hairStyle: 'long', hairColor: 0xf2a3c6, skin: 0xffdcc2, shirt: 0xb39ddb, pants: 0x6b5bd2, skirt: true, hat: 'flower' }, -23.4, -26.6, { ry: 0.5 }),

  // ============================================================ 运动场（东北）
  it('goal', '球门', '🥅', 'toy', makeGoal, 29.0, -29.0, { collide: 0.9, shadow: 1.2 }),
  it('basketball hoop', '篮球架', '🏀', 'toy', makeHoop, 35.0, -22.0, { ry: -Math.PI / 2, collide: 0.55, shadow: 0.6 }),
  it('skateboard', '滑板', '🛹', 'toy', makeSkateboard, 26.0, -21.5, { ry: 0.5, collide: 0.4, shadow: 0.5 }),
  it('scooter', '滑板车', '🛴', 'toy', makeScooter, 31.5, -20.0, { ry: -0.5, collide: 0.45, shadow: 0.5 }),
  it('trophy', '奖杯', '🏆', 'toy', makeTrophy, 24.5, -26.0, { scale: 1.25, collide: 0.35, shadow: 0.45 }),
  it('ball', '皮球', '⚽', 'toy', makeBall, 27.5, -24.5, { collide: 0.42, shadow: 0.5 }),
  it('bench', '长椅', '🪑', 'home', makeBench, 22.0, -21.0, { ry: Math.PI / 2, collide: 0.75, shadow: 0.9 }),
  it('lamp', '路灯', '💡', 'home', makeLamp, 22.5, -26.5, { collide: 0.35, shadow: 0.45 }),
  it('tree', '松树', '🌲', 'nature', () => makeTree('pine'), 37.0, -19.0, { scale: 1.05, collide: 0.7, shadow: 1.1, ry: 0.9 }),
  it('tree', '大树', '🌳', 'nature', () => makeTree('round'), 21.0, -30.5, { scale: 1.0, collide: 0.72, shadow: 1.2, ry: 1.5 }),
  npc('coach', '教练', '🏃', { hairStyle: 'spiky', hairColor: 0x2b2523, skin: 0xd99a6e, shirt: 0xff8a5b, pants: 0x3f4a66, hat: 'cap', hatColor: 0xff6b6b }, 27.0, -19.6, { ry: Math.PI }),

  // ============================================================ 森林北侧新增
  it('tree', '松树', '🌲', 'nature', () => makeTree('pine'), -8.0, -24.0, { scale: 1.15, collide: 0.72, shadow: 1.2, ry: 0.4 }),
  it('tree', '大树', '🌳', 'nature', () => makeTree('round'), -2.6, -27.2, { scale: 1.1, collide: 0.75, shadow: 1.3, ry: 1.2 }),
  it('tree', '樱花树', '🌸', 'nature', () => makeTree('blossom'), 5.0, -25.0, { scale: 1.1, collide: 0.75, shadow: 1.3, ry: 0.6 }),
  it('tree', '松树', '🌲', 'nature', () => makeTree('pine'), 12.0, -27.0, { scale: 1.05, collide: 0.7, shadow: 1.1, ry: 1.8 }),
  it('tree', '大树', '🌳', 'nature', () => makeTree('round'), 17.0, -24.0, { scale: 0.95, collide: 0.7, shadow: 1.2, ry: 0.2 }),
  it('mushroom', '蘑菇', '🍄', 'nature', makeMushroom, 2.0, -21.5, { scale: 1.15, collide: 0.45, shadow: 0.55, ry: 0.6 }),
  it('flower', '花', '🌷', 'nature', () => makeFlower(0xb39ddb), 10.0, -23.0, { scale: 1.15 }),
  it('deer', '小鹿', '🦌', 'animal', makeDeer, -5.0, -21.5, { collide: 0.55, shadow: 0.7, ry: 0.3 }),
  it('squirrel', '松鼠', '🐿️', 'animal', makeSquirrel, 8.5, -22.5, { scale: 1.15, collide: 0.35, shadow: 0.4, ry: 0.4 }),
  it('hedgehog', '刺猬', '🦔', 'animal', makeHedgehog, -11.5, -21.0, { scale: 1.3, collide: 0.4, shadow: 0.5, ry: 0.8 }),
  it('bird', '小鸟', '🐦', 'animal', makeBird, 13.5, -22.0, { scale: 1.15, collide: 0.3, shadow: 0.35, ry: -0.3, phase: 2.0 }),

  // ============================================================ 池塘新增
  it('swan', '天鹅', '🦢', 'animal', makeSwan, -18.2, 4.2, { y: 0.12, scale: 1.1, collide: 0, shadow: 0.55, ry: 1.3 }),

  // ============================================================ 农场新增
  it('tractor', '拖拉机', '🚜', 'transport', makeTractor, 25.4, 2.6, { ry: -2.2, scale: 1.05, collide: 1.25, shadow: 1.5 }),
  it('hay', '干草堆', '🌾', 'nature', makeHay, 16.2, 12.2, { collide: 0.85, shadow: 0.95 }),
  npc('farmer', '农民', '👨‍🌾', { hairStyle: 'short', hairColor: 0x4a3426, skin: 0xd99a6e, shirt: 0xff9a52, pants: 0x5b7fd6, hat: 'cap', hatColor: 0xffd166 }, 18.4, 4.2, { ry: -1.5 }),
  npc('postman', '邮递员', '📮', { hairStyle: 'short', hairColor: 0x4a3426, skin: 0xf6c39c, shirt: 0x5fb8a0, pants: 0x3f4a66, hat: 'cap', hatColor: 0x3f8f7a }, 21.2, 3.4, { ry: 1.4 }),

  // ============================================================ 野餐与玩具新增
  it('sandwich', '三明治', '🥪', 'food', makeSandwich, 34.4, 28.2, { y: 0.02, scale: 1.3, collide: 0, shadow: 0.35, ry: 0.3 }),
  it('juice', '果汁', '🧃', 'food', makeJuice, 34.6, 26.2, { y: 0.02, scale: 1.1, collide: 0, shadow: 0.3 }),
  it('cheese', '奶酪', '🧀', 'food', makeCheese, 33.4, 30.4, { y: 0.02, scale: 1.3, collide: 0, shadow: 0.35, ry: 0.4 }),
  it('truck', '卡车', '🚚', 'transport', makeTruck, 15.5, 22.5, { ry: -0.4, collide: 1.3, shadow: 1.6 }),
  npc('cook', '厨师', '👨‍🍳', { hairStyle: 'curly', hairColor: 0x4a3426, skin: 0xf6c39c, shirt: 0xffffff, pants: 0x3f4a66, hat: 'cap', hatColor: 0xffffff, apron: 0xff6b6b }, 1.0, 19.4, { ry: 0.4 }),
  npc('baby', '宝宝', '👶', { hairStyle: 'short', hairColor: 0xe8b24a, skin: 0xffdcc2, shirt: 0xffe07a, pants: 0xffe07a, hat: 'none' }, -6.6, 7.6, { ry: 0.6, scale: 0.74 }),

  // ============================================================ 童话城堡（北外环 0,-43）
  it('castle', '城堡', '🏰', 'home', makeCastle, 0, -46.0, { collide: 3.2, colliders: [[-1.8, -1.0, 2.1], [1.8, -1.0, 2.1], [-1.8, 1.0, 2.1], [1.8, 1.0, 2.1]], shadow: 3.4 }),
  it('tower', '塔楼', '🗼', 'home', makeTower, -7.2, -47.5, { ry: 0.4, collide: 1.0, shadow: 1.3 }),
  it('gate', '大门', '⛩️', 'home', makeGate, 5.8, -42.2, { ry: -0.5, collide: 0.9, colliders: [[-1.25, 0, 0.5], [1.25, 0, 0.5], [0, 0, 0.45]], shadow: 1.1 }),
  it('flag', '旗帜', '🚩', 'home', makeFlag, -2.6, -35.2, { ry: 0.1, collide: 0.25, shadow: 0.4 }),
  it('flag', '旗帜', '🚩', 'home', makeFlag, 2.6, -35.2, { ry: -0.1, collide: 0.25, shadow: 0.4 }),
  it('flag', '旗帜', '🚩', 'home', makeFlag, -6.8, -40.2, { ry: 0.3, collide: 0.25, shadow: 0.4 }),
  it('crown', '王冠', '👑', 'toy', makeCrown, 5.2, -39.4, { ry: -0.4, collide: 0.3, shadow: 0.4 }),
  it('treasure', '宝藏', '💰', 'toy', makeTreasure, -5.4, -39.6, { ry: 0.4, collide: 0.45, shadow: 0.55 }),
  it('bridge', '小桥', '🌉', 'home', makeBridge, -8.4, -38.6, { ry: 0.5, collide: 0.8, colliders: [[-1.05, 0, 0.62], [0, 0, 0.62], [1.05, 0, 0.62]], shadow: 0.9 }),
  it('carriage', '马车', '🐎', 'toy', makeCarriage, 6.4, -45.8, { ry: -0.6, collide: 1.2, colliders: [[0, -0.55, 0.85], [0, 0.6, 0.85]], shadow: 1.3 }),
  it('unicorn', '独角兽', '🦄', 'toy', makeUnicorn, -4.2, -41.8, { ry: 0.5, collide: 0.5, shadow: 0.65 }),
  it('wand', '魔法棒', '🪄', 'toy', makeWand, 2.4, -39.6, { ry: 0.2, collide: 0.25, shadow: 0.35 }),
  it('hot air balloon', '热气球', '🎈', 'toy', makeHotAirBalloon, 9.2, -40.4, { ry: 0.3, collide: 0.7, shadow: 1.2 }),
  it('fireworks', '烟花', '🎆', 'toy', makeFireworks, -4.2, -34.8, { ry: 0.3, collide: 0.5, shadow: 0.6 }),
  it('bench', '长椅', '🪑', 'home', makeBench, 5.2, -34.2, { ry: 0.5, collide: 0.75, shadow: 0.9 }),
  it('lamp', '路灯', '💡', 'home', makeLamp, -5.8, -35.6, { collide: 0.35, shadow: 0.45 }),
  it('flower', '花', '🌸', 'nature', () => makeFlower(0xc9a6f0), -8.8, -43.6, { scale: 1.15 }),
  npc('princess', '公主', '👸', { hairStyle: 'long', hairColor: 0xf2d16b, skin: 0xffdcc2, shirt: 0xffb3d1, pants: 0xff8fb5, skirt: true, hat: 'bow', hatColor: 0xffd166 }, 3.0, -41.6, { ry: -0.3 }),

  // ============================================================ 果园花园（东外环 43,0）
  it('pear', '梨', '🍐', 'food', makePearTree, 37.6, -5.8, { ry: 0.3, collide: 0.75, shadow: 1.2 }),
  it('peach', '桃子', '🍑', 'food', makePeachTree, 39.0, 5.4, { ry: 1.1, collide: 0.75, shadow: 1.2 }),
  it('cherry', '樱桃', '🍒', 'food', makeCherryTree, 46.8, 1.4, { ry: 2.0, collide: 0.75, shadow: 1.2 }),
  it('lemon', '柠檬', '🍋', 'food', makeLemonTree, 47.8, -4.4, { ry: 0.7, collide: 0.75, shadow: 1.2 }),
  it('grape', '葡萄', '🍇', 'food', makeGrapeTrellis, 46.4, -7.4, { ry: -0.4, collide: 0.9, shadow: 1.1 }),
  it('tomato', '西红柿', '🍅', 'food', makeTomato, 37.6, 2.6, { ry: 0.4, collide: 0.4, shadow: 0.5 }),
  it('tomato', '西红柿', '🍅', 'food', makeTomato, 37.2, 0.8, { ry: 2.1, collide: 0.4, shadow: 0.5 }),
  it('corn', '玉米', '🌽', 'food', makeCorn, 41.6, 4.2, { ry: 0.3, collide: 0.35, shadow: 0.45 }),
  it('corn', '玉米', '🌽', 'food', makeCorn, 43.4, 3.4, { ry: 1.6, collide: 0.35, shadow: 0.45 }),
  it('potato', '土豆', '🥔', 'food', makePotato, 44.6, -3.8, { ry: 0.5, collide: 0.4, shadow: 0.45 }),
  it('potato', '土豆', '🥔', 'food', makePotato, 42.2, -5.0, { ry: 2.4, collide: 0.4, shadow: 0.45 }),
  it('sunflower', '向日葵', '🌻', 'nature', makeSunflower, 45.0, 3.6, { ry: 0.2, collide: 0.3, shadow: 0.4 }),
  it('sunflower', '向日葵', '🌻', 'nature', makeSunflower, 47.6, -1.6, { ry: 1.3, collide: 0.3, shadow: 0.4 }),
  it('rose', '玫瑰', '🌹', 'nature', makeRose, 39.2, -2.8, { ry: 0.3, collide: 0.4, shadow: 0.5 }),
  it('tulip', '郁金香', '🌷', 'nature', makeTulip, 41.0, 0.8, { ry: 0.4, collide: 0.3, shadow: 0.4 }),
  it('watering can', '洒水壶', '🌱', 'home', makeWateringCan, 40.4, 1.8, { ry: 0.6, collide: 0.3, shadow: 0.4 }),
  it('scarecrow', '稻草人', '🧑‍🌾', 'home', makeScarecrow, 40.2, -5.4, { ry: 0.1, collide: 0.45, shadow: 0.6 }),
  it('well', '水井', '⛲', 'home', makeWell, 45.2, -1.2, { ry: -0.3, collide: 0.95, shadow: 1.2 }),
  npc('gardener', '园丁', '🪴', { hairStyle: 'curly', hairColor: 0x4a3426, skin: 0xf6c39c, shirt: 0xfff4e0, pants: 0x6b8f5a, hat: 'cap', hatColor: 0xffd166, apron: 0x7dd87d }, 37.4, -1.2, { ry: 0.8 }),

  // ============================================================ 动物乐园（南外环 0,43）
  it('giraffe', '长颈鹿', '🦒', 'animal', makeGiraffe, 0.6, 45.4, { ry: 0.1, collide: 0.9, shadow: 1.2 }),
  it('zebra', '斑马', '🦓', 'animal', makeZebra, -4.4, 41.2, { ry: 0.35, collide: 0.7, shadow: 0.95 }),
  it('hippo', '河马', '🦛', 'animal', makeHippo, 4.8, 40.6, { ry: -0.3, collide: 0.9, shadow: 1.2 }),
  it('kangaroo', '袋鼠', '🦘', 'animal', makeKangaroo, -5.6, 46.8, { ry: 0.25, collide: 0.6, shadow: 0.8 }),
  it('koala', '考拉', '🐨', 'animal', makeKoala, 5.4, 47.4, { ry: -0.25, collide: 0.5, shadow: 0.7 }),
  it('penguin', '企鹅', '🐧', 'animal', makePenguin, -1.6, 48.8, { ry: 0.1, collide: 0.45, shadow: 0.6 }),
  it('tiger', '老虎', '🐯', 'animal', makeTiger, 2.2, 49.6, { ry: -0.15, collide: 0.7, shadow: 0.95 }),
  it('camel', '骆驼', '🐫', 'animal', makeCamel, -7.4, 43.2, { ry: 0.55, collide: 0.8, shadow: 1.05 }),
  it('peacock', '孔雀', '🦚', 'animal', makePeacock, 7.6, 44.6, { ry: -0.45, collide: 0.55, shadow: 0.75 }),
  it('parrot', '鹦鹉', '🦜', 'animal', makeParrot, -2.8, 39.4, { ry: 0.2, collide: 0.4, shadow: 0.5 }),
  it('fence', '栅栏', '🪵', 'home', makeFence, -4.0, 44.2, { ry: 1.2, collide: 0.9, shadow: 0.5 }),
  it('fence', '栅栏', '🪵', 'home', makeFence, 4.0, 44.0, { ry: -1.2, collide: 0.9, shadow: 0.5 }),
  it('bucket', '水桶', '🪣', 'home', makeBucket, 2.6, 38.8, { ry: 0.3, collide: 0.3, shadow: 0.4 }),
  it('bench', '长椅', '🪑', 'home', makeBench, -7.8, 40.0, { ry: 1.1, collide: 0.75, shadow: 0.9 }),
  it('lamp', '路灯', '💡', 'home', makeLamp, 7.8, 40.4, { collide: 0.35, shadow: 0.45 }),
  it('flower', '花', '🌼', 'nature', () => makeFlower(0xffd166), 7.2, 48.6, { scale: 1.15 }),
  npc('zookeeper', '饲养员', '🐾', { hairStyle: 'short', hairColor: 0x4a3426, skin: 0xd99a6e, shirt: 0x8fbf6a, pants: 0x5a6b3f, hat: 'cap', hatColor: 0x6f9f4a }, -0.6, 38.6, { ry: 0.2 }),

  // ============================================================ 阳光沙滩（西外环 -43,0）
  it('beach', '沙滩', '🏖️', 'nature', makeBeach, -43.0, 0.0, { y: 0.02, hitR: 78, pickRadius: 7.6 }),
  it('lighthouse', '灯塔', '🔦', 'home', makeLighthouse, -49.6, -3.8, { ry: 0.5, collide: 1.1, shadow: 1.4 }),
  it('surfboard', '冲浪板', '🏄', 'toy', makeSurfboard, -38.6, -5.2, { ry: 0.4, collide: 0.35, shadow: 0.5 }),
  it('sunglasses', '太阳镜', '🕶️', 'clothing', makeSunglasses, -47.4, 2.2, { ry: -0.4, collide: 0.3, shadow: 0.4 }),
  it('shell', '贝壳', '🐚', 'nature', makeShell, -46.2, -2.2, { ry: 0.3, shadow: 0.2 }),
  it('shell', '贝壳', '🐚', 'nature', makeShell, -39.8, 2.6, { ry: 1.4, shadow: 0.2 }),
  it('starfish', '海星', '⭐', 'animal', makeStarfish, -44.8, 3.8, { ry: 0.4, shadow: 0.2 }),
  it('starfish', '海星', '⭐', 'animal', makeStarfish, -40.8, -2.8, { ry: 1.9, shadow: 0.2 }),
  it('crab', '螃蟹', '🦀', 'animal', makeCrab, -48.2, 4.6, { ry: -0.3, collide: 0.35, shadow: 0.4 }),
  it('crab', '螃蟹', '🦀', 'animal', makeCrab, -42.2, -4.4, { ry: 0.6, collide: 0.35, shadow: 0.4 }),
  it('seagull', '海鸥', '🕊️', 'animal', makeSeagull, -45.8, -6.2, { ry: 0.5, collide: 0.3, shadow: 0.4 }),
  it('seagull', '海鸥', '🕊️', 'animal', makeSeagull, -38.6, 6.2, { ry: -0.4, collide: 0.3, shadow: 0.4 }),
  it('spade', '小铲子', '⛏️', 'toy', makeSpade, -41.2, 6.6, { ry: 0.2, collide: 0.3, shadow: 0.4 }),
  it('sandcastle', '沙堡', '🏝️', 'toy', makeSandcastle, -36.4, 2.8, { ry: -0.3, scale: 1.15, collide: 0.6, shadow: 0.8 }),
  npc('lifeguard', '救生员', '🛟', { hairStyle: 'short', hairColor: 0x2b2523, skin: 0xd99a6e, shirt: 0xff6b6b, pants: 0x3f7fc4, hat: 'cap', hatColor: 0xffd166 }, -36.8, 5.2, { ry: -0.8 }),

  // ============================================================ 玩具乐园（东南内环 11,30）
  it('puppet', '手偶', '🎭', 'toy', makePuppet, 11.0, 30.2, { collide: 0.6, shadow: 0.8 }),
  it('teddy bear', '泰迪熊', '🧸', 'toy', makeTeddy, 7.8, 28.6, { scale: 1.15, collide: 0.45, shadow: 0.6, ry: 0.3 }),
  it('blocks', '积木', '🧱', 'toy', makeBlocks, 14.2, 28.4, { collide: 0.55, shadow: 0.65, ry: -0.2 }),
  it('doll', '娃娃', '🪆', 'toy', makeDoll, 8.4, 32.6, { scale: 1.2, collide: 0.35, shadow: 0.45, ry: 0.2 }),
  it('drum', '小鼓', '🥁', 'toy', makeDrum, 13.8, 32.8, { collide: 0.4, shadow: 0.5, ry: -0.3 }),
  it('robot', '机器人', '🤖', 'toy', makeRobot, 16.2, 30.8, { collide: 0.4, shadow: 0.5, ry: -0.4 }),
  it('puzzle', '拼图', '🧩', 'toy', makePuzzle, 5.6, 30.8, { y: 0.02, scale: 1.15, collide: 0, shadow: 0.5, ry: 0.3 }),
  it('rocket', '火箭', '🚀', 'toy', makeRocket, 5.4, 27.6, { scale: 0.95, collide: 0.35, shadow: 0.45, ry: 0.2 }),
  it('book', '书', '📚', 'toy', makeBook, 9.6, 26.4, { scale: 1.1, collide: 0, shadow: 0.45, ry: 0.4 }),
  it('balloon', '气球', '🎈', 'toy', makeBalloon, 12.2, 26.2, { collide: 0.25, shadow: 0.3 }),
  it('kite', '风筝', '🪁', 'toy', makeKite, 15.6, 26.4, { collide: 0.3, shadow: 0.35, ry: -0.4 }),
  it('spinning top', '陀螺', '🌀', 'toy', makeSpinningTop, 9.4, 33.6, { ry: 0.3, collide: 0.3, shadow: 0.4 }),
  it('yo-yo', '悠悠球', '🪀', 'toy', makeYoYo, 12.6, 34.4, { ry: -0.2, collide: 0.25, shadow: 0.3 }),
  it('marble', '弹珠', '🔮', 'toy', makeMarble, 7.2, 34.6, { ry: 0.5, collide: 0.3, shadow: 0.3 }),
];

// 一些需要特殊几何的"物品"建模（放在这里避免 props.js 过长）

export function makeWater() {
  // 池塘水面（扁平圆盘 + 外圈沙岸 + 荷叶）
  const g = group('water');
  // 沙岸
  const sand = part(g, 'disc', 0xf2ddb0, [0, 0.02, 0], { s: [8.0, 5.8, 1], r: [-Math.PI / 2, 0, 0] });
  sand.renderOrder = 0;
  // 水面（独立材质以便做波动）
  const wm = new THREE.MeshLambertMaterial({ color: 0x63cdf0, transparent: true, opacity: 0.9 });
  const water = new THREE.Mesh(geo('disc'), wm);
  water.rotation.x = -Math.PI / 2;
  water.scale.set(6.6, 4.5, 1);
  water.position.y = 0.04;
  g.add(water);
  // 浅色波纹
  const wm2 = new THREE.MeshBasicMaterial({ color: 0xc9f2ff, transparent: true, opacity: 0.55, depthWrite: false });
  for (const [x, z, sx, sz, rot] of [[-2.2, 1.0, 1.4, 0.22, 0.2], [1.8, -1.2, 1.1, 0.18, -0.3], [2.6, 1.6, 0.9, 0.16, 0.4], [-0.6, -2.0, 1.2, 0.16, 0.1], [-3.4, -0.6, 0.8, 0.14, -0.2]]) {
    const r = new THREE.Mesh(geo('torusThin'), wm2);
    r.rotation.x = -Math.PI / 2;
    r.rotation.z = rot;
    r.position.set(x, 0.07, z);
    r.scale.set(sx, sz, 0.3);
    g.add(r);
  }
  // 荷叶
  const pads = [[-1.8, -1.0, 0.55], [2.8, -0.4, 0.48], [0.6, 1.9, 0.52], [-3.6, 1.2, 0.42], [3.6, 1.4, 0.38]];
  for (const [x, z, s] of pads) {
    part(g, 'cyl', 0x62c56a, [x, 0.09, z], { s: [s, 0.04, s] });
    part(g, 'cyl', 0x7dd87d, [x, 0.11, z], { s: [s * 0.82, 0.03, s * 0.82] });
  }
  // 荷花
  for (const [x, z] of [[-1.8, -1.0], [0.6, 1.9]]) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      part(g, 'sphere', 0xffb3d1, [x + Math.cos(a) * 0.14, 0.24, z + Math.sin(a) * 0.14], { s: [0.11, 0.15, 0.06], r: [0.25, -a, 0] });
    }
    part(g, 'sphere', 0xffe07a, [x, 0.27, z], { s: 0.09 });
  }
  g.userData.anim = (t) => {
    wm.color.setHSL(0.54, 0.72, 0.62 + Math.sin(t * 0.8) * 0.03);
  };
  return g;
}

export function makeHat() {
  const g = group('hat');
  part(g, 'halfSphere', C.red, [0, 0.04, 0], { s: [0.36, 0.3, 0.36] });
  part(g, 'sphere', C.red, [0, 0.07, 0.4], { s: [0.26, 0.035, 0.24] });
  part(g, 'torus', 0xfffaf0, [0, 0.1, 0], { s: 0.35, r: [Math.PI / 2, 0, 0] });
  part(g, 'sphere', 0xffd166, [0, 0.35, 0], { s: 0.06 });
  return g;
}

export function makeShoes() {
  const g = group('shoes');
  for (const sx of [-1, 1]) {
    const s = group('', [sx * 0.2, 0, sx * 0.05]);
    s.rotation.y = sx * 0.15;
    part(s, 'sphere', C.blue, [0, 0.14, 0], { s: [0.14, 0.12, 0.28] });
    part(s, 'sphere', 0xffffff, [0, 0.09, 0.02], { s: [0.15, 0.05, 0.3] });
    part(s, 'box', 0xffffff, [0, 0.2, 0.1], { s: [0.16, 0.04, 0.05] });
    part(s, 'box', 0xffffff, [0, 0.23, 0.02], { s: [0.16, 0.04, 0.05] });
    g.add(s);
  }
  return g;
}

// 野餐毯（装饰）
export function makePicnicBlanket() {
  const g = group('blanket');
  const cols = [0xffd9e4, 0xfffaf0];
  for (let ix = 0; ix < 5; ix++) {
    for (let iz = 0; iz < 4; iz++) {
      part(g, 'box', cols[(ix + iz) % 2], [(ix - 2) * 1.04, 0.015, (iz - 1.5) * 1.04], { s: [1.04, 0.03, 1.04] });
    }
  }
  return g;
}

// 装饰性草簇、石头、花的位置（由 world 用 rng 撒布）

// ============================================================ 人物场景对话（双击人物触发，每人 3 条轮流出现）
export const DIALOGUES = {
  teacher: [
    { en: "Hello, class! Let's learn English together.", zh: '同学们好！我们一起学英语吧。' },
    { en: 'What is this? It is a tree. Well done!', zh: '这是什么？是一棵树。真棒！' },
    { en: 'Good job! You are a super star.', zh: '做得好！你真是个小明星。' },
  ],
  mom: [
    { en: 'Good morning, sweetie! Did you sleep well?', zh: '早上好，宝贝！睡得好吗？' },
    { en: "Let's have breakfast. Yummy!", zh: '我们来吃早餐吧，真香！' },
    { en: 'I love you so much. Give me a hug!', zh: '妈妈好爱你，抱抱！' },
  ],
  grandma: [
    { en: 'Hello, dear! Come and sit with me.', zh: '你好呀，宝贝！来和奶奶坐一会儿。' },
    { en: 'Would you like a cookie?', zh: '想吃块饼干吗？' },
    { en: 'Grandma loves you. Be a good child.', zh: '奶奶爱你，要乖乖的哦。' },
  ],
  dad: [
    { en: "Hi, buddy! Let's play ball together.", zh: '嗨，小家伙！我们一起玩球吧。' },
    { en: 'Good boy! Give me five!', zh: '真棒！击个掌！' },
    { en: "It's time for bed. Good night!", zh: '该睡觉啦，晚安！' },
  ],
  friend: [
    { en: 'Hi! Nice to meet you!', zh: '嗨！很高兴认识你！' },
    { en: "Let's play together!", zh: '我们一起玩吧！' },
    { en: 'You are my best friend.', zh: '你是我最好的朋友。' },
  ],
  grandpa: [
    { en: 'Hello, little one! What are you doing?', zh: '你好呀，小家伙！你在做什么呢？' },
    { en: 'Let me tell you a story.', zh: '爷爷给你讲个故事吧。' },
    { en: "Let's take a walk together.", zh: '我们一起散散步吧。' },
  ],
  doctor: [
    { en: 'Hello! I am a doctor. Where does it hurt?', zh: '你好！我是医生。哪里不舒服呀？' },
    { en: 'Open your mouth and say ah.', zh: '张开嘴巴，说“啊——”。' },
    { en: "Don't worry. You will be fine soon.", zh: '别担心，你很快就会好起来的。' },
  ],
  nurse: [
    { en: 'Hi, little friend! Are you feeling okay?', zh: '嗨，小朋友！你感觉还好吗？' },
    { en: 'I will check your temperature.', zh: '我来给你量量体温。' },
    { en: 'Be brave! You are doing great.', zh: '勇敢一点！你做得很棒。' },
  ],
  baker: [
    { en: 'Hello! I am a baker. Smell the bread!', zh: '你好！我是面包师。闻闻面包多香呀！' },
    { en: 'These cakes are fresh from the oven.', zh: '这些蛋糕刚刚出炉哦。' },
    { en: 'Thank you! Come again tomorrow.', zh: '谢谢你！明天再来呀。' },
  ],
  driver: [
    { en: 'Hello! Where are you going?', zh: '你好！你要去哪里呀？' },
    { en: 'Please get on the bus. Be careful!', zh: '请上车，小心一点哦！' },
    { en: "The bus is coming. Let's go!", zh: '公交车来啦，我们出发吧！' },
  ],
  'police officer': [
    { en: 'Hello! I am a police officer. Can I help you?', zh: '你好！我是警察。需要帮忙吗？' },
    { en: 'Look! The light is red. Please wait.', zh: '看！红灯亮了，请等一等。' },
    { en: "Green light! Let's go safely.", zh: '绿灯啦！安全通行吧。' },
  ],
  artist: [
    { en: 'Hello! I am painting a picture.', zh: '你好！我正在画画呢。' },
    { en: 'What color is the sky? It is blue!', zh: '天空是什么颜色的？是蓝色的！' },
    { en: 'Would you like to draw with me?', zh: '你想和我一起画吗？' },
  ],
  postman: [
    { en: 'Hello! I am a postman. Here is your letter.', zh: '你好！我是邮递员。这是你的信。' },
    { en: 'I have a package for you.', zh: '我有一个包裹给你哦。' },
    { en: 'Thank you! Have a nice day!', zh: '谢谢！祝你今天开心！' },
  ],
  singer: [
    { en: "Hello! Let's sing a song together.", zh: '你好！我们一起唱首歌吧。' },
    { en: 'Twinkle, twinkle, little star...', zh: '一闪一闪亮晶晶……' },
    { en: 'You sing so well! Clap your hands!', zh: '你唱得真好！拍拍手吧！' },
  ],
  coach: [
    { en: "Hi! Let's play football today.", zh: '嗨！今天我们踢足球吧。' },
    { en: 'Kick the ball! Go, go, go!', zh: '踢球！加油，加油！' },
    { en: 'Great goal! You are a super player!', zh: '好球！你真是个超级球员！' },
  ],
  cook: [
    { en: 'Hello! I am a cook. Yummy food is ready!', zh: '你好！我是厨师。美味的食物做好啦！' },
    { en: 'Wash your hands before you eat.', zh: '吃饭前要洗手哦。' },
    { en: 'Enjoy your meal!', zh: '请慢用！' },
  ],
  brother: [
    { en: 'Hey! Want to play on the slide with me?', zh: '嘿！想和我一起玩滑梯吗？' },
    { en: "Let's see who is faster!", zh: '我们比比谁更快！' },
    { en: "You are so funny! Let's play again.", zh: '你真有趣！我们再玩一次吧。' },
  ],
  sister: [
    { en: 'Hi, little one! Let us play on the swing.', zh: '嗨，小家伙！我们一起荡秋千吧。' },
    { en: 'Can you count to ten? One, two, three...', zh: '你能数到十吗？一、二、三……' },
    { en: 'You are so cute! I love you.', zh: '你真可爱！我喜欢你。' },
  ],
  baby: [
    { en: 'Hi! I am a baby. I am small.', zh: '嗨！我是小宝宝，我小小的。' },
    { en: 'Peekaboo! I see you!', zh: '躲猫猫！我看到你啦！' },
    { en: 'I am sleepy. Night night!', zh: '我困啦，晚安！' },
  ],
  farmer: [
    { en: 'Good morning! Welcome to my farm.', zh: '早上好！欢迎来到我的农场。' },
    { en: 'Look! The cows are eating grass.', zh: '看！奶牛们在吃草呢。' },
    { en: "Let's pick some fresh carrots.", zh: '我们来拔一些新鲜胡萝卜吧。' },
  ],
  princess: [
    { en: 'Welcome to my castle! I am a princess.', zh: '欢迎来到我的城堡！我是一位公主。' },
    { en: 'Look at my golden crown. It is so shiny!', zh: '看我的金色王冠，亮闪闪的！' },
    { en: 'Would you like to dance in the ballroom?', zh: '你想在城堡大厅里跳舞吗？' },
  ],
  gardener: [
    { en: 'Hello! I am a gardener. Welcome to my garden.', zh: '你好！我是园丁，欢迎来到我的花园。' },
    { en: 'Look! The pears and peaches are ripe.', zh: '看！梨子和桃子都熟啦。' },
    { en: "Let's water the flowers together.", zh: '我们一起给花儿浇水吧。' },
  ],
  zookeeper: [
    { en: 'Hi! I am a zookeeper. Welcome to the animal park.', zh: '嗨！我是饲养员，欢迎来到动物乐园。' },
    { en: 'Look! The giraffe has a very long neck.', zh: '看！长颈鹿的脖子好长呀。' },
    { en: 'Please be gentle with the animals.', zh: '请温柔地对待小动物哦。' },
  ],
  lifeguard: [
    { en: 'Hello! I am a lifeguard. Welcome to the beach.', zh: '你好！我是救生员，欢迎来到沙滩。' },
    { en: 'Look at the big blue lake. It is so pretty!', zh: '看这片蓝色的大湖，真漂亮呀！' },
    { en: 'Always stay close to your family near the water.', zh: '在水边一定要跟紧家人哦。' },
  ],
  cashier: [
    { en: 'Hello! Welcome to our little shop.', zh: '你好！欢迎来到我们的小商店。' },
    { en: 'Look! The shelves are full of yummy treats.', zh: '看！货架上摆满了好吃的。' },
    { en: 'Please put your things in the bag.', zh: '请把你的东西放进袋子里哦。' },
  ],
};
