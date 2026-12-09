---
name: readme-sync
description: Bring the Spanish README.md back in sync with game.js and index.html after gameplay, controls, constants, scoring or structure changes. Use after editing game logic or when the README may have drifted.
---

README.md documents the code in detail. After changes, compare it against the current game.js and index.html and fix only the parts that drifted:

- **Qué hace el proyecto**: the feature list (board size, pieces, rotation and wall kicks, drops, ghost, preview, scoring, levels, pause and game over).
- **Controles** table: must match the `keydown` switch in game.js and the controls `<ul>` in index.html.
- **Cómo funciona › index.html**: canvas size (`COLS*BLOCK` × `ROWS*BLOCK`) and the panel contents.
- **Cómo funciona › game.js**: function names (`rotateCW`, `collide`, `tryRotate`, `loop`, `clearLines`, `ghostY`…), the kick offsets, the `LINE_SCORES` values, drop points, the level rule and the speed formula `max(100, 1000 − (level − 1) × 90)`.
- **Flujo del juego** diagram: the init / loop / keydown flow.
- **Personalización** table: constant names and default values.
- **Estructura del proyecto**: the file tree and the "~N líneas" note for game.js (check with `wc -l game.js`).
- **Tabla de contenidos**: add or remove anchors if headings changed.

Rules: write in Spanish and match the existing tone and formatting (tables, backticks, _italics_ for English terms). Don't rewrite sections that are still correct. At the end, list which sections changed.
