# 地图扩展说明（v2：室外 5 个新场地 + 室内 11 个房间）

> 本文档由 `node tools/gen-expansion-doc.mjs` 为 v2 历史快照（当时小屋 19.6×13.2m / 11 房间 / 150 件物品）；小屋在 v3.2 已扩容为 28×19m / 13 个房间 + 走廊 / 161 件物品，最新规模见 README 与 docs/INTERIORS.md；室外部分按源码生成。

## 一、前后对比

| 指标 | 扩展前 | 扩展后 | 变化 |
|---|---|---|---|
| 室外可活动半径 / 面积 | 42.5 m / 5,674 ㎡ | **54 m / 9,160 ㎡** | +27% / +61% |
| 室外场地 | 9 个 | **14 个**（+童话城堡 / 果园花园 / 动物乐园 / 阳光沙滩 / 玩具乐园） | +5 |
| 室外可点击物品 | 209（189 物品 + 20 人物） | **281**（257 物品 + 24 人物） | +72 |
| 室外单词 | 124 | **177** | +53 |
| 室内外框 / 面积 | 12.4 × 9.2 m / 114 ㎡ | **19.6 × 13.2 m / 258.7 ㎡** | +127% |
| 室内房间 | 7 个功能区 | **11 个房间**（+儿童房 / 洗衣房 / 阳台 / 衣帽间） | +4 |
| 室内物品 | 78 | **150** | +72 |
| 室内物品密度 | 0.68 件/㎡ | **0.58 件/㎡** | −15% |
| 室内落地碰撞家具 | 32（0.28 件/㎡） | **62（0.24 件/㎡）** | 密度 −15% |
| 室内单词 | 72（56 个室内独有） | **142** | +70 |
| 全站单词 | 180 | **312** | +132（室外 49 + 人物 4 + 室内 79） |
| 离线音频 | 726 条 / 约 8.9 MB | **1154 条 / 约 14.05 MB** | +428 条 |
| SW 首访预缓存 | 735 项 | **758 项**（核心 + 室外音频；室内 405 条首次进屋时按需/后台补齐） | 未进屋不下载室内音频 |

## 二、室外扩展（半径 42.5 → 54 m）

**布局思路**：老 9 个场地位置不动；新场地落在半径约 43 m 的外环四向（北/东/南/西）+ 东南内环补位 1 个；路网为“外环八段 + 四放射 + 两连接”（新增 14 段小路，宽 1.8–2.4 m）；每个新场地 1 个地标 + 2–3 个中型物件 + 小件成组，相邻场地用树带/花带隔开。

| 新场地 | 位置 (x,z) | 半径 | 物品数 | 新增单词 | 人物 |
|---|---|---|---|---|---|
| 童话城堡 | (0, -43) | 10.5m | 18 | castle（城堡）、tower（塔楼）、gate（大门）、flag（旗帜）、crown（王冠）、treasure（宝藏）、bridge（小桥）、carriage（马车）、unicorn（独角兽）、wand（魔法棒）、hot air balloon（热气球）、fireworks（烟花）（12） | 公主（princess） |
| 果园花园 | (43, 0) | 10m | 19 | pear（梨）、peach（桃子）、cherry（樱桃）、lemon（柠檬）、grape（葡萄）、tomato（西红柿）、corn（玉米）、potato（土豆）、sunflower（向日葵）、rose（玫瑰）、tulip（郁金香）、watering can（洒水壶）、scarecrow（稻草人）、well（水井）（14） | 园丁（gardener） |
| 动物乐园 | (0, 43) | 10.5m | 17 | giraffe（长颈鹿）、zebra（斑马）、hippo（河马）、kangaroo（袋鼠）、koala（考拉）、penguin（企鹅）、tiger（老虎）、camel（骆驼）、peacock（孔雀）、parrot（鹦鹉）（10） | 饲养员（zookeeper） |
| 阳光沙滩 | (-43, 0) | 10m | 15 | beach（沙滩）、lighthouse（灯塔）、surfboard（冲浪板）、sunglasses（太阳镜）、shell（贝壳）、starfish（海星）、crab（螃蟹）、seagull（海鸥）、spade（小铲子）（9） | 救生员（lifeguard） |
| 玩具乐园 | (11, 30) | 6.5m | 14 | puppet（手偶）、spinning top（陀螺）、yo-yo（悠悠球）、marble（弹珠）（4） | — |

