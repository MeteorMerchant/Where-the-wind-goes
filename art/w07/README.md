# W–07 旅行车（美术任务 03 / Issue #3）

原创 Blender 资产。游戏里仍由 `drive3/car.js` 先搭旧车和全部接口，`drive3/w07.js` 再把可见网格换成新车；素材解码失败时自动保留旧车。

## 文件
| 文件 | 内容 |
|---|---|
| `w07.blend` | 源文件：按部件分对象，原点即转轴；`W07_anchors` 集合是锚点 |
| `w07.glb` / `w07_lite.glb` | 桌面 / 移动端，含 WebP 贴图（`EXT_meshopt_compression`、`EXT_texture_webp`、`KHR_mesh_quantization`） |
| `textures/w07.png`、`.webp`、`atlas.json` | 唯一一张 2048×4096 贴图与分区表 |
| `parts.json` | 每个部件的挂载组、转轴、开合角、爆炸位移，以及轮位和 31 个锚点 |
| `textures.py` `car.py` `build.py` `pack.mjs` | 贴图 → 建模 → 烘焙与 .blend → 压缩与 `drive3/w07-data.js` |
| `leaks.py` | 漏缝检查 |
| `inspect.js` `build-inspect.cjs` `review.cjs` | 独立检查页与实机截图 |

## 重新导出
```
pip install bpy opencv-python-headless pillow numpy    # Blender 5.3
(cd art/whitegrass && npm install)                     # 打包工具共用
cd art/w07 && python3 textures.py && python3 build.py && node pack.mjs && python3 leaks.py
cd ../.. && node drive3/build.cjs && node art/w07/build-inspect.cjs    # outputs/W07-inspect.html
FPS=1 node art/w07/review.cjs                          # 需要 playwright 与 Chrome
```
字体用到 Noto Sans CJK（`textures.py` 里的 `FONT` 路径）。

## 坐标、单位、授权
- 米，Y 向上，车头朝 -Z，x<0 为驾驶侧；原点是车辆贴地点，与 `car.js` 相同。.blend 内为 Blender 的 Z 向上。
- 网格、贴图、文字排版均为本项目原创，由本目录脚本生成；没有使用照片、扫描、网络素材或生成式图片。贴图文字字形来自 Noto Sans CJK（SIL OFL 1.1）。品牌、车型、标识为虚构。随仓库授权使用。

## 部件
车身壳、车顶、引擎盖、四门、尾门；前后挡风、三块侧窗、两块三角窗；右后窗的密封条 / 碎玻璃 / 布条 / 棚膜 / 四条胶带 / 完好玻璃；车轮（一份网格用四次，前轮转向与滚动沿用游戏原有节点）、方向盘、排挡、应急车速指针、雨刷、仪表台、HUD 投影玻璃、前座×2、后座、随身物品、货物地板、储物模块、内饰、车顶内件、行李架、行李、外饰、发动机舱、底盘。

**窗**：每扇窗只定义一次玻璃四角，窗洞、密封条、玻璃都由这四角推出，玻璃边缘埋在窗框里。`leaks.py` 从车内 7 处各打 12 万条射线，漏缝为 0（右后窗的破洞单独统计）。

## 原有接口（全部保留）
- 组：`shell inside outside view roofFittings rearBench broken repaired wheel gear needle tires[] frontWipers[] pilot`；变量 `cloth film repairRoll seal[]`；三面后视镜的反射面和渲染目标没有动。
- `shell` 里仍有 5 块 `glass-*`，名称与前挡四角坐标不变；`repaired.children[0]` 是棚膜，1–6、7–14 的显示时序不变；工坊剖视克隆材质时着色器会一起带走。
- 驾驶、维修、第三人称机位，握轮和换挡位置，车辆占地均未改。

## 替换范围与改动
- 新增 `drive3/w07.js`、`drive3/w07-data.js`；`build.cjs` 的列表加两项；`whitegrass.js` 的 `wgMeshes()` 增加一个默认参数，以便读取别的 GLB。
- 没有改 `game.js`、`car.js`、`repair.js`、`home.js`、`weather.js`、`workshop.js`、`instruments.js`、存档、`play.html`。
- 造型上与旧车的差异：车顶前檐缩短 14 cm；引擎盖降低约 2 cm（让工坊 0.93 m 的剖切面从它上方通过）；应急车速表右移 6 cm，从左手后面让出来。

## 给主线用的接口
```js
W07.ok                                             // 新车是否已启用
W07.pose({explode:0..1, doors:{DoorFL:0..1, DoorFR, DoorRL, DoorRR, Hood, Tailgate}})  // 玻璃、后视镜、后窗部件随门走
W07.anchor('Camera_Driver')                        // 挂在 wagon 上的 Object3D；名称见 parts.json
W07.parts.RearWindowR_Intact.node.visible = true   // 换上正式玻璃：同时隐藏 broken 与 repaired
```

## 预算
| | 旧车 | 新车 桌面 | 新车 触屏 |
|---|---|---|---|
| 三角（车外视角整车） | 4.1 万 | 4.9 万 | 3.1 万 |
| 三角（驾驶舱视角） | 2.9 万（触屏 2.0 万） | 4.2 万 | 2.4 万 |
| 绘制调用（车外 / 驾驶舱） | 193 / 105（触屏 256 / 105） | 56 / 30 | 56 / 30 |
| 材质 | 多种单色与图集材质 | 不透明、玻璃、棚膜、投影玻璃 4 种 | 同左 |
| 贴图 | 共用图集 + 画布标签 | 2048×4096 | 1024×2048 |

游戏内数据：网格 611 KB + 503 KB（触屏），贴图 970 KB。三角与调用数取自 `renderer.info`，用同一机位显示 / 隐藏车辆求差。

## 已知不足
- **帧率没有实测**：制作环境没有显卡。检查页左上角有实时帧率，`FPS=1 node art/w07/review.cjs` 可在真机上记录。
- 环境遮蔽按整车闭合状态烘焙，爆炸展示时用一个统一系数提亮，开门时门内侧仍略暗。
- 雨滴是玻璃上的程序化效果，不与车速、风向联动；雨刷清扫区是固定扇形。
- 驾驶员的脚停在踏板前的地板上，没有踩踏动画（角色属于 driver.js，本次未改）。
- 修窗时展开的膜卷、以及睡铺 / 储物柜 / 灯仍是旧的程序化模型；只装储物柜不装睡铺时，它与后座重叠，旧车也是如此。
