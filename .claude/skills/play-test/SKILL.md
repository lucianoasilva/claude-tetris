---
name: play-test
description: Serve the Tetris game locally and check it in a real browser (renders, controls, pause, game over, restart, console errors). Use after changing game.js, index.html or style.css, or when asked to verify the game works.
---

Verify the game end to end in a browser.

1. From the repo root, start a static server in the background: `python -m http.server 8000`.
2. Open http://localhost:8000 with the available browser tool (Claude in Chrome or the built-in browser; load its skill first).
3. Check, and note pass/fail for each:
   - The board canvas renders with the grid, a falling piece and its ghost piece.
   - The NEXT preview shows a piece.
   - ← / → move, ↑ and X rotate (including next to a wall), ↓ soft-drops and increments SCORE, Space hard-drops.
   - P shows the PAUSA overlay and pressing P again resumes and hides it.
   - Letting pieces stack to the top shows the GAME OVER overlay with the score, the game stops, and "Reiniciar" restarts with SCORE/LINES/LEVEL reset.
   - The console has no errors.
4. Stop the server.
5. Report a short pass/fail list, including any bugs observed, with screenshots if useful.

If no browser tool is available, run `node --check game.js`. Say clearly that only a syntax check was done, not a visual or gameplay check.
