# The playable game with the painted finish

`python3 build.py <game tree> <out.html>` takes the game as it stands (tested on `preview/cabin-contact-0.19.1`, 8c53068) and adds, without editing `drive3/`:

- `skin.js` `paintFrame`: one-pass brush, pencil contour and grade. Resolution drops by itself on slow devices. Quality button "像素" keeps the old finish.
- Windscreen projection from `../valley/glass-hud.js` in place of the dashboard panel, fed by speed, gear, fuel, condition, forecast and shelter. Uses the game's own HUD switch (I). Phones get three larger groups.
- Atlas page: `../ui-notebook` map with real progress and route choice.
- `skin.css`: handwriting, paper buttons, one top row on phones, steering keys no longer hidden under the traveller strip, "更多" for the rest. "改装" also works while moving: it parks first. Cover picture and title unchanged; practice entries folded under one button.

To merge: load `hud fonts`, `atlas`, `glass-hud.js` (part before the valley wrapper), `skin.js` after `game.js`.
Checked with emulated touch: start, seat, throttle + steer together, look, chase view, workshop, cutaway, back, atlas, radio, get out. No real phone, no frame rate measured.

## Motion and picture stories (`motion.js`), opening (`opening.js`, `opening.mp4`)

- Driving hands rewritten: forearms enter from below, grips slide and re-take the rim, the gear change has reach / hold / push / return, the wheel has weight. The camera no longer lurches on a gear change. Grass is cut inside the car's volume.
- Installing, taping the window, filling the cup, drinking and eating no longer put arms before the lens. Installing is three pictures, about 11 s, skippable: her exploded drawing (made from the real parts), her at the tailgate, the thing in place. All rendered live in the real world, so weather, light, layout and colours match. State is saved before the pictures start.
- Cabin switches: no hands.
- Opening: `art/valley` rendered offline at 1280x720, 24 fps, 28.5 s, with music from the game's own tracks; plays on 开始旅程, then the game's hail intro. Missing or unplayable file: the game starts directly. The lines spoken are placeholders for the author.

## 第一晚（`highway.js`、`night.js`）

一条规则：离开白草坡后，云墙以 12.6 m/s 从后面沿公路追来（起点落后 1500 m，最多落后 1750 m，每装一件东西再近约 200 m）。停不停、停几处由玩家决定。

| 里程 | 地点 | 东西 |
|---|---|---|
| 181 m | 白草坡 | 棚膜、胶带、睡铺、保温袋 |
| 905 m | 翻倒的货车 | 暖光灯、燃油 |
| 1650 m | 旧加油站（有棚） | 生活电源、暖风机、零件 |
| 2400 m | 弃营 | 储水器、储物柜、干粮 |
| 3290 m | 水文站（有棚，车能停进去） | 天黑前的目标 |
| 4060 m | 有光的路口 | 天亮后才开放 |

- 流程 `NI.phase`：road → race → hit → night → sleep → dawn → after → end。赶不到棚就在路边过夜；没封窗漏雨并掉体温，没灯只有闪电，暖风要电源。天亮的台词与小结按实际情况写。
- `highway.js`：300 m 之后的路、草木、电线杆、地形按 88 m 一段生成，每帧只做一件，车后的段落释放。原来的岔路（`chapterLandscape`）不再建造，`rlWays` 只留主路。复用 `landscape.js` 的模型与材质，`drive3/` 没有改动。
- 云墙画在天空着色器里（`frontSky.wall`），后视镜里是同一片。
- 存档单独一格 `wind-road-first-night-1`，不覆盖旧存档；风暴到来后到天亮前不存。
- 地名、台词、纸条、每处放什么，都是暂定，集成时以主线文案为准。

