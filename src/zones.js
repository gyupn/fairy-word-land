// 室外场地（区域）数据：供 world.js 装饰清空区、minimap.js 底图、audit-layout.mjs 密度校验共用
// 现有 9 个场地 + 扩展新增 5 个场地（外环 4 个 + 内环补位 1 个）
export const OUTDOOR_ZONES = [
  // ------------------------------------------------------------ 现有 9 个场地
  { id: 'plaza', name: '中央广场', x: 0, z: -0.6, r: 7.0, clear: true, densityR: 8, mapFill: '#ffeac6', mapStroke: '#eec98b' },
  { id: 'forest', name: '北侧森林', x: -8, z: -13, rx: 15, rz: 13, clear: false, densityR: 10, mapFill: null, mapStroke: null },
  { id: 'farm', name: '农场', x: 19.5, z: 1.5, rx: 8.5, rz: 11, clear: false, densityR: 10, mapFill: null, mapStroke: null },
  { id: 'pond', name: '池塘', x: -15, z: 4.6, rx: 8.2, rz: 5.9, clear: true, densityR: 9, mapFill: null, mapStroke: null },
  { id: 'picnic', name: '野餐草坪', x: 4.6, z: 14.5, r: 4.2, clear: true, densityR: 8, mapFill: '#ffd9e2', mapStroke: '#f2aec0' },
  { id: 'town', name: '小镇', x: -26, z: 21, r: 8.8, clear: true, densityR: 10, mapFill: '#f8e3c4', mapStroke: '#e2bf8c' },
  { id: 'playground', name: '游乐场', x: 27, z: 27, rx: 9.4, rz: 7.4, clear: true, densityR: 10, mapFill: '#ffe4a8', mapStroke: '#edc675' },
  { id: 'camp', name: '露营区', x: -25.5, z: -26.5, r: 5.5, clear: true, densityR: 9, mapFill: '#d3ecb6', mapStroke: '#a6cd88' },
  { id: 'sports', name: '运动场', x: 29, z: -23, rx: 10, rz: 7.6, clear: true, densityR: 10, mapFill: '#a9e8b6', mapStroke: '#77c489' },
  // ------------------------------------------------------------ 新增 5 个场地
  { id: 'castle', name: '童话城堡', x: 0, z: -43, r: 10.5, clear: true, densityR: 10, isNew: true, mapFill: '#f3e0ff', mapStroke: '#c9a6f0' },
  { id: 'orchard', name: '果园花园', x: 43, z: 0, r: 10, clear: true, densityR: 10, isNew: true, mapFill: '#d8f2c0', mapStroke: '#9fd27f' },
  { id: 'zoo', name: '动物乐园', x: 0, z: 43, r: 10.5, clear: true, densityR: 10, isNew: true, mapFill: '#ffe7c2', mapStroke: '#f0bf7e' },
  { id: 'beach', name: '阳光沙滩', x: -43, z: 0, r: 10, clear: true, densityR: 10, isNew: true, mapFill: '#cdefff', mapStroke: '#8fd3f0' },
  { id: 'toys', name: '玩具乐园', x: 11, z: 30, r: 6.5, clear: true, densityR: 7, isNew: true, mapFill: '#ffe0ec', mapStroke: '#f2a3c4' },
];

/** 判断 (x,z) 是否落在某个清空区（装饰草花不撒在硬质铺装 / 新场地上） */
export function zoneContains(z, x, zz, pad = 0) {
  if (z.r) return Math.hypot(x - z.x, zz - z.z) < z.r + pad;
  return ((x - z.x) / (z.rx + pad)) ** 2 + ((zz - z.z) / (z.rz + pad)) ** 2 < 1;
}
