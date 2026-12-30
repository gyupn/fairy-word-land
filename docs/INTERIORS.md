# 室内探索扩展说明（v3：可进入的商店与城堡）

> 本文档由 `node tools/gen-interiors-doc.mjs` 根据源码数据自动生成，数字与代码保持一致。

## 一、概览

| 指标 | 数值 |
|---|---|
| 可进入室内场景 | **3**（温馨小屋 / 童话杂货铺 / 童话城堡） |
| 室内区域总数 | **20**（小屋 11 + 商店 3 + 城堡 6） |
| 室内物品总数 | **256**（小屋 150 + 商店 41 + 城堡 65） |
| 全站单词 | **337**（其中室内独有词 160） |
| 本次新增单词 | **25**（商店 14 + 城堡 11） |
| 离线音频 | **1229 条**（约 14.84 MB；新增 75 条） |
| SW 首访预缓存 | **761 项**（核心 + 室外音频，不变） |
| 室内按需音频（LAZY） | **480 条**，按场景分桶：小屋 405 / 商店 42 / 城堡 33 |
| 新词音频生成 | 每个新词 3 条（慢速 / 正常语速 / Find the …） |

### 传送门（室外建筑门口）

| 建筑 | 场景 | 按钮文案 | 门口坐标 | 说明 |
|---|---|---|---|---|
| 房子（house） | `home` | 进小屋 | (16.9, -0.88) | 半径 2.8m，点建筑本体或按钮进入，出门恢复原位置 |
| 商店（shop） | `shop` | 进商店 | (-30.08, 16.04) | 半径 2.8m，点建筑本体或按钮进入，出门恢复原位置 |
| 城堡（castle） | `castle` | 进城堡 | (0, -42.8) | 半径 2.8m，点建筑本体或按钮进入，出门恢复原位置 |

## 二、商店：童话杂货铺

对应室外小镇的商店（`shop`），南门进出；3 个区域：营业厅、仓库、收银角。

- 尺寸：**12 × 8 m**（96 ㎡）；墙高 2.3m；寻路网格 0.25m、膨胀 0.42m
- 区域（3）：营业厅 36㎡ / 仓库 28㎡ / 收银角 32㎡
- 物品：**41 件**（落地碰撞 20 件）；词：35 个（其中新词 14 个）
- 相机：半径 7.6/9、俯仰 0.66（0.45–1.05）、缩放 0.55–1.3
- 小地图：覆盖 ±8.6m、雷达 5.8m、全图 8.2m；灯光 3 盏
- 出生点：(0, 3)；入户门：(0, 4)，出门按钮「出商店」

### 区域与物品

| 区域 | 面积 | 物品数 | 物品（词） |
|---|---|---|---|
| 营业厅 | 36㎡ | 28 | shelf、candy、chocolate、chips、lollipop、fridge、yogurt、milk、juice、ice cream、apple、banana、orange、ball、doll、teddy bear、blocks、balloon、notebook、pencil、crayon、sticker、book、cart、plant、doormat、door |
| 仓库 | 28㎡ | 5 | shelf、box、basket |
| 收银角 | 32㎡ | 8 | counter、money、coin、bag、tissue、clock、shelf、box |

### 物品清单（按区域）

**营业厅**（28 件）

