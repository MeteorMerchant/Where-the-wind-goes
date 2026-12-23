# 白草坡维修间 · 美术垂直切片

分支 `art/whitegrass-vertical-slice`，已合入 main `603432e`（0.11.1）。没有改天气、存档、驾驶、工坊逻辑，也没有重新打包 `play.html`。

## 实时截图

都是游戏页面直接截的，不是 Blender 渲染。晴天、暴雨、黄昏为同一机位。

| | 晴天 | 暴雨 | 黄昏 |
| --- | --- | --- | --- |
| 院子 | ![](preview/yard-clear.jpg) | ![](preview/yard-storm.jpg) | ![](preview/yard-dusk.jpg) |
| 室内 | ![](preview/inside-clear.jpg) | ![](preview/inside-storm.jpg) | ![](preview/inside-dusk.jpg) |

| 驾驶到站 | 跟车 | 工作台 | 休息角 | 路线图 | 加油机 |
| --- | --- | --- | --- | --- | --- |
| ![](preview/drive-arrival.jpg) | ![](preview/drive-chase.jpg) | ![](preview/walk-bench.jpg) | ![](preview/walk-rest.jpg) | ![](preview/walk-wall.jpg) | ![](preview/walk-pumps.jpg) |

游戏目前没有时间系统。黄昏是截图脚本设的灯光（太阳方向、颜色和天空调色），用来验证资产在低角度暖光下成立，参数在 `review.cjs` 的 `applyMood`。

## 文件

| 文件 | 用途 |
| --- | --- |
| `whitegrass.blend` | 约 130 个命名模块，按 `WG_Interior`、`WG_Yard`、`WG_Roof`、`WG_Colliders`、`WG_Anchors` 分组 |
| `whitegrass_modules.glb` | 同样的模块，标准 glTF 2.0，内嵌贴图，可导入 Blender 或其他引擎 |
| `whitegrass.glb` / `whitegrass_lite.glb` | 游戏用合并网格与轻量 LOD，量化加 meshopt 压缩，不含贴图。U 坐标存为 u/4 |
| `textures/wg_surface` | 2K，可横向平铺的墙、地、木、金属、锈。256 像素/米 |
| `textures/wg_detail` | 2K，招牌、标签、纸张、植物、油渍，带透明 |
| `textures/wg_light` | 烘焙光照，R 天光、G 室内灯、B 太阳反弹。存储值为 sqrt(光照/1.6) |
| `colliders.json` | 碰撞体与锚点 |
| `../../drive3/whitegrass.js` | GLB 读取、材质、光束 |
| `../../drive3/whitegrass-data.js` | 由 `pack.mjs` 生成，不要手改 |

坐标：米制，Y 向上，-Z 向前。GLB 原点对应世界坐标 (15, 0, -200)，即门线附近。

## 重新生成

```bash
cd art/whitegrass
pip install bpy numpy opencv-python pillow   # Blender 5.3
npm install
python3 textures.py            # 贴图
python3 build.py               # 建模、烘焙、导出，双核 CPU 约 12 分钟；加 --quick 约 1 分钟，噪点较多；加 --cached 沿用上次光照，适合小改单件
npm run pack                   # 压缩并写入 drive3/whitegrass-data.js
cd ../.. && node drive3/build.cjs
node art/whitegrass/review.cjs # 截图；需要 playwright 和 Chrome
```

模型由脚本生成。直接在 `.blend` 里手改的内容不会自动进入游戏，需要改 `scene.py`，或另行导出。

## 材质与灯光

材质名：`WG_Surface`、`WG_Detail`、`WG_Cutout`（植物，透明裁切）、`WG_Decal`、`WG_Glass`、`WG_Skylight`、`WG_Lamp`。

- 太阳、阴影、雨天积水、玻璃反光、植物摆动都是实时的，跟随 `weather.js` 已有的数值。
- 天光、室内灯和太阳反弹是烘焙的。太阳方向改变时直射光正确，反弹光仍按默认方向。
- `WG.lamp.value` 控制室内灯强度，0 为熄灭。
- 货架上由 `home.js` 生成的货物会自动套用室内亮度。

## 碰撞与坐标

原有 21 个碰撞体数值不变，搜刮点（棚膜、胶带、睡铺、收纳箱、灯）位置不变。新增 8 个：吊机下的发动机、工具柜、气瓶、旧座椅与木箱、水槽、油桶、斜靠的轮胎两处。全部列在 `colliders.json` 和 `station.js`。

旧维修间会消耗全局随机数。`keepWorldSeed()` 保留了同样的消耗，后续路段的树和草位置不变。

## 预算

门口向内的同一机位，不含阴影通道：

| | 桌面 | 触屏 |
| --- | --- | --- |
| 维修间三角形 | 约 13.2 万 | 约 6.6 万 |
| 维修间绘制调用 | 31 | 31 |
| 贴图 | 2K × 2，光照 1280 | 1K × 2，光照 1280 |

同机位整个画面的绘制调用由 123 降到 107，三角形由 34.5 万升到 43.4 万（桌面）。桌面端 45 米外自动换成轻量网格，工具和标签 42 米外不绘制。打包后的 HTML 增加约 4 MB。

**帧率没有实测。** 制作环境没有显卡，软件渲染的数字没有参考价值。请在有显卡的电脑上运行 `node art/whitegrass/review.cjs --fps`，会输出室内和院子在 1080p 下的中位数与 p95 帧时间。手机需真机确认。

## 测试

- `test12.cjs`、`test13.cjs`：整条流程通过，包括步行到达全部搜刮点、安装、存档和两条支路。
- `character-review.cjs`：桌面与手机通过。
- `home-review.cjs`：失败，在未改动的 main 上同样失败，它等待的旧「家园」对话框已被工坊取代。

## 来源与授权

- 模型、贴图、光照为本项目原创，由本目录脚本生成。没有使用照片、扫描、现成模型或生成图片。画面中的品牌与招牌均为虚构。
- 字体 Noto CJK（SIL OFL 1.1），只以像素形式出现在贴图中。
- 解码器 meshoptimizer（MIT，Arseny Kapoulkine），已随数据文件打包并保留署名。
- 工具：Blender（GPL，不影响产出）、glTF-Transform（MIT）、sharp（Apache-2.0）。

## 没有做

任务书第 5 项的车辆拆件和车窗维修动作参考。
