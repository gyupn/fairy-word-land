// 分享模块：二维码生成、分享卡片绘制与平台识别（纯前端、离线可用）
import qrcode from 'qrcode-generator';

const FONT = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Segoe UI", sans-serif';

/** 站点分享链接（去掉 query / hash，保证同一入口） */
export function getShareUrl() {
  try {
    const u = new URL(location.href);
    u.hash = '';
    u.search = '';
    return u.origin + u.pathname;
  } catch (e) {
    return 'https://fairy-word-land.pages.dev/';
  }
}

/** 识别当前分享/安装环境 */
export function detectSharePlatform(ua = navigator.userAgent || '') {
  const wx = /MicroMessenger/i.test(ua);
  const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /android/i.test(ua);
  const mobile = /android|iphone|ipad|ipod|mobile/i.test(ua);
  return { wx, ios, android, mobile };
}

/** 生成二维码矩阵（Byte 模式、纠错等级 M、版本自动） */
export function buildQrMatrix(text) {
  const qr = qrcode(0, 'M');
  qr.addData(String(text || ''), 'Byte');
  qr.make();
  const count = qr.getModuleCount();
  return { count, isDark: (r, c) => qr.isDark(r, c) };
}

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/** 在 canvas 上画二维码（带白底圆角与静区） */
export function drawQr(ctx, matrix, x, y, size, opts = {}) {
  const quiet = opts.quiet ?? 2;
  const total = matrix.count + quiet * 2;
  const cell = size / total;
  ctx.fillStyle = opts.light || '#ffffff';
  rr(ctx, x, y, size, size, opts.radius ?? 18);
  ctx.fill();
  ctx.fillStyle = opts.dark || '#2a2440';
  for (let r = 0; r < matrix.count; r++) {
    for (let c = 0; c < matrix.count; c++) {
      if (matrix.isDark(r, c)) {
        ctx.fillRect(x + (c + quiet) * cell, y + (r + quiet) * cell, cell + 0.35, cell + 0.35);
      }
    }
  }
}

/** 加载插图（失败/超时返回 null，卡片自动降级为 emoji 拼贴） */
export function loadShareImage(src, timeout = 1500) {
  return new Promise((res) => {
    if (typeof Image === 'undefined') { res(null); return; }
    const img = new Image();
    let done = false;
    let timer = null;
    const finish = (v) => {
      if (done) return;
      done = true;
      if (timer) clearTimeout(timer);
      res(v);
    };
    timer = setTimeout(() => finish(null), timeout);
    img.onload = () => finish(img);
    img.onerror = () => finish(null);
    img.src = src;
  });
}

/**
 * 绘制可分享的竖版卡片（1080×1440，3:4，适合微信/朋友圈/家长群）
 * @param {{url?:string, stats?:{words:number,items:number,npcs:number}, image?:HTMLImageElement|null}} opts
 */
