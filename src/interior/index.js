// 室内场景注册表：可进入的室内布局与室外传送门定义
import { HOME_LAYOUT } from './home.js';
import { SHOP_LAYOUT } from './shop.js';
import { CASTLE_LAYOUT } from './castle.js';

export const INTERIORS = { home: HOME_LAYOUT, shop: SHOP_LAYOUT, castle: CASTLE_LAYOUT };

// 所有室内布局的物品扁平列表（供单词表导出 / 音频生成）
export const INTERIOR_ITEMS = Object.values(INTERIORS).flatMap((l) => l.items);

// 室外建筑门前的传送门定义：local 为门在建筑模型局部坐标（+z 为正面），按建筑 ry 旋转换算到世界坐标
export const TOWN_PORTAL_DEFS = [
  { word: 'house', scene: 'home', id: 'home_door', prompt: '进屋', icon: '🚪', local: [0, 2.0], radius: 2.8, exitDist: 4.9 },
  { word: 'shop', scene: 'shop', id: 'shop_door', prompt: '进商店', icon: '🏪', local: [1.15, 2.2], radius: 2.8, exitDist: 3.6 },
  { word: 'castle', scene: 'castle', id: 'castle_door', prompt: '进城堡', icon: '🏰', local: [0, 3.2], radius: 2.8, exitDist: 4.9 },
];
