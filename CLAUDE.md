# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project
Vanilla JS Tetris on HTML5 Canvas. No build step and no dependencies: do not add a package.json, npm packages, bundlers, or CDN scripts. Run with `python -m http.server 8000` and open http://localhost:8000 (or open index.html directly).

## Conventions
- User-facing text (UI strings in index.html/game.js, README.md) is in Spanish; identifiers and code comments are in English.
- Commits use Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `style:`, `chore:`).
- After changing gameplay, controls, constants, or scoring in game.js, update the matching README sections (use the readme-sync skill).

## Gotchas
- `<canvas id="board">` width/height in index.html must equal `COLS*BLOCK` × `ROWS*BLOCK` from game.js; change both together.
- Piece type index 1–7 is shared by `PIECES` (cell values) and `COLORS`; index 0 is empty and index 8 (`WILD`) is the wildcard cell, which exists only in `COLORS`. Keep them aligned when adding or reordering pieces.
- Controls are listed in three places: the keydown handler in game.js, the controls list in index.html, and the README table.
- All game state lives in module-level `let` variables reset by `init()`; new state must be initialized there too.
