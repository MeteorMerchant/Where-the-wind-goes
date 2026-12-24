# 车厢家具 · 第一阶段（美术任务 05 / Issue #9）

> 空间修复轮（基线 `f1a628b`，v0.18）的接口、测量和未通过项见 [CLEARANCE.md](CLEARANCE.md)。下文与它冲突时以它为准。

睡铺、暖风机、雨水储存器三件。原创 Blender 资产，基线 v0.16 `61119a4`。储物柜、暖光灯、生活电源是第二阶段，目前仍是 v0.16 的原型。

`home.js / utilities.js / life.js` 照旧先搭原型并掌管数值、存档和规则；`drive3/furniture-art.js` 再替换同一挂载节点里的可见内容，并跟随现有状态摆动。素材解码或安装失败时保留原型。

## 文件
| 文件 | 内容 |
|---|---|
| `furniture.blend` | 源文件：按家具分集合，每个零件一个对象，原点即转轴，`ANCHOR_*` 是锚点 |
| `furniture.glb` / `furniture_lite.glb` | 桌面 48,290 / 触屏 28,824 三角，含贴图 |
| `textures/furniture.png`、`.webp`、`atlas.json` | 一张 2048×2048 贴图与分区表（触屏 1024） |
| `assembly.json` | 每个零件的父级、终态、轴心、工序、动作、时间、工具接触点，以及锚点 |
| `textures.py` `modules.py` `build.py` `pack.mjs` | 贴图 → 建模 → 烘焙与 .blend → 压缩与 `drive3/furniture-art-data.js` |
| `clear.cjs` `clear.js` `clear.py` | 装配穿模扫描：每 0.1 s 摆一次姿态，左右布局都查 |
| `reach.cjs` `reach.js` `reach.py` | 交互穿模测量：在游戏里播放每个动作，取变形后的手臂、手和杯子与真实网格求交 |
| `views.cjs` `views.js` `views.json` | 每个工具接触点的第一人称机位搜索，由 `pack.mjs` 并入 `assembly.json` |
| `clearance.json` | 两种布局的碰撞代理、过道净宽、取杯路径、接近眼位与用手 |
| `runtime-suggestion.patch` | 给主线的运行时补丁，本分支没有套用 |
| `inspect.js` `build-inspect.cjs` `review.cjs` | 检查页与实机截图（`preview/`） |

## 重新导出
```
pip install bpy opencv-python-headless pillow numpy    # Blender 5.3
(cd art/whitegrass && npm install)                     # 打包工具共用
cd art/cabin-furniture && python3 textures.py && python3 build.py && node pack.mjs
cd ../.. && node drive3/build.cjs && node art/cabin-furniture/build-inspect.cjs    # outputs/cabin-furniture-inspect.html
CHROMIUM=1 node art/cabin-furniture/review.cjs         # 需要 playwright；TOUCH=1 触屏资产，FPS=1 在真机记录帧率
```

## 坐标、单位、授权
米，Y 向上，-Z 朝前，弧度，秒。坐标以挂载节点 `homeParts[id+'Installed']` 为原点，节点本身的位置和缩放没有改。终态 = 平移到轴心、无旋转、缩放 1；每段动作都以终态为参照并精确归零。
网格、贴图、文字排版由本目录脚本生成，没有照片、扫描、网络素材或生成式图片。字形来自 Noto Sans CJK（SIL OFL 1.1）。随仓库授权使用。

## 材质槽
| 槽 | 用途 |
|---|---|
| `FA_Linen` | 毯子，跟随 `homeColors.linen`（`linenMat.color`）。贴图 alpha 是染色遮罩，花纹和补丁不变色 |
| `FA_Body` | 其余不透明部分，共用图集 |
| `FA_Clear` / `FA_Water` | 半透明罐体 / 水 |
| `FA_Glow` / `FA_Lamp` | 电热丝（跟随 `utilities.heat`）/ 指示灯（就是 `utilityGauges.heater`） |

