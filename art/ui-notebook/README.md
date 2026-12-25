# Her notebook: the chosen interface

Direction A of `art/ui-directions`, now with the road atlas. While driving, readings are on the windscreen (`art/valley/glass-hud.js`); everything here is hers: title, contents list, atlas.

- `relief.c` drowned valleys and islands, then stream-power erosion over priority-flood drainage. `atlas.py` lights it as a printed relief map, finds roads as cheapest paths over the ground, adds folds, wear and the washed-out corner she has not reached. Output `atlas.webp` (2400x1500) and `atlas.json` (places, road lines). Invented country; no map data or existing map used. Needs numpy, opencv, scikit-image.
- `ui.src.html`: tags, sea names, routes, note slips. Drag, wheel, pinch, + / -. Solid pink driven, dashed pink today, dashed blue undecided. M atlas, Tab contents, Esc.
- `python3 build.py out.html` (fonts: Xiaolai SC, Noto Sans SC, OFL 1.1).

Western plain, Baicao slope, the fork, wind tower and gauging station follow `route.js`; their positions on the sheet, and the other names, days and notes, are placeholders for the author to approve. Not connected to the game.
