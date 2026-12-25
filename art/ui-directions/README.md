# Interface directions, same painted picture

Picture style is approved (`art/valley`); lettering and UI were not. `art/ui-painted` (brush title, parchment, swatch buttons) is superseded.

- **A, her notebook**: Xiaolai SC handwriting straight on the picture, pencil-ringed choice, contents list on graph paper (she studied mechanical engineering). Recommended.
- **B, road signs**: Noto Sans SC heavy on chipped enamel; green / blue / yellow carry direction / shelter / hazard.
- **C, quiet narration**: Noto Serif SC, no panels, thin rules.

`icons.js`: original line drawings with loose tint, shared by all three. `textures.py`: generated paper, wear, bleach. `python3 build.py out.html` builds the clickable page (keys 1/2/3, Esc). Fonts SIL OFL 1.1, subset at build time.
Not done: atlas page in these styles, item actions, integration into the game. No runtime files touched.