柜面、灯光两个配色槽属于第二阶段，仍由 `drawerMat`、`lampGlowMat` 使用。

## 装配与可动件
| | 时长 | 工序 | 装好后仍可单独控制 |
|---|---|---|---|
| 睡铺 | 15.4 s | 脚座锁螺栓 → 后框落位、腿放下 → 前框绕铰链翻 180°、锁扣 → 9 根床板逐根落槽 → 整卷床垫铺开、毯子滚开、枕头 | — |
| 暖风机 | 8.0 s | 底座四颗螺栓 → 机芯 → 风栅 → 旋钮、两根线接到电池端子 | 旋钮两档、风扇、电热丝、指示灯 |
| 水罐 | 10.6 s | 支架、接杯台 → 罐体、钢带锁扣 → 滤芯、滤盖旋紧 → 龙头旋入、水管、车尾立架与接水槽 | 阀门、水位、杯子、杯中水面、水流、接水槽 |

- 装配时每件独立；装好后静态零件合并成一次绘制，拆开的零件只是隐藏。`FA.nodes[id][零件名]` 始终可用。
- `FA.pose('bed',3.2)` 摆到装配第 3.2 秒，`FA.pose('bed')` 回到终态；`FA.anchor('water','Spout')` 取车辆坐标。
- 接水时间线（占 3 s 的比例）在 `FA_POUR`。龙头的出水嘴和手柄是一体的，绕立轴转 90°：关时贴着罐体，开时到杯口上方。

## 与 v0.16 原型的尺寸差异（没有迁移根节点）
- 睡铺床面抬高约 6 cm、宽 0.95 m（界面仍写 1.02 × 1.55 m，建议改为 0.95 × 1.54 m）。原型的床和水罐插进轮拱，床脚位置还有一条 5.6 cm 的地板凸条，新尺寸都避开了。
- 水罐改为架在支架上的 8 L 小罐。原来的杯子在 y=0.39，低于地板 0.474，看不见；现在放在龙头下的接杯台上，位置由适配层覆盖 `lifeCup`。
- 接水槽由车尾保险杠的立架支撑，不再悬空。收起时始终挂在车尾外侧，所以装了水罐后车外能看到。`rainCollector` 节点保留，只作为开关状态。
- `assemblyRecipes` 三项的时长和工序名在素材可用时被覆盖，失败时还原。

## 预算（1000×640，整帧，v0.16 → 本次）
| 视角 | 桌面 绘制调用 | 桌面 三角 | 触屏 绘制调用 | 触屏 三角 |
|---|---|---|---|---|
| 车内看后厢 | 268 → 205 | 73.0 万 → 77.2 万 | 255 → 192 | 37.5 万 → 39.9 万 |
| 驾驶第一人称 | 270 → 231 | 71.9 万 → 71.7 万 | 250 → 211 | 31.4 万 → 31.2 万 |
| 第三人称 | 379 → 317 | 79.9 万 → 84.2 万 | 358 → 296 | 38.7 万 → 41.1 万 |
| 车厢总览 | 214 → 159 | 9.7 万 → 17.9 万 | 206 → 151 | 5.7 万 → 10.6 万 |

游戏内增加 1.75 MB（网格 498 KB + 触屏 397 KB，贴图 397 KB，base64 后）。LOD 只有桌面 / 触屏两档，没有按距离切换。**帧率没有实测**：制作环境没有显卡，截图来自软件渲染的 Chromium。

## 其他不足
- 环境遮蔽按「敞口车厢」烘焙，车顶盖上后家具略亮于内饰。
- 白草坡货架上待回收的睡铺材料仍是旧模型；暖风机和水罐已换。
- 床垫和毯子是刚性卷开，没有布料模拟。
- 接水槽展开角固定，雨滴不会真的落进槽里，只显示一层水面。
