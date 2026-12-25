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

一条规则：离开白草坡后，云墙以 13.5 m/s 从后面沿公路追来（起点落后 1500 m，最多落后 1750 m，每装一件东西再近 216 m）。停不停、停几处由玩家决定。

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
