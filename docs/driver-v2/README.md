# 主角模型 v2（art/driver-v2）

基线是 main 的 v0.9.1（`910985e`）。改动只有 `drive3/driver.js` 和本目录，没有动 `game.js`、`home.js`、`car.js`、`weather.js`、`instruments.js`、`page.html`、`play.html`。

单位是米，脚底在 y=0，面向 -Z，站立时身高约 1.6 米。车内按 0.95 缩放。

| 预览 | 内容 |
| --- | --- |
| [turnaround.jpg](turnaround.jpg) | 正面、斜侧、侧面、背面 |
| [head.jpg](head.jpg) | 头部与发型 |
| [hands.jpg](hands.jpg) | 自然垂手、握盘、换挡 |
| [seated.jpg](seated.jpg) | 坐姿与换挡 |
| [walk.jpg](walk.jpg) | 步行循环 8 帧 |
| [in-game.jpg](in-game.jpg) | 游戏内：第一人称、换挡、跟车镜头、步行接入示例 |

重新生成：`node drive3/build.cjs`，再 `node docs/driver-v2/preview.cjs`（需要 Playwright、sharp 和 Chrome）。

## 授权与依赖

- 网格、脸部与眼睛贴图、动画都由 `driver.js` 在载入时生成，为本项目原创，没有使用外部模型、贴图或动作数据。随仓库的授权走，仓库目前没有给自有代码声明许可证，需要时请补上。
- 运行时只依赖仓库已有的 three.js r159（MIT，见 `drive3/LICENSE`）和 `base.js`、`art.js` 里的辅助函数。

## 保留的接口

| 名称 | 说明 |
| --- | --- |
| `gaze` | 头部组，`game.js` 照旧写 `rotation`。原点仍是头部中心，位置由骨骼更新，请不要写 `position` |
| `eyes[]` | 眨眼照旧写 `scale.y` |
| `'ponytail'` | `gaze.getObjectByName('ponytail')` 照旧可用 |
| `arms[]` | 载入后清空，`car.js` 不再驱动旧手。新的手臂在 `player.arms`，每项为 `{dir,sleeve,cuff,hand,digits}`，都是骨骼，`digits` 是 15 根指骨的数组 |
| `pilot` / `view` | 身体在 `pilot`，双臂在 `view`，显隐逻辑不变 |
| `driver()`、`studioInput()`、`openStudio()`、`paintStudio()` 等 | 名称和调用时机不变 |

两处需要知道的替换：

1. **`pose(angle,shift)`**：`installDriver()` 会包装 `car.js` 的 `pose()`，先执行原函数（方向盘、挡杆、车速和燃油指针），再摆放人物。以后在 `car.js` 里加仪表不受影响。打包时请保持 `driver` 在 `car` 之后。
2. **旧手部**：`car()` 仍会先生成旧的手和袖子，`studioInput()` 里的 `installDriver()` 随即释放并换成新的。合并后可以删掉 `car.js` 里生成手臂的那一段，并去掉 `pose()` 中的手臂循环，只省一点载入时间，不删也能正常运行。

已移除的旧辅助函数：`sculpt`、`dense`、`strand`、`interp`、`ringAt`、`facialRelief` 等，v0.9.1 的其他文件没有用到。

角色预览面板多了一个「姿态」按钮（驾驶、换挡、站立、步行），由 `driver.js` 动态加入，没有改 `page.html`。

## 接入步行（需要改 game.js，本分支没有做）

现在步行是第一人称，看不到身体，所以步行动画目前只在角色预览里出现。做第三人称步行时：

```js
// init() 中，studioInput() 之后
const walkerRoot=group(scene),walker=createHero(walkerRoot)
let walked=0

// 每帧。moved 是这一帧实际走过的米数，heading 是朝向，0 面向 -Z
walked+=moved
walkerRoot.visible=mode==='walk'
walkerRoot.position.set(walkPos.x,0,walkPos.z)
walkerRoot.rotation.y=heading
moved>0?walker.walk(walked,1,running?1:0):walker.stand(clock)
```

- `walk(距离, 幅度0..1, 跑步0..1)` 按距离推进，脚底自动贴地。走路一个循环 1.28 米，跑步 2.05 米。跑步只做了基础参数，还没有单独打磨。
- 起步和停下时让「幅度」在 0 到 1 之间过渡，避免跳变。
- 实例共用几何体和材质，多放一个角色只增加骨骼和 6 次绘制。

## 性能

同一场景、同一镜头，打开与隐藏角色的差值，不含阴影通道：

| | 旧版 | v2 桌面 | v2 触屏 |
| --- | --- | --- | --- |
| 绘制调用 | 84 | 6 | 6 |
| 三角形 | 82,976 | 57,512 | 31,880 |

身体 10 根骨骼，双臂 36 根。透明材质只有两片眼睛。

描边和模型在同一个缓冲里，不增加绘制调用。触屏自动降低分段并使用 512 像素脸部贴图。数据来自无显卡的软件渲染环境，真机帧率还没有测。

## 检查结果

穿模：逐顶点检查直行、左右打满、换挡过程共 7 个姿态。人物与仪表台、地板、车门、中控、车顶和副驾座椅均无重叠，头顶距车顶约 2 厘米，手与方向盘没有明显嵌入（1 毫米以内）。臀部压入驾驶座垫约 1 厘米，是有意的坐陷。

步行（全幅、半幅各 24 帧）、跑步 24 帧和站立也做了逐顶点估算：手与短裤、手与腿、两腿之间没有重叠，袖子与外套最多贴入约 4 毫米。外套下摆、短裤和内搭共用同一套胯部变形，抬腿时不会互相穿出，这一点另用近景图从前后左右确认过。

仓库测试：

- `character-review.cjs`、`home-review.cjs`：桌面与手机模式都通过。
- `review.cjs`：在 main `910985e` 上本身就会失败。它仍打开旧文件名，改成新文件名后报 `drive or exit`，未包含本分支改动时结果相同。合并 v0.9.1 之前，本分支的较早版本在 v0.9.0 上完整通过。
- `mobile.cjs` 也仍读取旧文件名，需要主开发更新。`play.html` 没有重新打包，合并后请重新生成，否则轻量版里还是旧角色。
