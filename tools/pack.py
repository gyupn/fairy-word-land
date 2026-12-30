# -*- coding: utf-8 -*-
"""打包上传包：python tools/pack.py
先运行 `node build.mjs` 生成最新的 assets/app.js 与 sw.js，
再按 sw.js 的预缓存清单（PRECACHE）+ sw.js 本身打包成 fairy-word-land-pwa.zip。
zip 顶层即站点根目录，可直接拖到 Cloudflare Pages / Netlify 等静态托管。
"""
import io
import json
import os
import re
import sys
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

sw = io.open('sw.js', encoding='utf-8').read()
precache = json.loads(re.search(r'const PRECACHE = (\[.*?\]);', sw, re.S).group(1))
# 室内按需音频（首访不预缓存，但必须随包上传，进入室内后按需/后台补齐）
lazy_m = re.search(r'const LAZY = (\[.*?\]);', sw, re.S)
lazy = json.loads(lazy_m.group(1)) if lazy_m else []
# sw.js + 版本清单 + Cloudflare Pages 缓存头配置（如存在）一并打包
extra = [f for f in ['sw.js', 'version.json', '_headers'] if os.path.isfile(f)]
files = sorted(set([p[2:] if p.startswith('./') else p for p in precache] + [p[2:] if p.startswith('./') else p for p in lazy] + extra))
missing = [f for f in files if not os.path.isfile(f)]
if missing:
    sys.exit('缺少文件：%r' % missing[:10])

out = 'fairy-word-land-pwa.zip'
if os.path.exists(out):
    os.remove(out)
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for f in files:
        z.write(f, f.replace('\\', '/'))
mp3 = sum(1 for f in files if f.startswith('assets/audio/') and f.endswith('.mp3'))
print('打包完成：%d 个文件（其中音频 %d 条）-> %s（%.2f MB）' % (len(files), mp3, out, os.path.getsize(out) / 1024 / 1024))
