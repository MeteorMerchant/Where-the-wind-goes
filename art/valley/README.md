# 样板镜头：开出隧道，看见被淹的山谷

独立测试页，验证画风和世界观，不改游戏的任何文件，也还不是可以接着开的关卡。
车、女孩和手是游戏里的 W–07 与 driver-v2；世界、光照和画风处理是新的。

## 画风：全部手绘（用户 2026-12-24 要求人、车、场景、界面统一）
`paint.js` 是整个画面的最后一道处理，所有东西都经过它，所以画法一致：
- 色块沿物体走向铺开（各向异性 Kuwahara 两遍），大面积天空和山能看见笔毛的方向；
- 近处物体有铅笔轮廓，有轻有重，会断；
- 颜料在色块边缘积深，亮处露出一点纸；
- 暗部是带颜色的深蓝，不是黑。
`PT.on=false` 看写实底图；`pixel.js` 是停用的像素版。界面见 `../ui-painted/`。
写实底图里的材质、针叶树、锈车（`real.py`）仍在使用，是画的“写生对象”。

## 末世：对应 DESIGN.md 第 1 节（`ruin.js`）
大停电后的第三个夏天，河改了道，山谷被淹，人往山上逃，路堵死了。
- 弃车长龙从隧道里一直排到山下，车门开着，车顶捆着行李，草从路面长出来。
- 手写木牌：桥断了 / 水还在涨 / 别下山。官方路牌倒了一半，河湾镇被划掉。
- 谷底小镇泡在水里；桥墩和岸边留着比水面高约 9 米的水痕。
- 高架桥断了，最后一班列车有一节挂在断口。
- 观景台上有褪色的 SOS、收起的营地、废料天线和一块红布。
- 电线杆歪倒折断，高压铁塔倒了两座，护栏残缺，山体滑坡压住半幅路；水淹和干旱处的树是枯的。

“河湾镇”“别下山”等文字是占位提案，不是正式剧情；撤离与列车也需要你确认。

## 底层画面
- **构图**：头部前移、视角收到 52°，车顶和仪表台占比下降；隧道先压暗，出口再打开。
- **光**：太阳高 10.5°，在左前方逆光。地形的投影、天空光和遮蔽离线算好（`terrain.c`）。
- **空气**：随距离变蓝的薄雾、朝太阳变暖的光、压在谷底的低雾（`valley.js` 的 `air()`）。
- **云**：体积云逐像素步进计算，带自阴影，只做很轻的去噪（`sky.c`、`kuwahara.c`）。
- **地形**：8 × 8 公里，约 176 万次水流侵蚀；公路修坡、护栏、电线杆沿路生成。
- **成片**：HDR、曝光适应、泛光、光束、电影曲线。
- 电脑上约 1.8 万棵树、4.6 万丛草，手机上约减半到三分之一。

## 重做与查看
```
pip install numpy opencv-python pillow
python3 build.py                       # 约 3 分钟，写出 textures/ 与 valley-data.js
node build-page.cjs <游戏目录> <输出.html>
```
基线：`preview/cabin-contact-0.19.1`（8c53068）。入口是 `vlLoad()`、`vlEnter()`、`vlFrame(秒)`，`VL.view` 为 `drive` 或 `out`。

## 还没做到
- 只有这一个镜头：不能自由开车，没有碰撞、天气变化和昼夜。太阳方向是烘焙的，换时间要重新算。
- 云是静态的一张全景；雨幕、云影移动还没有。
- 没在真实显卡或手机上测过帧率。测试页在卡顿时会自动减少采样。
- 树是始终朝向镜头的画片，贴近看会露馅；山体近处岩石细节不足；弃车没有内饰，手的造型还需要改。
- `ui-painted` 的界面还没有接进这个镜头。
- 笔触跟着画面走，镜头快速移动时可能会流动，还没有逐帧检查。
- 路牌、车牌等小字被笔触抹糊，要单独处理。

全部几何、贴图和云都由本目录脚本生成，未使用照片、CG 或生成图片。

## Windscreen projection (`glass-hud.js`)

Per DESIGN.md §6 and the W-07 notes: driving information is a projection of the pre-collapse driving aid, on the glass. It sits in the windscreen's own plane at its foot, over the bonnet, under the road. It is fixed to the car, uses the depth buffer so nearer things cover it, dims in the dark, and turns amber and names a shelter only when a storm is coming. `GH.set({kmh,gear,litres,full,out,cabin,sky,storm,shelter})` takes readings, `GH.on` / key I switches it. Speed and gear in the shot follow the car; fuel, temperatures and storm time are sample values. `hud-fonts.py` regenerates `hud-fonts.js` after a wording change (Noto Sans SC, Xiaolai SC, OFL 1.1).
The three driving layouts in `art/ui-directions` are superseded by this; its title and storage screens still stand.