**存量疏解**：野餐与玩具区从 32 件降到约 20 件——10 件玩具（泰迪熊/积木/娃娃/小鼓/机器人/拼图/火箭/书/气球/风筝）搬到玩具乐园，沙堡搬到阳光沙滩；其余老物品仅做少量位置微调（间距/不挡路），单词与存档不变。

**新增 4 位人物**：公主（童话城堡）、园丁（果园花园）、饲养员（动物乐园）、救生员（阳光沙滩），各 3 条独白 + 1 组问答，问答总数 24 组。

## 三、室内扩展（114 ㎡ → 258.7 ㎡，11 个房间）

**户型**：北排 主卧 / 儿童房 / 厨房 / 洗衣房；中排 客厅 / 餐厅 / 卫生间 / 书房；南排 阳台 / 玄关 / 衣帽间。入户门仍在南侧 x=1.3；15 个内部门洞 + 入户门，门洞净宽 1.4–1.8 m；室内寻路网格 0.25 m、膨胀 0.42 m；相机基础半径 8.8 / 竖屏 10.4、俯仰 0.66、缩放 0.5–1.3，仍夹在屋内；小地图覆盖 ±12.6 m。

| 房间 | 范围 x / z | 面积 | 物品 | 新增单词 |
|---|---|---|---|---|
| 主卧 | -14.0~-7.0 / -9.5~-1.5 | 56.0㎡ | 14 | dressing table（梳妆台）、stool（凳子）、pajamas（睡衣）、curtain（窗帘）、hanger（衣架）（5） |
| 儿童房（新） | -7.0~-1.0 / -9.5~-1.5 | 48.0㎡ | 11 | bunk bed（上下铺）、piggy bank（存钱罐）、night light（小夜灯）、easel（画架）（4） |
| 厨房 | -1.0~6.0 / -9.5~-1.5 | 56.0㎡ | 22 | dishwasher（洗碗机）、cutting board（菜板）、apron（围裙）、kitchen island（中岛台）、rice cooker（电饭煲）、blender（榨汁机）、oven（烤箱）、toaster（烤面包机）、ladle（汤勺）（9） |
| 洗衣房（新） | 6.0~10.0 / -9.5~-1.5 | 32.0㎡ | 8 | dryer（烘干机）、detergent（洗衣液）、mop（拖把）、drying rack（晾衣架）、ironing board（熨衣板）、iron（熨斗）、laundry basket（洗衣篮）（7） |
| 储藏室 | 10.0~14.0 / -9.5~-1.5 | 32.0㎡ | 6 | package（快递盒）、suitcase（行李箱）、vacuum cleaner（吸尘器）（3） |
| 走廊 | -14.0~14.0 / -1.5~0.7 | 61.6㎡ | 0 | （0） |
| 客厅 | -14.0~-3.0 / 0.7~5.7 | 55.0㎡ | 17 | vase（花瓶）、speaker（音箱）、cushion（抱枕）、floor lamp（落地灯）、robot vacuum（扫地机器人）、fish tank（鱼缸）、photo frame（相框）（7） |
| 餐厅 | -3.0~3.0 / 0.7~5.7 | 30.0㎡ | 16 | tablecloth（桌布）、placemat（餐垫）、fruit plate（果盘）、candle（蜡烛）、sideboard（餐边柜）、high chair（宝宝餐椅）（6） |
| 卫生间 | 3.0~8.0 / 0.7~5.7 | 25.0㎡ | 13 | shower（淋浴）、bath mat（浴垫）、shower curtain（浴帘）（3） |
| 书房 | 8.0~14.0 / 0.7~5.7 | 30.0㎡ | 12 | printer（打印机）、notebook（笔记本）、pen（钢笔）、pencil（铅笔）、eraser（橡皮）、ruler（尺子）、scissors（剪刀）、glue（胶水）、stapler（订书机）（9） |
| 阳台（新） | -14.0~-5.0 / 5.7~9.5 | 34.2㎡ | 10 | telescope（望远镜）、flower stand（花架）、rocking chair（摇椅）、cat bed（猫窝）、hammock（吊床）、wind chime（风铃）、birdcage（鸟笼）（7） |
| 玄关 | -5.0~2.0 / 5.7~9.5 | 26.6㎡ | 10 | mask（口罩）、shoe bench（换鞋凳）、raincoat（雨衣）、handbag（手提包）、package（快递盒）（5） |
| 衣帽间（新） | 2.0~8.0 / 5.7~9.5 | 22.8㎡ | 14 | clothes（衣服）、gloves（手套）、socks（袜子）、dress（连衣裙）、shirt（衬衫）、coat（外套）、pants（裤子）、scarf（围巾）、bathrobe（浴袍）、comb（梳子）、hair dryer（吹风机）、scale（体重秤）、suitcase（行李箱）、jewelry box（首饰盒）（14） |
| 游戏室 | 8.0~14.0 / 5.7~9.5 | 22.8㎡ | 8 | cushion（抱枕）、toy box（玩具箱）、rocking horse（摇摇马）（3） |