| 单词 | 中文 | 图标 | 新词 |
|---|---|---|---|
| shelf | 货架 | 🗄️ | 复用 |
| shelf | 货架 | 🗄️ | 复用 |
| candy | 糖果 | 🍬 | ★ 新 |
| chocolate | 巧克力 | 🍫 | ★ 新 |
| chips | 薯片 | 🍟 | ★ 新 |
| lollipop | 棒棒糖 | 🍭 | ★ 新 |
| fridge | 冰箱 | 🧊 | 复用 |
| yogurt | 酸奶 | 🍧 | ★ 新 |
| milk | 牛奶 | 🥛 | 复用 |
| juice | 果汁 | 🧃 | 复用 |
| ice cream | 冰淇淋 | 🍦 | 复用 |
| apple | 苹果 | 🍎 | 复用 |
| banana | 香蕉 | 🍌 | 复用 |
| orange | 橙子 | 🍊 | 复用 |
| ball | 皮球 | ⚽ | 复用 |
| doll | 娃娃 | 🪆 | 复用 |
| teddy bear | 泰迪熊 | 🧸 | 复用 |
| blocks | 积木 | 🧱 | 复用 |
| balloon | 气球 | 🎈 | 复用 |
| notebook | 笔记本 | 📒 | 复用 |
| pencil | 铅笔 | ✏️ | 复用 |
| crayon | 蜡笔 | 🖍️ | ★ 新 |
| sticker | 贴纸 | ✨ | ★ 新 |
| book | 书 | 📚 | 复用 |
| cart | 购物车 | 🛒 | ★ 新 |
| plant | 盆栽 | 🌿 | 复用 |
| doormat | 门垫 | 🟫 | 复用 |
| door | 门 | 🚪 | 复用 |

**仓库**（5 件）

| 单词 | 中文 | 图标 | 新词 |
|---|---|---|---|
| shelf | 货架 | 🗄️ | 复用 |
| box | 盒子 | 📦 | ★ 新 |
| box | 盒子 | 📦 | ★ 新 |
| box | 盒子 | 📦 | ★ 新 |
| basket | 篮子 | 🧺 | 复用 |

**收银角**（8 件）

| 单词 | 中文 | 图标 | 新词 |
|---|---|---|---|
| counter | 收银台 | 🧾 | ★ 新 |
| money | 钱 | 💵 | ★ 新 |
| coin | 硬币 | 🪙 | ★ 新 |
| bag | 购物袋 | 🛍️ | ★ 新 |
| tissue | 纸巾 | 📄 | ★ 新 |
| clock | 时钟 | 🕰️ | 复用 |
| shelf | 货架 | 🗄️ | 复用 |
| box | 盒子 | 📦 | ★ 新 |

## 三、城堡：童话城堡一层

对应室外童话城堡（`castle`），南门进入门厅；6 个房间：门厅、王座厅、宴会厅、守卫室、藏宝室、公主房。

- 尺寸：**20 × 14 m**（280 ㎡）；墙高 2.5m；寻路网格 0.25m、膨胀 0.42m
- 区域（6）：门厅 72㎡ / 王座厅 40㎡ / 宴会厅 42㎡ / 守卫室 42㎡ / 藏宝室 42㎡ / 公主房 42㎡
- 物品：**65 件**（落地碰撞 36 件）；词：45 个（其中新词 11 个）
- 相机：半径 9.6/11.2、俯仰 0.68（0.45–1.08）、缩放 0.5–1.35
- 小地图：覆盖 ±13.4m、雷达 8.8m、全图 12.6m；灯光 5 盏
- 出生点：(0, 5.8)；入户门：(0, 7)，出门按钮「出城堡」

### 区域与物品

| 区域 | 面积 | 物品数 | 物品（词） |
|---|---|---|---|
| 门厅 | 72㎡ | 12 | carpet、knight、flag、lamp、plant、vase、bench、doormat、door |
| 王座厅 | 40㎡ | 9 | throne、king、queen、crown、globe、clock、picture、vase、carpet |
| 宴会厅 | 42㎡ | 15 | table、chair、cake、apple、banana、orange、plate、cup、spoon、candle、vase、picture |
| 守卫室 | 42㎡ | 8 | sword、shield、knight、flag、key、map、lamp、bench |
| 藏宝室 | 42㎡ | 9 | treasure、gold、gem、coin、dragon、map、key、book、vase |
| 公主房 | 42㎡ | 12 | bed、pillow、blanket、mirror、dress、jewelry box、doll、teddy bear、prince、crown、chair、carpet |

### 物品清单（按区域）

**门厅**（12 件）

