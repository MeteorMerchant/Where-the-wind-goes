# 原野与暖风 · 集成检查点

分支：`preview/utility-landscape-0.15`。以 `preview/utility-0.15` 的生活设施为基础，合入 `art/road-landscape`（PR #6），并保留双方提交历史。正式营地仍使用原 v2 存档；练习不覆盖正式进度。

## 已完成

- 解决 `drive3/build.cjs` 的模块列表冲突：同时包含 landscape-data / landscape 和 utilities，生活设施先于 home / workshop 载入。
- 重新打包独立 `play.html`，图片内嵌，无运行时外链。移动版转换保留景物与车辆的触屏 LOD，统一文件结尾。
- 工坊材料列表区分「需前置设施」与「可装配」。已装暖风机在破窗未封或电量不足时显示具体原因。
- 同时显示取暖与集雨状态；集雨条件使用 `shopSaved.p`，而不是工程展台上归零的车辆位置。工坊中暂停世界模拟，提示说明关闭工坊后才会继续运行。
- 修正上一版 README 中残留的字面换行符。

## 验证

在仓库根目录执行：

```sh
node drive3/build.cjs
node drive3/mobile.cjs
cp outputs/风过旷野-白草坡维修间轻量版.html play.html
LANDSCAPE_ART=1 node test18.cjs
LANDSCAPE_ART=1 WG_TOUCH=1 node test18.cjs
WG_FAIL=1 node test18.cjs
LANDSCAPE_ART=1 W07_FAIL=1 node test18.cjs
LANDSCAPE_ART=1 LANDSCAPE_FAIL=1 node test18.cjs
```

`test18.cjs` 依赖 `@napi-rs/canvas`，模拟 WebGLRenderer。`LANDSCAPE_ART=1` 启用真实图片解码，检查新景物网格载入、与旧景的碰撞和随机流一致性。完整流程覆盖 HUD、白草坡回收路径、有限储物、家具和生活设施装配、布局换侧、取暖、露天和棚下集雨、行车充电与自动收起、休息耗水、存档恢复和两条支路。新增的界面断言检查破窗/缺电说明、同时开启两套设施和工坊停车位置。

这些测试不能验证 WebGL 着色器编译、实际画面和帧率。不要把模拟测试结果写成实机验收。

## 接下来验收

1. 使用支持 WebGL 的 Chrome / Edge 打开 `play.html`。封面「营地练习」备好全部组件；先在车内封窗，打开「家园」，装好睡铺。
2. 在「生活设施」依次装生活电源、暖风机和储水器，检查定位、分阶段装配、三维安装位置和按钮可达性。切换左右布局，确认设施、床铺、柜体没有重叠。
3. 开启暖风与接水槽，返回旅程。露天停车遇雨时检查水位增长；棚下不集水；开车后暖风关闭、接水槽收起，生活电源充电。已有 1 L 以上储水时休息扣除 1 L。
4. 检查桌面、手机横屏与竖屏的工坊滚动和按钮，确认新路面着色器、晴雨反射、山体天际线、树木 LOD。真实手机帧率仍待测试。
5. 确认画面与性能后，再将集成分支并入 main。PR #6 已包含在本分支历史中，无须再重复应用其补丁。

本轮工作环境没有可用本地 Chromium；浏览器不能访问本地预览，第三方预览托管访问未获授权。因此尚未生成此集成版的实机截图。`art/landscape/preview/` 的截图来自景物分支，不能当作本次整合后的验收证据。
