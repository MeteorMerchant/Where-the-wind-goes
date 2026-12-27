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

一条规则：离开白草坡后，云墙以 10.4 m/s 从后面沿公路追来（起点落后 1500 m，最多落后 1750 m，每装一件东西再近约 200 m）。停不停、停几处由玩家决定。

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

## 家与小卖部、灾变、自己开车（2026-12-25 第四轮）

- `notebook.js`：铺子连着起居室、院子、小巷和隔壁陈姨的小卖部。单子分四处拿：家里（毯子、照片、药箱）、铺子（工具箱）、外面棚子（油桶）、陈姨那儿（罐头和水，走过去买）。墙上的录取通知书可以凑近看，版式、印章、水印都是代码画的，校名「临江理工大学」和她的名字「周小满」是虚构暂拟。拿到的东西真的堆在后座，装了睡铺才收走。
- 上车点火后，系统的自检文字在挡风玻璃上逐行亮起，这是它唯一一次正式出场。
- 灾变六个镜头：全镇停电、变压器炸开、极光、狂风掀铁皮、远处水塔与七栋楼倒塌、只剩她的车灯。镜头长度跟着人声走。
- 写完本子：合上，手拿着放到副驾，看一圈后座物资、破窗、油量，再把方向盘交给玩家。
- `wild.js`：不再有任何强制转向和自动巡航。松油门滑行，刹车到停再按住是倒车，出路面会慢、会颠；废车、倒树、断板、坑、落石要绕。夹住 7 秒会自己慢慢挪出来。巡航（C）只稳车速，方向最多轻带一点。每一米都至少留 4 m 宽可以通过。
- 草穿模：之前只裁了一部分草，现在道边的实例化草和灌木也按整车范围裁掉。
- `sound.js`、`../script/`、`../score/`：台词改成口述，只有字幕（试过合成人声，按用户意见已全部去掉，每句停留时间按字数算）；配乐和音效由 `score.py` 从零合成，没有采样。`audio/` 要和页面放在一起，缺文件时只剩字幕，不影响玩。

检查过：脚本只用按键从铺子走到中继台（全拿齐并开进水文站棚下；另一次停错地方在路边过夜），触屏模拟整段流程，存档后继续。没有做：真机、帧率、真人试听。

## 身体、侧窗、改装、路边、特效（2026-12-26 第五轮）

- `hands.js`：同一副骨架上重做手（手指加长分开、指节、手背筋、描边），加「平按」「握住」两种手型；写字、合本子、看表、喝水都用它。
- `glass.js`：前窗加车外、车内温度；左前窗和左后窗投影生活电源、灯、暖风、雨水、瓶装水、罐头、储物。
- `body.js`：手表（T）代替原来的「旅人」文字条。饱食、水分、体力、体温都有后果（走不快、画面发灰、起霜、手抖转向变钝），都能很快补上：罐头 +48，水 +45，睡一觉补满体力，暖风约 30 秒把冻僵拉回正常，蜷起来也行但慢得多且有上限。不会死。原 `life.js` 的数值只在练习模式里用。
- `refit.js`：下车走到车尾也能改装；零件齐了的设施有红点，缺的写明在哪；六种设施各有自己的安装画面；从车里封窗就从车里看；储物柜改成真抽屉；副驾可坐（X），翻开本子能看还缺什么；水罐下雨自动接、点一下就喝；收音机（N，`,` `.` 或滚轮）行驶中可调，过场时停，一首放完会空一段。
- `notebook.js`：画页由铅笔一笔笔画出来，写字有手和笔；多一页「还能装的」清单；仪表台上的照片换成开头带走的那张；她那辆车不再倒着开、不再撞进别的车和隧道壁；装了床以后，水、药箱、工具另有放处，数量随实际增减。
- `wild.js`：没人碰方向时系统轻轻扶着沿路走、稍微让开前方障碍，一打方向就让位；碰到东西滑开而不是卡死，小物件只挡车头正中，2.6 秒还出不来会自动挪出。路边按「撤离后第三天」重做：推下路的车堆和推土机、侧翻客车、装满了的安置点、燃烧的车、倒下的高压塔、散落的货、放弃的路障、塌掉的广告牌、村子、坠机，沿路的行李和找人的牌子，远处烟柱、乌鸦、落灰。参考的是真实山火撤离的新闻描述（车被弃在路上、车门开着、推土机清路），没有使用任何图片素材。车辆高度按模型最低点落在地面，修掉浮空。
- `fx.js`：只在过场里用的特效（火球、冲击波、坠落物、余烬、火花、尘墙、镜头畸变），全部由公式生成。