| 单词 | 中文 | 图标 | 新词 |
|---|---|---|---|
| carpet | 红毯 | 🟥 | 复用 |
| carpet | 红毯 | 🟥 | 复用 |
| knight | 骑士 | ⚔️ | ★ 新 |
| flag | 旗帜 | 🚩 | 复用 |
| flag | 旗帜 | 🚩 | 复用 |
| lamp | 路灯 | 💡 | 复用 |
| lamp | 路灯 | 💡 | 复用 |
| plant | 盆栽 | 🌿 | 复用 |
| vase | 花瓶 | 🏺 | 复用 |
| bench | 长椅 | 🪑 | 复用 |
| doormat | 门垫 | 🟫 | 复用 |
| door | 门 | 🚪 | 复用 |

**王座厅**（9 件）

| 单词 | 中文 | 图标 | 新词 |
|---|---|---|---|
| throne | 王座 | 🪑 | ★ 新 |
| king | 国王 | 🤴 | ★ 新 |
| queen | 王后 | 👸 | ★ 新 |
| crown | 王冠 | 👑 | 复用 |
| globe | 地球仪 | 🌍 | 复用 |
| clock | 时钟 | 🕰️ | 复用 |
| picture | 画 | 🖼️ | 复用 |
| vase | 花瓶 | 🏺 | 复用 |
| carpet | 红毯 | 🟥 | 复用 |

**宴会厅**（15 件）

| 单词 | 中文 | 图标 | 新词 |
|---|---|---|---|
| table | 桌子 | 🪵 | 复用 |
| chair | 椅子 | 🪑 | 复用 |
| chair | 椅子 | 🪑 | 复用 |
| chair | 椅子 | 🪑 | 复用 |
| chair | 椅子 | 🪑 | 复用 |
| cake | 蛋糕 | 🎂 | 复用 |
| apple | 苹果 | 🍎 | 复用 |
| banana | 香蕉 | 🍌 | 复用 |
| orange | 橙子 | 🍊 | 复用 |
| plate | 盘子 | 🍽️ | 复用 |
| cup | 杯子 | 🥤 | 复用 |
| spoon | 勺子 | 🥄 | 复用 |
| candle | 蜡烛 | 🕯️ | 复用 |
| vase | 花瓶 | 🏺 | 复用 |
| picture | 画 | 🖼️ | 复用 |

**守卫室**（8 件）

| 单词 | 中文 | 图标 | 新词 |
|---|---|---|---|
| sword | 剑 | 🗡️ | ★ 新 |
| shield | 盾牌 | 🛡️ | ★ 新 |
| knight | 骑士 | ⚔️ | ★ 新 |
| flag | 旗帜 | 🚩 | 复用 |
| key | 钥匙 | 🔑 | 复用 |
| map | 地图 | 🗺️ | ★ 新 |
| lamp | 路灯 | 💡 | 复用 |
| bench | 长椅 | 🪑 | 复用 |

**藏宝室**（9 件）

| 单词 | 中文 | 图标 | 新词 |
|---|---|---|---|
| treasure | 宝箱 | 💰 | 复用 |
| gold | 金子 | 🥇 | ★ 新 |
| gem | 宝石 | 💎 | ★ 新 |
| coin | 硬币 | 🪙 | 复用 |
| dragon | 龙 | 🐉 | ★ 新 |
| map | 地图 | 🗺️ | ★ 新 |
| key | 钥匙 | 🔑 | 复用 |
| book | 书 | 📚 | 复用 |
| vase | 花瓶 | 🏺 | 复用 |

**公主房**（12 件）

| 单词 | 中文 | 图标 | 新词 |
|---|---|---|---|
| bed | 床 | 🛏️ | 复用 |
| pillow | 枕头 | 🛌 | 复用 |
| blanket | 被子 | 💤 | 复用 |
| mirror | 镜子 | 🪞 | 复用 |
| dress | 连衣裙 | 👘 | 复用 |
| jewelry box | 首饰盒 | 💍 | 复用 |
| doll | 娃娃 | 🪆 | 复用 |
| teddy bear | 泰迪熊 | 🧸 | 复用 |
| prince | 王子 | 🫅 | ★ 新 |
| crown | 王冠 | 👑 | 复用 |
| chair | 椅子 | 🪑 | 复用 |
| carpet | 红毯 | 🟥 | 复用 |

