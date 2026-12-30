# 布局审计报告

> 由 `node tools/audit-layout.mjs` 自动生成，请勿手改。

## 规模指标

| 指标 | 数值 | 说明 |
|---|---|---|
| 室外可点击物品 | 281 | 257 物品 + 24 人物 |
| 室外单词 | 177 | 257 物品 / 24 人物 |
| 室外可活动半径 | 54 | 米 |
| 室外面积 | 9161 | ㎡ |
| 单区物品数（densityR 内） | 中央广场:11(核心6) 北侧森林:20(核心6) 农场:22(核心9) 池塘:13(核心7) 野餐草坪:21(核心10) 小镇:22(核心6) 游乐场:20(核心7) 露营区:17(核心9) 运动场:10(核心4) 童话城堡:17(核心4) 果园花园:19(核心10) 动物乐园:17(核心7) 阳光沙滩:15(核心7) 玩具乐园:14(核心9) |  |
| 室内尺寸 | 19.6×13.2 | 面积 258.72 ㎡ |
| 室内房间数 | 11 | 主卧 / 儿童房 / 厨房 / 洗衣房 / 客厅 / 餐厅 / 卫生间 / 书房 / 阳台 / 玄关 / 衣帽间 |
| 室内物品数 | 150 | 落地碰撞 62 件（65 个碰撞圆） |
| 室内单词 | 142 |  |
| 室内物品密度 | 0.58 | 件/㎡（上限 0.58） |
| 室内碰撞件密度 | 0.24 | 件/㎡（上限 0.24） |
| 每间空地检查 | 主卧:✓1.8m 儿童房:✓2m 厨房:✓2m 洗衣房:✓1m 客厅:✓2m 餐厅:✓1.6m 卫生间:✓1m 书房:✓1.2m 阳台:✓1.8m 玄关:✓1.6m 衣帽间:✓1.6m |  |
| 全站单词总数 | 312 | 室外 177 + 室内独有 135 |
| 室内新词（相对室外） | 135 |  |
| 离线音频条数 | 1154 |  |

## 校验结果

| 结果 | 分组 | 项目 | 说明 |
|---|---|---|---|
| PASS | 室外 | O1 边界内 | 全部在 53.75m 内 |
| PASS | 室外 | O2 最小间距与碰撞不重叠 | 通过 |
| PASS | 室外 | O3 单区密度上限 | 中央广场:11(核心6) / 北侧森林:20(核心6) / 农场:22(核心9) / 池塘:13(核心7) / 野餐草坪:21(核心10) / 小镇:22(核心6) / 游乐场:20(核心7) / 露营区:17(核心9) / 运动场:10(核心4) / 童话城堡:17(核心4) / 果园花园:19(核心10) / 动物乐园:17(核心7) / 阳光沙滩:15(核心7) / 玩具乐园:14(核心9) |
| PASS | 室外 | O4 所有场地与物品可达 | 通过 |
| PASS | 室外 | O5 主路中心线无大件阻挡（警告） | 通过 |
| PASS | 室外 | O6 入户门传送门可达 | 门(16.9,-0.88) |
| PASS | 室内 | I1 房间铺满外框且互不重叠 | 11 间共 258.72㎡ |
| PASS | 室内 | I2 物品都在房间内且不压墙 | 通过 |
| PASS | 室内 | I3 所有房间与物品可达 | 通过 |
| PASS | 室内 | I4 门洞净宽 ≥1.4m 且两侧可通行 | 16 个门洞 |
| PASS | 室内 | I5 密度上限 | 整屋 0.58 件/㎡，碰撞件 0.24 件/㎡ |
| PASS | 室内 | I6 每间保留无碰撞空地 | 主卧:✓1.8m 儿童房:✓2m 厨房:✓2m 洗衣房:✓1m 客厅:✓2m 餐厅:✓1.6m 卫生间:✓1m 书房:✓1.2m 阳台:✓1.8m 玄关:✓1.6m 衣帽间:✓1.6m |
| PASS | 数据 | D1 音标覆盖全部单词且无多余 | 312 条 |
| PASS | 数据 | D2 每位人物 3 条独白 + 1 组问答 | 24 位人物 |
| PASS | 数据 | D3 音频清单齐全且文件存在 | 1154 条音频 |
| PASS | 数据 | D4 分类合法且物品 id 唯一 | 通过 |
| WARN | 数据 | D5 单词表情符号重复检查（警告） | 25 组：🪑 bench/chair；💡 lamp/table lamp；🪵 fence/table/log/cutting board/kitchen island；📮 mailbox/postman；🧹 broom/mop/vacuum cleaner；🐷 pig/piggy bank；🐴 horse/rocking horse；🐱 cat/cat bed；⛲ fountain/well；🎈 balloon/hot air balloon；📚 book/shelf；🤖 robot/robot vacuum；🌀 spinning top/washing machine/dryer；🛏️ bed/bunk bed/hammock；🪞 dressing table/mirror；🪟 window/curtain；🍽️ dishwasher/plate；🧴 detergent/shampoo/glue；🧺 drying rack/laundry basket/tablecloth/basket；🧼 ironing board/iron/soap；🗄️ tv stand/sideboard；🟦 carpet/bath mat；🟫 coffee table/placemat/doormat；🧽 washbasin/eraser；🧻 towel/toilet paper |

共 17 项：通过 16，失败 0，警告 1