检查过：只按油门 3 公里不卡；乱打方向 4 分钟会蹭但都能自己出来；脚本全程走通；触屏模拟走通。没有做：真机、帧率。这一轮场景物件和特效明显变多，手机上可能更吃力。

## This round (watch, avoidance, installs)
- `wild.js` `wdAvoid`: drives candidate paths ahead and goes round what is in the way, also against a hand on the wheel; slows down when no side is free. The windscreen shows it for a moment.
- `body.js`: the watch is drawn on two layers (strap, case) with a lit screen; also lies in grandfather's box. The arm hides during work.
- `refit.js`: every install opens with its drawing; scenes inside the car use her own eyes and hands (`rfEyes`), no body among the furniture. Battery moved 9 cm back, off the heater's feet.
- `glass.js`: rear window panel is smaller and appears for about 4.6 s when looked at.
- `notebook.js`: pencil writes without a hand; letter and plan page say the car is never finished.

## This round (valley, old map, finder, notebook workshop)
- `gorge.js`: 4100–5960 m. First road with real height: hillside descent (46 m), flood plain, broken bridge with a ford, climb, second relay station. The ground is moved under the car (`GO.O`), `drive3/` and everything before 4100 m stay at y = 0. Water depth slows and pushes the car.
- `emap.js`: things are found by the watch (part finder), places come from the old electronic map; dead blocks are copied in at kilometre stones. Saved in the night slot (`map`, `got`).
- `shop.js` + `skin.css`: the workshop is a page of the notebook; the real car goes through the pencil-and-wash finish.
- `body.js`: square watch, one line per need, last line says what to do or points to the nearest find; the button shows the four levels.
- `wild.js` `wdParking`: no steering help when stopping at a place, in a shed, or slow beside one. Road edges slide instead of jamming.

## This round (the night indoors)
- `evening.js`: when she stops for the night she sits on the bed facing the room. The finish in `skin.js` splits the picture by the car's own shell (`evM`): lamp and stove light inside, cold outside. Breath and rain on the glass (wiped with the hand, or drawn on with a finger), curtains, a tin on the burner, tonight's page with a drawing made from the live scene, the radio, lying down. Nothing is required; what was done is written into the morning page. The morning opens with the tailgate.
- `body.js` `bwNav`: while something is near, the watch shows a heading-up chart with a direction, a distance and a name.
- The raised intake is gone; deep water slows and stops the car but does not stall it.

## This round (she draws)
- `sketch.js`: stop anywhere, press F (or 画), look, press again. The player never draws a line and nothing is scored: she does it. The live view is rendered once for ink and once for colour; a pencil follows the outlines that are really there, then the washes come in. Subjects are recognised if they are in the picture (`SB_S`, `SB_W`, `SB_M`), get a handwritten remark, and count: a place fills a dead block of the old map (the drawing is stuck on it), cloth and pipes become a plan. Pages are kept in IndexedDB, hang on a line in the car, appear on the day's page, and can be saved as pictures. While she draws, the storm front waits.
- `awning.js`: the striped cloth at the pump house. Draw it, then the car with it, take it down, fix it on. Rolled on the roof rack while driving, out with a chair, crate, lantern and string of lamps when parked. Sitting there: sunset, dark, stars, then one dry night in the car (`EV.camp`).
- `skin.js`: `nl` (ink only); the shock ring no longer shows as a disc in the corner before any effect has run.
- Checked on stills, one full automatic run from the workshop to relay 6 and touch input on a small screen. Not checked: a real phone, frame rate, how the sounds are.

## This round (the first day without a clock)
- `tonight.js`: the storm is a forecast (rain tonight, west wind), not a pursuer; the day stops getting later at 17:20 and night falls when the player stops for it (`今晚停这儿`, Y). Two free places in the car for lamp / heater / rain tank, swappable. Three places to sleep (petrol station, camp, gauging station) or the roadside, each with its own night: leaks, wind through the door, a noisy roof and rising water, with one small thing to do about each. The morning page lists what came of it; "回到昨天傍晚" goes back to the choice. What was left behind turns up at the pump house, when the limit is gone.
- Drawing is a side activity again: milestones fill the map with one press, the awning can be taken without drawing it.

