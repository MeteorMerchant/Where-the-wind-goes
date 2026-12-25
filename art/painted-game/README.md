# The playable game with the painted finish

`python3 build.py <game tree> <out.html>` takes the game as it stands (tested on `preview/cabin-contact-0.19.1`, 8c53068) and adds, without editing `drive3/`:

- `skin.js` `paintFrame`: one-pass brush, pencil contour and grade. Resolution drops by itself on slow devices. Quality button "像素" keeps the old finish.
- Windscreen projection from `../valley/glass-hud.js` in place of the dashboard panel, fed by speed, gear, fuel, condition, forecast and shelter. Uses the game's own HUD switch (I). Phones get three larger groups.
- Atlas page: `../ui-notebook` map with real progress and route choice.
- `skin.css`: handwriting, paper buttons, one top row on phones, steering keys no longer hidden under the traveller strip, "更多" for the rest. "改装" also works while moving: it parks first. Cover picture and title unchanged; practice entries folded under one button.

To merge: load `hud fonts`, `atlas`, `glass-hud.js` (part before the valley wrapper), `skin.js` after `game.js`.
Checked with emulated touch: start, seat, throttle + steer together, look, chase view, workshop, cutaway, back, atlas, radio, get out. No real phone, no frame rate measured.