## 四、避免拥挤、改善分布的规则（已写入 `tools/audit-layout.mjs`）

**室外**
1. 单区上限：10 m 半径内 ≤ 22 件（玩具乐园 ≤ 14 件），核心 5 m 内 ≤ 10 件。
2. 最小间距：可点击物品中心距 ≥ 0.85 m（小件）；涉及碰撞半径 ≥ 0.6 的物品 ≥ 2.0 m；大件（碰撞半径 ≥ 1.5）≥ 2.5 m；人物与物品 ≥ 1.6 m；碰撞圆不重叠（含 0.25 m 余量）。
3. 增量只进新场地：老区只做搬移疏解、不往里加。
4. 所有场地与物品可达（NavGrid 1 m 网格 + BFS 校验）；主路中心线无大件阻挡（警告项）。
5. 任务只出当前场景词，新词按“离角色最近 6 个”打乱。

**室内**
1. 每间房密度 ≤ 0.9 件/㎡；整屋 ≤ 0.58 件/㎡；落地碰撞件 ≤ 0.24 件/㎡。
2. 每间保留无碰撞空地：客厅/儿童房/厨房 2.0 m、主卧/阳台 1.8 m、餐厅/玄关/衣帽间 1.6 m、书房 1.2 m、卫生间/洗衣房 1.0 m。
3. 门洞 ≥ 1.4 m 且两侧可通行；11 个房间从玄关出生点全部可达；每件物品附近有可达格（碰撞件 ≤ 碰撞半径+1.4 m，台面/挂墙件 ≤ 3.0 m）。
4. 物品不压墙、不越界；房间铺满外框且互不重叠。
5. 大件沿墙贴边，小件集中在台面组（厨房中岛、餐桌、书桌、茶几、洗手台、梳妆台）。

## 五、新增 132 个单词总表