检查过：脚本跑通「什么都不拿直奔水文站」与「三处全停并装齐」两种，存档后重开，触屏模拟流程；分段生成单次中位 4.5 ms、最长约 25 ms（无显卡的测试机，仅 CPU 部分），跑完全程几何体数量不增长。没有做：真机、真实帧率、真人试玩节奏。
没做进来：开头山谷仍是影片，还不能自己开。

## 引导、云墙、接回开局（2026-12-25 第二轮）

- `guide.js`：开车时标出前方地点、距离和还剩什么；下车后每件物资有光柱、名字、距离，隔墙可见，画面外的贴边给方向；图册列清单；路边加黄色箭头牌。本章拾取不受储物空间限制（储物界面保留，格子放大）。
- `../storm-front/wall.c`：云墙改为离线体积云渲染（`wall.webp`，原创程序生成），天空着色器按距离放大、压暗、流动、闪电。
- `storm.js`：发现云墙时的三个镜头；风暴内部（倒杆、碎木、冰雹）只在 CG 里。CG 期间云墙不前进。雨从这时开始，雨量 = 0.15 + 0.65·exp(−距离/420 m)，拉开距离会变小，但不会停。
- `prologue.js`：影片结尾改为掉头，接「地图—隧道口—落石棚」三个镜头；落石棚后面实际建了这座隧道，后视镜可见。
- `quiet.js`：车动起来后按键淡出，触控区仍有效；点一下画面或停车恢复，「更多」里可改为一直显示。手机画布由 1280 提到最高 2048 像素，绘制由 1180 提到 1640，慢的设备仍会自动降。

## 笔记本开场、报废电台、穿模修复（2026-12-25 第三轮）

用户确认的设定：她二十岁，和爷爷长大，爷爷已去世；车、工程知识和辅助系统都是爷爷留下的，系统只有这一套，所以只有她能认出废品里还能用的部分；现在是末世爆发后**第三天**；内核是独行，不与幸存者直接来往。
与 `DESIGN.md` 不同、需要主线决定的：DESIGN 写「大停电后的第三个夏天」「投影终端是前文明普及的」。这里用「七号公路几年前就封了」解释路上的荒废。爷爷姓周、铺名「老周修车」、七座中继台、所有台词都是暂拟。

用户随后确认：以这版为准，设定集随之修改；爷爷只是启蒙者和精神指引，后续剧情不再参与（因此中继台里的字条改为值班员的值班本，线路图来自墙上）；辅助系统是爷爷手工做的，只有主角有。

- `notebook.js`：铺子外景（笔记本画页化开）→ 礼物 → 可操作：拆盒子、照爷爷的单子收七样东西 → 22:17 停电、极光、只有这辆车亮着 → 第一天步行的人 → 夜里挤在拖车下的人 → 她的车 → 原山谷影片 → 隧道、落石棚 → 摊开的本子，「接下来，怎么办呢？」→ 原有开局。封面多一个「跳过回忆，直接上路」。
- 画页是 `skin.js` 笔刷着色器的一个状态（`nb` 线稿、`nz` 缩进纸面），`cgPlay` 的镜头加 `book:1` 即可。
- `radio.js`：水文站长凳上的报废收音机，回车修好，只能听。88.7 用 `audio/fm-open-road.mp3`，91.3 用 `audio/route-seven-bulletin.mp3`（页面旁要有 `audio/`；缺文件时字幕按计时走）。没修好前车上没有收音机。没赶到水文站的，第二天到那里再捡。
- 去掉与陌生人互相闪灯；终点改成无人的「七号中继台」。
- 穿模：① 远山跟车后退时山坡上的树留在原地 → 树分组随山走；② 534–590 m 路面被地形盖住 → 路两侧强制落平；③ 天空球裁掉 510 m 外的山、远山切口外露 → 天空最先画，接缝两侧落到谷底。检查：全程每 4 m 三个点测路面，超出 0；沿途树与地面差超过 0.7 m 的 0 棵。
- 云墙横向铺到约 290°–325°，后方高空加整片云幕，只有前方留亮处。