## 四、新增单词表（25 个）

| # | 单词 | 中文 | 音标 | 分类 | 场景 |
|---|---|---|---|---|---|
| 1 | candy | 糖果 | /ˈkændi/ | food | 商店 |
| 2 | chocolate | 巧克力 | /ˈtʃɑːklət/ | food | 商店 |
| 3 | chips | 薯片 | /tʃɪps/ | food | 商店 |
| 4 | lollipop | 棒棒糖 | /ˈlɑːlipɑːp/ | food | 商店 |
| 5 | yogurt | 酸奶 | /ˈjoʊɡərt/ | food | 商店 |
| 6 | crayon | 蜡笔 | /ˈkreɪən/ | toy | 商店 |
| 7 | sticker | 贴纸 | /ˈstɪkər/ | toy | 商店 |
| 8 | cart | 购物车 | /kɑːrt/ | home | 商店 |
| 9 | counter | 收银台 | /ˈkaʊntər/ | furniture | 商店 |
| 10 | money | 钱 | /ˈmʌni/ | home | 商店 |
| 11 | coin | 硬币 | /kɔɪn/ | home | 商店 |
| 12 | bag | 购物袋 | /bæɡ/ | home | 商店 |
| 13 | tissue | 纸巾 | /ˈtɪʃuː/ | home | 商店 |
| 14 | box | 盒子 | /bɑːks/ | home | 商店 |
| 15 | knight | 骑士 | /naɪt/ | people | 城堡 |
| 16 | throne | 王座 | /θroʊn/ | furniture | 城堡 |
| 17 | king | 国王 | /kɪŋ/ | people | 城堡 |
| 18 | queen | 王后 | /kwiːn/ | people | 城堡 |
| 19 | sword | 剑 | /sɔːrd/ | home | 城堡 |
| 20 | shield | 盾牌 | /ʃiːld/ | home | 城堡 |
| 21 | map | 地图 | /mæp/ | home | 城堡 |
| 22 | gold | 金子 | /ɡoʊld/ | home | 城堡 |
| 23 | gem | 宝石 | /dʒem/ | home | 城堡 |
| 24 | dragon | 龙 | /ˈdræɡən/ | animal | 城堡 |
| 25 | prince | 王子 | /prɪns/ | people | 城堡 |

## 五、音频与缓存

- 全站音频 **1229 条**（337 词 × 3 + 72 条对话 + 26 个字母 + 24 组问答 × 5），约 14.84 MB；新增 75 条（25 个新词 × 慢速 / 正常 / Find the …）。
- `assets/audio/manifest.json` 升级为 **v4**：新增 `indoorByScene`（home 135 / shop 14 / castle 11），`indoorWords` 共 160 个。
- `sw.js`：`PRECACHE` 761 项（不变）、`LAZY` 480 条、`LAZY_BY_SCENE`（home 405 / shop 42 / castle 33）。进入某室内时页面发送 `WARM_INDOOR { scene }`，SW 只补齐该场景的音频（未进入不下载）。
- 部署包：`npm run pack` → 1244 个文件 / 12.30 MB（含全部 LAZY 音频）。

## 六、验证

- 布局审计 `node tools/audit-layout.mjs`：29 项（3 个室内布局各 6 项 + 室外 6 项 + 数据 5 项），通过 28 / 失败 0 / 警告 1（历史 emoji 重复）。
- `node tools/p7.mjs`：21 项（传送门与文案、商店/城堡进出与位置恢复、房间与物品、新词点读、按场景任务与副标题、寻路、小地图、场景缓存复用、音标、无页面错误）。
- 全量回归：p0 20 / p1 29 / p2 30 / p3 14 / p4 17 / p5 39 / p6 20 / interact 38 / update 7 / verify-zip OK。
