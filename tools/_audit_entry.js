// 审计脚本专用入口：把纯数据模块打包成 CJS 供 audit-layout.mjs 读取（不触发任何 DOM / WebGL 逻辑）
import { ITEMS, DIALOGUES, CATEGORIES } from '../src/layout.js';
import { INTERIORS, INTERIOR_ITEMS, TOWN_PORTAL_DEFS } from '../src/interior/index.js';
import { QUIZZES } from '../src/quizzes.js';
import { PHONETICS } from '../src/phonetics.js';
import { OUTDOOR_ZONES } from '../src/zones.js';
import { WORLD_RADIUS, PATHS } from '../src/world.js';
import { NavGrid } from '../src/nav.js';
import { itemColliders } from '../src/core.js';

export { ITEMS, DIALOGUES, CATEGORIES, INTERIORS, INTERIOR_ITEMS, TOWN_PORTAL_DEFS, QUIZZES, PHONETICS, OUTDOOR_ZONES, WORLD_RADIUS, PATHS, NavGrid, itemColliders };