export async function buildShareCard(opts = {}) {
  const url = opts.url || getShareUrl();
  const stats = opts.stats || {};
  const words = stats.words || 312;
  const items = stats.items || 281;
  const npcs = stats.npcs || 24;
  const matrix = buildQrMatrix(url);
  const W = 1080;
  const H = 1440;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // 背景渐变 + 柔和光斑
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#8fd8ff');
  bg.addColorStop(0.5, '#ffe6f2');
  bg.addColorStop(1, '#fff3d6');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const blob = (x, y, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  blob(120, 160, 180, 'rgba(255,255,255,0.22)');
  blob(960, 420, 220, 'rgba(255,255,255,0.18)');
  blob(860, 1260, 200, 'rgba(255,255,255,0.2)');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // 品牌
  ctx.fillStyle = '#4a3f7a';
  ctx.font = `900 54px ${FONT}`;
  ctx.fillText('🌈 童话英语乐园', W / 2, 110);
  ctx.fillStyle = '#7a7398';
  ctx.font = `700 26px ${FONT}`;
  ctx.fillText('Fairy Word Land', W / 2, 152);

  // 主标题
  ctx.fillStyle = '#3d3468';
  ctx.font = `900 78px ${FONT}`;
  ctx.fillText('把童话世界', W / 2, 268);
  ctx.fillText('装进口袋', W / 2, 356);

  // 副标题
  ctx.fillStyle = '#6b6390';
  ctx.font = `700 30px ${FONT}`;
  ctx.fillText('点物品说英语 · 双击人物聊聊天 · 听音找物复习', W / 2, 418);

  // 三个徽章
  const badges = [`${words} 个生活单词`, `${npcs} 位人物对话`, '离线也能玩'];
  ctx.font = `800 27px ${FONT}`;
  const gap = 18;
  const widths = badges.map((t) => ctx.measureText(t).width + 52);
  const totalW = widths.reduce((a, b) => a + b, 0) + gap * (badges.length - 1);
  let bx = (W - totalW) / 2;
  const by = 452;
  badges.forEach((t, i) => {
    const w = widths[i];
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    rr(ctx, bx, by, w, 52, 26);
    ctx.fill();
    ctx.fillStyle = '#5b4b9a';
    ctx.fillText(t, bx + w / 2, by + 36);
    bx += w + gap;
  });

  // 插图卡片
  const ix = 70;
  const iy = 540;
  const iw = W - 140;
  const ih = 470;
  ctx.save();
  rr(ctx, ix, iy, iw, ih, 40);
  ctx.clip();
  ctx.fillStyle = '#bfe8ff';
  ctx.fillRect(ix, iy, iw, ih);
  const img = opts.image || null;
  if (img && img.width) {
    // cover 裁剪
    const s = Math.max(iw / img.width, ih / img.height);
    const sw = iw / s;
    const sh = ih / s;
    const sx = (img.width - sw) / 2;
    const sy = (img.height - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, ix, iy, iw, ih);
  } else {
    ctx.font = `92px ${FONT}`;
    ctx.fillText('🏰  🦒  🏖️  🎡', W / 2, iy + 210);
    ctx.fillStyle = '#5b6b9a';
    ctx.font = `700 30px ${FONT}`;
    ctx.fillText('3D 童话世界 · 自由行走探索', W / 2, iy + 290);
  }
  // 底部渐变 + 统计
  const g = ctx.createLinearGradient(0, iy + ih - 120, 0, iy + ih);
  g.addColorStop(0, 'rgba(30,24,60,0)');
  g.addColorStop(1, 'rgba(30,24,60,0.62)');
  ctx.fillStyle = g;
  ctx.fillRect(ix, iy + ih - 120, iw, 120);
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 28px ${FONT}`;
  ctx.fillText(`${items} 件可点物品 · ${npcs} 位人物 · ${words} 个单词`, W / 2, iy + ih - 34);
  ctx.restore();

  // 二维码卡片
  const qx = 70;
  const qy = 1052;
  const qw = W - 140;
  const qh = 316;
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  rr(ctx, qx, qy, qw, qh, 36);
  ctx.fill();
  drawQr(ctx, matrix, qx + 40, qy + 42, 232, { quiet: 2, radius: 16 });

  ctx.textAlign = 'left';
  ctx.fillStyle = '#4a3f7a';
  ctx.font = `900 40px ${FONT}`;
  ctx.fillText('扫码打开，和宝宝一起玩', qx + 316, qy + 108);
  ctx.fillStyle = '#7a7398';
  ctx.font = `700 28px ${FONT}`;
  ctx.fillText('手机 / 平板都能玩 · 免费 · 可离线', qx + 316, qy + 162);
  let host = url;
  try {
    const u = new URL(url);
    host = u.host + (u.pathname !== '/' ? u.pathname : '');
  } catch (e) { /* ignore */ }
  ctx.fillStyle = '#3f8fd8';
  ctx.font = `800 30px ${FONT}`;
  if (ctx.measureText(host).width > 560) ctx.font = `800 24px ${FONT}`;
  ctx.fillText(host, qx + 316, qy + 216);
  ctx.fillStyle = '#9a93b5';
  ctx.font = `700 24px ${FONT}`;
  ctx.fillText('点一点会说话的童话世界', qx + 316, qy + 262);

  // 页脚
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8a83a8';
  ctx.font = `700 24px ${FONT}`;
  ctx.fillText('🌈 童话英语乐园 · Fairy Word Land', W / 2, H - 34);
  return c;
}
