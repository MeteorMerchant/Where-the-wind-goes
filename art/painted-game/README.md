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
