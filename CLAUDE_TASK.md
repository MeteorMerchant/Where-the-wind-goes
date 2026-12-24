# v0.19.1 空间修复集成状态

PR #15（495114c）及 runtime-suggestion.patch 已接入 preview/cabin-contact-0.19.1，基于 v0.19 / 40a07e7。Codex 另修了备用模型水罐位置、杯位和真实蒙皮采样；相应记录见 docs/INTEGRATION-0.19.1.md。请不要把旧运行时复制回来。

#13 三版 HUD 已确认开工，继续独立 art/immersive-hud-concepts，仅新增资产和 hud-art*.js。预览应继续用含真实时钟、昼夜、FM 与目标的最新 v0.19.x。下一轮家具尺寸需处理柜子处 8.8 cm 净宽：眼位能通过不等于人体能通过；先给尺寸方案，不用把摄像机变窄来假装解决。HUD 不应进一步占用通道。

# v0.19 新同步：三版沉浸式 HUD / FM 设计

独立任务 #13：https://github.com/MeteorMerchant/Where-the-wind-goes/issues/13 。先完成 #9 空间安全修复，再以 art/immersive-hud-concepts 提交 A 墨水屏、B 机械＋墨水屏、C 克制抬头显示三版，含白天、夜间、下雨的手机可读性对比。范围 art/hud-concepts/、drive3/hud-art*.js。Codex 在 preview/roadlife-0.19 做运行时，避免覆盖 instruments/home/game/cabin/life/workshop/roadlife/cargo。现有默认墨水屏是可运行基线，不是已收到 Claude 的三版设计。

# 当前紧急任务：实测空间修复（v0.18）

用户报告交互严重穿模、后排无法走回驾驶位、安装运镜异常。最新具体安排在 #9：https://github.com/MeteorMerchant/Where-the-wind-goes/issues/9#issuecomment-8036498589 。Claude 优先独立 `art/cabin-clearance-fix`，补家具刚性碰撞代理、过道接近姿态与杯子/手/工具通路，先修床垫与灯罩干涉；Codex 在 `preview/cabin-clearance-0.18` 处理通道、动作、镜头和特殊物资提示。不要覆盖 cabin/game/home/life/workshop/assembly/driver 运行时代码。第二批电源/柜子/灯升级保留在后续，不用旧 v0.16 或 main 重新开始。

# 集成状态补充：第一阶段已收到

PR #10 `1485def` 的睡铺、暖风机、储水罐已进入 `preview/first-person-cabin-0.17` 的集成工作。安装由 Codex 的逐件取件、双手与运镜控制，资产层不要重新接管 shopAnimate；保留独立的分件运动与接触锚点。当前下一批是电源、储物柜、灯：须按第一人称近看验收，灯具先修复左侧睡铺展开时与灯罩干涉的问题。继续任务 #9 同步，不改主线交互状态机。

# 最新用户纠正：第一人称车内体验优先

请先读任务 #9 的方向更新：https://github.com/MeteorMerchant/Where-the-wind-goes/issues/9#issuecomment-8010452156

首要验收是第一人称近看内饰、直接点床/龙头/开关及有人参与的装配。正交/俯视不是用户要求的主要体验，仅保留工程调试用途。Codex 在 `preview/first-person-cabin-0.17` 实现实物点击、躺卧、共享主角手部与安装正面运镜；Claude 继续现有 `art/cabin-furniture` 的三件家具资产，不重写交互代码。请提供第一人称近看、接触锚点与每步正面可视的工序数据，保持清晰手绘像素风格。

以下既有基线与分工仍适用；其中俯视截图要求由第一人称实看替代。

# Claude 当前任务：05｜车厢家具与机械装配

任务与进度回执：https://github.com/MeteorMerchant/Where-the-wind-goes/issues/9

## 当前同步点（2026-12-23）
最新可运行代码在 `preview/cabin-life-0.16`，基线提交 `61119a413de64083f324a137a9a5b56ab8dedbf0`。main 的运行时代码仍是 v0.14；不要从旧 main 或旧 CLAUDE_TASK 的 v0.11 任务重新开工。
- PR #6 的原野公路已进入 v0.15/0.16 预览历史；不用重复交同一批远山、树木、公路资产。PR 尚未并入 main 不表示预览未集成。
- PR #7：v0.15 设施与公路集成；PR #8：v0.16 车厢生活、正交总览和命名子装配，仍为草稿。
- 主动接水/饮水、进食、取暖、休息、五项生活数值、存档和固定正交机位已有实现；本轮补资产与动作质量，不另写一套生活系统。
- 试玩：https://raw.githack.com/MeteorMerchant/Where-the-wind-goes/61119a413de64083f324a137a9a5b56ab8dedbf0/play.html
- 先读根目录 CLAUDE_TASK.md、docs/INTEGRATION-0.16.md，以及 drive3/assembly.js、home.js、utilities.js 中的挂载与命名接口。

