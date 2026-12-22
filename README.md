# 风过旷野 · Where the Wind Goes

一名机械系学生，一辆漏雨的旧旅行车，一本已经不太可靠的公路图册。

## 离线试玩

用近期桌面 Chrome 或 Edge 打开打包的 HTML。每个版本仅需一个文件，无需联网或启动服务器。

- v0.1.0 初版序章，第三人称公路与手记。
- v0.2.0 第一场雨，第一人称驾驶、逐步展开的地图、可错过的修车与分歧路线。独立存档，默认巡航。停靠后以手绘场景交互，未实现自由步行。

按 M 查看地图，P 停车，W 控制雨刷。方向键左右转向，上键加速，空格刹车。非驾驶场景中，H 隐藏界面，再点一下恢复。F 全屏。存档仅在本地浏览器可用，移动文件或清理站点数据可能影响读取。

## 从源码构建

在项目根目录执行 `node work/build.cjs`。输出位于 outputs 目录。构建只用 Node.js 自带模块，素材以 data URL 存在 work 下的文本文件中。

- `work/highway.js` 负责第一人称道路透视与天气。
- `work/journey.js` 负责场景、输入、选择和存档。
- `work/atlas.js` 负责图册和沿途记录。
- `work/smoke.cjs` 使用 Playwright 和 Chrome 进行两条路线的加速测试，执行前需先完成构建。
- `DESIGN.md` 记录世界观与后续规划，尚未制作的内容以实际版本为准。

Git 备份恢复方式为 `git clone wind-road.bundle wind-road`。如需查看旧版本，进入恢复的目录后运行 `git switch --detach v0.1.0`。旧版本构建前需创建 outputs 目录。使用 `git switch main` 返回当前版本。

本项目的场景与驾驶舱为生成式美术素材。背景音乐和环境声使用 Web Audio 实时合成。