## This round (driving, and nothing to carry)
- The aim, in the author's words: happy driving and modding, a safe little nest after the end, beautiful scenery; game mechanics may be given up for it.
- `tonight.js`: no limit on what she takes, no crosses or advice in the morning; leaks, draughts and rising water are small things to do, with no bad result. Needs never fall far enough to nag (`body.js`).
- `wild.js`: force builds up and fades, a long roll-out, a wheel that turns in and unwinds, heave/roll/pitch on springs. `ride.js`: her head moves with the car and looks into the bend, she leans towards the glass when rolling, readings clear after a few seconds, the window goes down (Z), and engine, tyres, gravel, wet road, wind, joints, birds and the tape.
- Sounds and the tune `road` are original, synthesised by `art/score/road.py`.
- Checked: steering and obstacle runs at full throttle, one full automatic run to relay 6, sound levels measured. Nobody has listened yet; no real phone, no frame rate.

## This round (her road, her weather)
- `wild.js`: hands on the wheel, turning round or out on the grass, the system never steers; it only slows down before something solid. Hands off and along the road (either direction) it keeps the lane and goes round things. 24 m of country on both sides can be driven on.
- `tonight.js`: the front closes in within the first minutes and hangs 100–350 m behind, nearer when she stops; it never catches her. Showers on two later stretches. Wipers are heard, lamps come on, rain is on the roof while driving.
- `highway.js`, `land.js`: open plain with a stopped goods train, woods, flooded lowland, a pass between bare hills, a wind farm. Wrecks are about a quarter of what they were and nothing burns.
- `glass.js`, `ride.js`: both readings stay; in the leaning view the side panel moves forward with her. Arms are posed last in the frame and stray ones are cleared (the left-behind hand was not reproduced; the cause fixed is that the watch arm was placed before the camera had finished moving).

### Storm light, rain, wind, colour (`air.js`)

- One more step inside the full-screen paint pass, worked out from the depth picture: drifting cloud shadows, coloured distance, a small glow, a dark grade under the wall that keeps warm colours, rain falling along one direction in the world at four distances, drops on the ground, pale bands of wind through grass. Under a roof the near rain stops.
- Added to the scene: headlight beams and tail lamps in dark weather, loose leaves, long strokes of air, a light sideways push on the car in gusts, wind loops.
- Checked on twelve fixed views, driving runs without a bump, one full run to station six, one touch run. In software rendering the whole frame costs about 3% more than before; no real graphics card or phone has been measured.

### Wet road and lamps (`wet.js`)

- From three clips the author filmed (kept out of the repository): darker land under a sky that keeps its light, lamps drawn out into streaks on the wet road, far lamps broken into sparks by drops on the windscreen, orange snow stakes that answer the headlights, empty drying racks (1886–2310 m), one abandoned car with its lamps on (2196 m).
- `cabin.mp3` is synthesised (`score/road.py`); only the loudness of its frequency bands was measured from a clip.

### Headlamps and a steady picture (`lamp.js`)

- Round lamps on the front, on by themselves in the dark or in heavy rain; L (or the button) switches them. The beam is worked out per pixel from the depth picture: flat top, a lift to the right, no cast shadows.
- The painted frame is blended with the previous one after moving it to the present view (things in the car follow the car). The picture had no antialiasing at all before. In software rendering, frame-to-frame jumping while driving fell by about half in the cab and in the middle distance; grass passing close to the car changed little. Not measured on a real graphics card.

### Open country (`wide.js`)

- She can leave the road by up to 62 m; the limit is a steep bank or deep water where there is one. The old limits (24 m, 13 m, 6 m) stopped the car on flat grass. Car, walker and outside camera follow the height of the ground everywhere.
- Large things to turn off for: an airliner (716 m), a flooded village (1985 m), a broken flyover across the road (2536 m), a dead city on the hills (about 2260 m, scenery only). Four small finds stay in the car: blanket, nodding dog, string of lamps, paper windmill.
- Drawing: the world behind the page stops rendering while she draws, canvases are given back afterwards, phones use smaller buffers. A lost graphics context now says so and offers to reload. The reported crash itself was not reproduced here.

### A place of her own (`nest.js`)

- Two sites so far: the kiosk at 1650 m and the ground under the flyover at 2536 m. Thirteen things to build from four materials. Piles lie near the first home and farther out after every storm; big finds sit at the landmarks. Materials ride on the car's roof and are unloaded by coming home.
- The storm comes only when she says so. Nothing is lost by an unfinished house: it leaks, it is darker, it is louder.
- Moving takes the bed, lamps, stove and rug along; the rest stays with a lamp lit, and she can move back at any time.
- Works in the `after` part of the story; the yellow button on the cover goes straight there. A scripted run plays the whole loop, including saving and the move.