| # | 单词 | 中文 | 音标 | 分类 | 出现位置 |
|---|---|---|---|---|---|
| 1 | castle | 城堡 | /ˈkæsəl/ | 家与家具 | 童话城堡 |
| 2 | tower | 塔楼 | /ˈtaʊər/ | 家与家具 | 童话城堡 |
| 3 | gate | 大门 | /ɡeɪt/ | 家与家具 | 童话城堡 |
| 4 | flag | 旗帜 | /flæɡ/ | 家与家具 | 童话城堡 |
| 5 | crown | 王冠 | /kraʊn/ | 玩具 | 童话城堡 |
| 6 | treasure | 宝藏 | /ˈtreʒər/ | 玩具 | 童话城堡 |
| 7 | bridge | 小桥 | /brɪdʒ/ | 家与家具 | 童话城堡 |
| 8 | carriage | 马车 | /ˈkærɪdʒ/ | 玩具 | 童话城堡 |
| 9 | unicorn | 独角兽 | /ˈjuːnɪkɔːrn/ | 玩具 | 童话城堡 |
| 10 | wand | 魔法棒 | /wɑːnd/ | 玩具 | 童话城堡 |
| 11 | hot air balloon | 热气球 | /ˌhɑːt er bəˈluːn/ | 玩具 | 童话城堡 |
| 12 | fireworks | 烟花 | /ˈfaɪərwɜːrks/ | 玩具 | 童话城堡 |
| 13 | princess | 公主 | /ˈprɪnses/ | 人物 | 童话城堡 |
| 14 | pear | 梨 | /per/ | 好吃的 | 果园花园 |
| 15 | peach | 桃子 | /piːtʃ/ | 好吃的 | 果园花园 |
| 16 | cherry | 樱桃 | /ˈtʃeri/ | 好吃的 | 果园花园 |
| 17 | lemon | 柠檬 | /ˈlemən/ | 好吃的 | 果园花园 |
| 18 | grape | 葡萄 | /ɡreɪp/ | 好吃的 | 果园花园 |
| 19 | tomato | 西红柿 | /təˈmeɪtoʊ/ | 好吃的 | 果园花园 |
| 20 | corn | 玉米 | /kɔːrn/ | 好吃的 | 果园花园 |
| 21 | potato | 土豆 | /pəˈteɪtoʊ/ | 好吃的 | 果园花园 |
| 22 | sunflower | 向日葵 | /ˈsʌnflaʊər/ | 大自然 | 果园花园 |
| 23 | rose | 玫瑰 | /roʊz/ | 大自然 | 果园花园 |
| 24 | tulip | 郁金香 | /ˈtuːlɪp/ | 大自然 | 果园花园 |
| 25 | watering can | 洒水壶 | /ˈwɔːtərɪŋ kæn/ | 家与家具 | 果园花园 |
| 26 | scarecrow | 稻草人 | /ˈskerkroʊ/ | 家与家具 | 果园花园 |
| 27 | well | 水井 | /wel/ | 家与家具 | 果园花园 |
| 28 | gardener | 园丁 | /ˈɡɑːrdənər/ | 人物 | 果园花园 |
| 29 | giraffe | 长颈鹿 | /dʒəˈræf/ | 小动物 | 动物乐园 |
| 30 | zebra | 斑马 | /ˈziːbrə/ | 小动物 | 动物乐园 |
| 31 | hippo | 河马 | /ˈhɪpoʊ/ | 小动物 | 动物乐园 |
| 32 | kangaroo | 袋鼠 | /ˌkæŋɡəˈruː/ | 小动物 | 动物乐园 |
| 33 | koala | 考拉 | /koʊˈɑːlə/ | 小动物 | 动物乐园 |
| 34 | penguin | 企鹅 | /ˈpeŋɡwɪn/ | 小动物 | 动物乐园 |
| 35 | tiger | 老虎 | /ˈtaɪɡər/ | 小动物 | 动物乐园 |
| 36 | camel | 骆驼 | /ˈkæməl/ | 小动物 | 动物乐园 |
| 37 | peacock | 孔雀 | /ˈpiːkɑːk/ | 小动物 | 动物乐园 |
| 38 | parrot | 鹦鹉 | /ˈpærət/ | 小动物 | 动物乐园 |
| 39 | zookeeper | 饲养员 | /ˈzuːkiːpər/ | 人物 | 动物乐园 |
| 40 | beach | 沙滩 | /biːtʃ/ | 大自然 | 阳光沙滩 |
| 41 | lighthouse | 灯塔 | /ˈlaɪthaʊs/ | 家与家具 | 阳光沙滩 |
| 42 | surfboard | 冲浪板 | /ˈsɜːrfbɔːrd/ | 玩具 | 阳光沙滩 |
| 43 | sunglasses | 太阳镜 | /ˈsʌnɡlæsɪz/ | 衣服 | 阳光沙滩 |
| 44 | shell | 贝壳 | /ʃel/ | 大自然 | 阳光沙滩 |
| 45 | starfish | 海星 | /ˈstɑːrfɪʃ/ | 小动物 | 阳光沙滩 |
| 46 | crab | 螃蟹 | /kræb/ | 小动物 | 阳光沙滩 |
| 47 | seagull | 海鸥 | /ˈsiːɡʌl/ | 小动物 | 阳光沙滩 |
| 48 | spade | 小铲子 | /speɪd/ | 玩具 | 阳光沙滩 |
| 49 | lifeguard | 救生员 | /ˈlaɪfɡɑːrd/ | 人物 | 阳光沙滩 |
| 50 | puppet | 手偶 | /ˈpʌpɪt/ | 玩具 | 玩具乐园 |
| 51 | spinning top | 陀螺 | /ˈspɪnɪŋ tɑːp/ | 玩具 | 玩具乐园 |
| 52 | yo-yo | 悠悠球 | /ˈjoʊjoʊ/ | 玩具 | 玩具乐园 |
| 53 | marble | 弹珠 | /ˈmɑːrbəl/ | 玩具 | 玩具乐园 |
| 54 | dressing table | 梳妆台 | /ˈdresɪŋ ˈteɪbəl/ | 卧室 | 主卧 |
| 55 | stool | 凳子 | /stuːl/ | 家具 | 主卧 |
| 56 | pajamas | 睡衣 | /pəˈdʒɑːməz/ | 衣服 | 主卧 |
| 57 | curtain | 窗帘 | /ˈkɜːrtən/ | 家与家具 | 主卧 |
| 58 | hanger | 衣架 | /ˈhæŋər/ | 衣服 | 主卧 |
| 59 | bunk bed | 上下铺 | /ˈbʌŋk bed/ | 卧室 | 儿童房 |
| 60 | piggy bank | 存钱罐 | /ˈpɪɡi bæŋk/ | 玩具 | 儿童房 |
| 61 | night light | 小夜灯 | /ˈnaɪt laɪt/ | 卧室 | 儿童房 |
| 62 | toy box | 玩具箱 | /ˈtɔɪ bɑːks/ | 玩具 | 游戏室 |
| 63 | rocking horse | 摇摇马 | /ˈrɑːkɪŋ hɔːrs/ | 玩具 | 游戏室 |
| 64 | easel | 画架 | /ˈiːzəl/ | 玩具 | 儿童房 |
| 65 | dishwasher | 洗碗机 | /ˈdɪʃwɑːʃər/ | 家电 | 厨房 |
| 66 | cutting board | 菜板 | /ˈkʌtɪŋ bɔːrd/ | 厨房 | 厨房 |
| 67 | apron | 围裙 | /ˈeɪprən/ | 衣服 | 厨房 |
| 68 | kitchen island | 中岛台 | /ˈkɪtʃɪn ˈaɪlənd/ | 家具 | 厨房 |
| 69 | rice cooker | 电饭煲 | /ˈraɪs ˈkʊkər/ | 家电 | 厨房 |
| 70 | blender | 榨汁机 | /ˈblendər/ | 家电 | 厨房 |
| 71 | oven | 烤箱 | /ˈʌvən/ | 家电 | 厨房 |
| 72 | toaster | 烤面包机 | /ˈtoʊstər/ | 家电 | 厨房 |
| 73 | ladle | 汤勺 | /ˈleɪdəl/ | 厨房 | 厨房 |
| 74 | dryer | 烘干机 | /ˈdraɪər/ | 家电 | 洗衣房 |
| 75 | detergent | 洗衣液 | /dɪˈtɜːrdʒənt/ | 家与家具 | 洗衣房 |
| 76 | mop | 拖把 | /mɑːp/ | 家与家具 | 洗衣房 |
| 77 | drying rack | 晾衣架 | /ˈdraɪɪŋ ræk/ | 家与家具 | 洗衣房 |
| 78 | ironing board | 熨衣板 | /ˈaɪərnɪŋ bɔːrd/ | 家与家具 | 洗衣房 |
| 79 | iron | 熨斗 | /ˈaɪərn/ | 家与家具 | 洗衣房 |
| 80 | laundry basket | 洗衣篮 | /ˈlɔːndri ˈbæskɪt/ | 家与家具 | 洗衣房 |
| 81 | vacuum cleaner | 吸尘器 | /ˈvækjuːm ˈkliːnər/ | 家与家具 | 储藏室 |
| 82 | vase | 花瓶 | /veɪs/ | 家与家具 | 客厅 |
| 83 | speaker | 音箱 | /ˈspiːkər/ | 家电 | 客厅 |
| 84 | cushion | 抱枕 | /ˈkʊʃən/ | 家具 | 客厅 / 游戏室 |
| 85 | floor lamp | 落地灯 | /ˈflɔːr læmp/ | 家具 | 客厅 |
| 86 | robot vacuum | 扫地机器人 | /ˈroʊbɑːt ˈvækjuːm/ | 家电 | 客厅 |
| 87 | fish tank | 鱼缸 | /ˈfɪʃ tæŋk/ | 家与家具 | 客厅 |
| 88 | photo frame | 相框 | /ˈfoʊtoʊ freɪm/ | 家与家具 | 客厅 |
| 89 | tablecloth | 桌布 | /ˈteɪbəlklɔːθ/ | 家与家具 | 餐厅 |
| 90 | placemat | 餐垫 | /ˈpleɪsmæt/ | 厨房 | 餐厅 |
| 91 | fruit plate | 果盘 | /ˈfruːt pleɪt/ | 厨房 | 餐厅 |
| 92 | candle | 蜡烛 | /ˈkændəl/ | 家与家具 | 餐厅 |
| 93 | sideboard | 餐边柜 | /ˈsaɪdbɔːrd/ | 家具 | 餐厅 |
| 94 | high chair | 宝宝餐椅 | /ˈhaɪ tʃer/ | 家具 | 餐厅 |
| 95 | shower | 淋浴 | /ˈʃaʊər/ | 卫浴 | 卫生间 |
| 96 | bath mat | 浴垫 | /ˈbæθ mæt/ | 卫浴 | 卫生间 |
| 97 | shower curtain | 浴帘 | /ˈʃaʊər ˈkɜːrtən/ | 卫浴 | 卫生间 |
| 98 | printer | 打印机 | /ˈprɪntər/ | 家电 | 书房 |
| 99 | notebook | 笔记本 | /ˈnoʊtbʊk/ | 玩具 | 书房 |
| 100 | pen | 钢笔 | /pen/ | 玩具 | 书房 |
| 101 | pencil | 铅笔 | /ˈpensəl/ | 玩具 | 书房 |
| 102 | eraser | 橡皮 | /ɪˈreɪsər/ | 玩具 | 书房 |
| 103 | ruler | 尺子 | /ˈruːlər/ | 玩具 | 书房 |
| 104 | scissors | 剪刀 | /ˈsɪzərz/ | 玩具 | 书房 |
| 105 | glue | 胶水 | /ɡluː/ | 玩具 | 书房 |
| 106 | stapler | 订书机 | /ˈsteɪplər/ | 玩具 | 书房 |
| 107 | mask | 口罩 | /mæsk/ | 家与家具 | 玄关 |
| 108 | shoe bench | 换鞋凳 | /ˈʃuː bentʃ/ | 家具 | 玄关 |
| 109 | raincoat | 雨衣 | /ˈreɪnkoʊt/ | 衣服 | 玄关 |
| 110 | handbag | 手提包 | /ˈhændbæɡ/ | 衣服 | 玄关 |
| 111 | package | 快递盒 | /ˈpækɪdʒ/ | 家与家具 | 储藏室 / 玄关 |
| 112 | telescope | 望远镜 | /ˈtelɪskoʊp/ | 玩具 | 阳台 |
| 113 | flower stand | 花架 | /ˈflaʊər stænd/ | 家与家具 | 阳台 |
| 114 | rocking chair | 摇椅 | /ˈrɑːkɪŋ tʃer/ | 家具 | 阳台 |
| 115 | cat bed | 猫窝 | /ˈkæt bed/ | 家与家具 | 阳台 |
| 116 | hammock | 吊床 | /ˈhæmək/ | 玩具 | 阳台 |
| 117 | wind chime | 风铃 | /ˈwɪnd tʃaɪm/ | 家与家具 | 阳台 |
| 118 | birdcage | 鸟笼 | /ˈbɜːrdkeɪdʒ/ | 家与家具 | 阳台 |
| 119 | clothes | 衣服 | /kloʊðz/ | 衣服 | 衣帽间 |
| 120 | gloves | 手套 | /ɡlʌvz/ | 衣服 | 衣帽间 |
| 121 | socks | 袜子 | /sɑːks/ | 衣服 | 衣帽间 |
| 122 | dress | 连衣裙 | /dres/ | 衣服 | 衣帽间 |
| 123 | shirt | 衬衫 | /ʃɜːrt/ | 衣服 | 衣帽间 |
| 124 | coat | 外套 | /koʊt/ | 衣服 | 衣帽间 |
| 125 | pants | 裤子 | /pænts/ | 衣服 | 衣帽间 |
| 126 | scarf | 围巾 | /skɑːrf/ | 衣服 | 衣帽间 |
| 127 | bathrobe | 浴袍 | /ˈbæθroʊb/ | 衣服 | 衣帽间 |
| 128 | comb | 梳子 | /koʊm/ | 卫浴 | 衣帽间 |
| 129 | hair dryer | 吹风机 | /ˈher draɪər/ | 家电 | 衣帽间 |
| 130 | scale | 体重秤 | /skeɪl/ | 卫浴 | 衣帽间 |
| 131 | suitcase | 行李箱 | /ˈsuːtkeɪs/ | 家与家具 | 储藏室 / 衣帽间 |
| 132 | jewelry box | 首饰盒 | /ˈdʒuːəlri bɑːks/ | 衣服 | 衣帽间 |