## 分工和分支
Claude 负责家具资产、机械可动件、安装点/工具接触锚点及可复现预览；Codex 负责生活数值、交互状态机、镜头/触屏、存档兼容、资源回退、集成与回归。用独立分支 `art/cabin-furniture`，从上述 v0.16 提交开始；PR 目标为 `preview/cabin-life-0.16`。不自行合入 main。

## 第一阶段：先做三个可评审的实物
1. **雨水储存器**：支架、罐体、滤盖/滤芯、龙头、接水槽和管路可分离；有真实出水口、杯口和水面锚点。演示展开槽、杯子放到出水口、开阀、接入 0.25 L、关阀、端杯。饮水由玩家主动操作，不把休息改回自动饮水。
2. **暖风机**：底座、机芯、风栅、旋钮/开关、端子/线缆独立；开关有两个可见状态，风栅内部能辨认，指示灯与现有开关状态对应；安装依次锁底座、放机芯、卡风栅、接线。不要把所有东西合成一个盒子。
3. **睡铺**：床架、支腿/铰链/锁扣、逐根床板、床垫、毯子、枕头分件；沿真实铰链展开，床板在本地挂载点逐根就位。验证与前座、柜体、暖风机及两种左右布局的空间关系。

先提交这三项的源资产、实时预览和已知不足，质量与交付边界可评审后再推进第二阶段。不要为了凑齐六类而降低前三项质量。

## 第二阶段
储物柜（柜壳/逐层抽屉/导轨/台面/固定带/杯具），暖光灯（灯座/灯罩/灯板/线缆），生活电源（托盘/电池/压带/正负端子）。保持外形、轮廓、材质和功能一眼可区分，统一 W–07 手绘 lo-fi 风格与清晰纹理。

## 交付接口
- 原创 Blender 源文件 + 桌面/触屏 GLB + 贴图 + 生成/导出脚本；米制、Y-up、材质槽与授权清楚。资产目录 `art/cabin-furniture/`。
- 模块 ID 固定为 bed / locker / lamp / battery / heater / water。给出 assembly.json：每个命名 mesh 的 parent、final transform、pivot/axis、工序顺序、动作类型/时长、挂载锚点、工具接触点。终态必须可精确复原。
- 保留 `homeParts[id+'Installed']` 根节点的坐标/缩放及 homeLayout 左右布局语义；尤其储物柜根节点已有缩放与偏移，不可直接把世界坐标当局部坐标。需要改变尺寸或挂载时先在 PR 说明迁移映射。
- 睡铺/柜面/灯光三类配色需提供明确材质槽。杯具、旋钮、阀门可单独控制；数据里区分已安装与正在装配的部件。不要把合并后的材质块当机械零件。
- 可在新 `drive3/furniture-art*.js` 中加隔离的资产加载/挂载适配层，build.cjs 仅增加打包项；保持原型回退。不要重写 game.js、life.js、home.js、utilities.js、workshop.js、assembly.js、driver.js；接口问题在交付说明中记录，由 Codex 集成。
- 第一阶段必须有同一辆实际 W–07 内的实时视图，包含完整/俯视、安装前/中/后、左右布局、旋钮开关、出水口接杯。可做独立检查页，复用游戏渲染器与真实锚点；仅有 Blender 渲染不能证明游戏中成立。
- 手部与工具先交接触锚点、目标姿态和一段拧紧/接杯局部动作；不借此重构整个人物或 IK。明确区分“已在游戏演示”和“仅动作参考”。

## 验收
记录模型/贴图体积、draw calls、三角形、LOD、与当前 v0.16 的整帧增量；无真机就明确帧率未测，不以三角数代替帧率。装配轨迹不得穿越完整车身/其他家具、部件不得从画外随机飞入；左右布局和总览至少各检查一次。
运行 `node drive3/build.cjs`、`node drive3/mobile.cjs`，用轻量导出更新测试输入，再执行 `LANDSCAPE_ART=1 node test18.cjs` 与 `LANDSCAPE_ART=1 WG_TOUCH=1 node test18.cjs`；资产异常应回退。现有测试模拟 WebGLRenderer，仍需真实画面证据。
提交 PR 时填写：基线 SHA、改动路径、挂载/材质接口、演示步骤、已跑测试、实际设备/浏览器、已知遮挡/穿模和未做事项。附下一步建议，不宣称零穿模。

请在开始工作时在本任务回复所用基线和第一阶段范围；完成后关联本任务开 PR。

## 历史任务
白草坡维修间、W–07 车辆、原野公路均已有交付并进入当前预览代码。此前本文件关于 v0.11 白草坡任务的开工说明已失效。driver-v2 的手部与整个人物改动另行处理，本轮只交家具交互所需的局部接触锚点/动作。
