# -*- coding: utf-8 -*-
"""生成 PWA 图标：icon-512 / icon-192 / icon-maskable-512 / apple-touch-icon"""
import io
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'icons')
os.makedirs(OUT, exist_ok=True)
FONT = 'C:/Windows/Fonts/arialbd.ttf'


def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def draw_icon(size, maskable=False):
    S = 1024  # 先画大图再缩放，边缘更平滑
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    px = img.load()
    top = (111, 198, 255)
    bottom = (255, 224, 241)
    for y in range(S):
        c = lerp(top, bottom, y / (S - 1))
        for x in range(S):
            px[x, y] = (c[0], c[1], c[2], 255)
    d = ImageDraw.Draw(img, 'RGBA')

    # 内容缩放（maskable 留安全边距）
    k = 0.76 if maskable else 1.0
    off = (1 - k) * S / 2

    def T(v):
        return off + v * k

    # 太阳（左上）：黄色圆 + 8 道短光芒
    import math
    sx, sy, sr = T(190), T(180), 58 * k
    for i in range(8):
        ang = i * math.pi / 4 + 0.2
        x1, y1 = sx + math.cos(ang) * sr * 1.22, sy + math.sin(ang) * sr * 1.22
        x2, y2 = sx + math.cos(ang) * sr * 1.62, sy + math.sin(ang) * sr * 1.62
        d.line([x1, y1, x2, y2], fill=(255, 214, 102, 255), width=int(18 * k))
    d.ellipse([sx - sr, sy - sr, sx + sr, sy + sr], fill=(255, 209, 102, 255))
    d.ellipse([sx - sr * 0.66, sy - sr * 0.66, sx + sr * 0.66, sy + sr * 0.66], fill=(255, 233, 160, 255))

    # 彩虹
    cx, cy = T(512), T(600)
    cols = [(255, 107, 107), (255, 166, 77), (255, 209, 102), (125, 216, 125), (91, 200, 240), (179, 157, 219)]
    for i, col in enumerate(cols):
        r = (360 - i * 44) * k
        w = int(46 * k) + 2
        d.arc([cx - r, cy - r, cx + r, cy + r], start=180, end=360, fill=col + (255,), width=w)

    # 云朵（彩虹两端各一朵 + 中间底部）
    def cloud(x, y, s, alpha=255):
        col = (255, 255, 255, alpha)
        d.ellipse([x - 80 * s, y - 46 * s, x + 20 * s, y + 46 * s], fill=col)
        d.ellipse([x - 30 * s, y - 76 * s, x + 80 * s, y + 40 * s], fill=col)
        d.ellipse([x + 20 * s, y - 36 * s, x + 100 * s, y + 44 * s], fill=col)
        d.rounded_rectangle([x - 84 * s, y - 6 * s, x + 104 * s, y + 48 * s], radius=26 * s, fill=col)

    cloud(T(512), T(560), 1.25 * k)
    cloud(T(212), T(604), 0.62 * k)
    cloud(T(812), T(604), 0.62 * k)

    # 大树（云朵前方）
    tx, ty = T(512), T(520)
    d.rounded_rectangle([tx - 26 * k, ty + 96 * k, tx + 26 * k, ty + 214 * k], radius=14 * k, fill=(176, 122, 79, 255))
    for (dx, dy, r, col) in [(-58, 40, 92, (111, 207, 106)), (58, 40, 92, (87, 187, 99)), (0, -30, 108, (116, 207, 106)), (0, 56, 84, (150, 221, 114))]:
        rr = r * k
        d.ellipse([tx + dx * k - rr, ty + dy * k - rr, tx + dx * k + rr, ty + dy * k + rr], fill=col + (255,))

    # 字母 ABC
    font = ImageFont.truetype(FONT, int(148 * k))
    text = 'ABC'
    bbox = d.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    tx2 = (S - tw) / 2 - bbox[0]
    ty2 = T(820) - th / 2 - bbox[1]
    # 阴影 + 描边
    for ox, oy in [(0, 8 * k), (0, 6 * k), (0, 4 * k)]:
        d.text((tx2 + ox, ty2 + oy), text, font=font, fill=(74, 63, 122, 90))
    d.text((tx2, ty2), text, font=font, fill=(74, 63, 122, 255), stroke_width=int(10 * k), stroke_fill=(255, 255, 255, 255))
    d.text((tx2, ty2), text, font=font, fill=(255, 138, 91, 255), stroke_width=int(4 * k), stroke_fill=(255, 255, 255, 255))

    img = img.resize((size, size), Image.LANCZOS)
    if not maskable:
        # 圆角裁切
        mask = Image.new('L', (size, size), 0)
        md = ImageDraw.Draw(mask)
        md.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 0.22), fill=255)
        out = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        out.paste(img, (0, 0), mask)
        return out
    return img.convert('RGB')


draw_icon(512).save(os.path.join(OUT, 'icon-512.png'))
draw_icon(192).save(os.path.join(OUT, 'icon-192.png'))
draw_icon(512, maskable=True).save(os.path.join(OUT, 'icon-maskable-512.png'))
draw_icon(180, maskable=True).save(os.path.join(OUT, 'apple-touch-icon.png'))
print('icons ok')