## 六、音频与 Service Worker 分桶

- 新增音频 428 条：单词 132×3（慢速 / 正常语速 / Find the…）+ 新人物对话 12 条 + 新问答 4 组×5 条 = 428 条；总音频 1154 条、约 14.05 MB（v2 时）。
- `assets/audio/manifest.json` 增加 `indoorWords`（135 个室内独有词）。`build.mjs` 生成 `sw.js` 时把音频分为 `PRECACHE`（核心 9 项 + 室外音频 749 条 = 758 项，首访安装）与 `LAZY`（室内 135 词×3 = 405 条）。
- 室内音频：首次请求时缓存优先、未命中走网络并写入缓存；**只在页面进入室内时**向 SW 发 `WARM_INDOOR` 后台补齐（首访未进屋不下载室内音频，首访体积保持约 9.5MB）。离线且未缓存时仍走“内置音频包 → 原生 TTS → Web Speech”三级回退。
- 打包脚本 `tools/pack.py` 同时打包 `PRECACHE` 与 `LAZY`（共 1169 个文件、1154 条音频、约 11.8 MB），直接上传 zip 也能离线播放室内音频。

## 七、验证与截图

- 布局审计：`node tools/audit-layout.mjs` —— 16/16 通过（详见 `docs/audit-layout-report.md`）。
- 新增测试：`node tools/p5.mjs` —— 29/29 通过（规模/5 新场地可达/新词音频/新人物对话/新场地与 11 房间点读/小地图/任务出题/进出屋/SW 分桶）。
- 回归测试：interact 38/38、p0 20/20、p1 29/29、p2 30/30、p3 14/14、p4 17/17、p5 39/39、p6 20/20、update 7/7、verify-zip OK（1169 文件 / 约 11.8 MB）。
- 截图：`docs/images/exp-castle.png`、`exp-orchard.png`、`exp-zoo.png`、`exp-beach.png`、`exp-toys.png`、`exp-minimap-overview.png`、`exp-home-overview.png`、`exp-home-north.png`、`exp-home-living.png`、`exp-home-south.png`、`exp-home-east.png`。
