'use strict';

const COLS = 10;
const ROWS = 20;
const BLOCK = 30;

const COLORS = [
  null,
  '#4dd0e1', // I - cyan
  '#ffd54f', // O - yellow
  '#ba68c8', // T - purple
  '#81c784', // S - green
  '#e57373', // Z - red
  '#64b5f6', // J - light blue
  '#ffb74d', // L - orange
  '#ffffff', // 8 - wildcard (drawn with a rainbow gradient, see drawBlock)
];

// Board cell value for wildcard blocks created by the "tint" power-up.
// Not a piece type: PIECES has no entry for it and randomPiece() never picks it.
const WILD = 8;

const PIECES = [
  null,
  [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]], // I
  [[2,2],[2,2]],                               // O
  [[0,3,0],[3,3,3],[0,0,0]],                  // T
  [[0,4,4],[4,4,0],[0,0,0]],                  // S
  [[5,5,0],[0,5,5],[0,0,0]],                  // Z
  [[6,0,0],[6,6,6],[0,0,0]],                  // J
  [[0,0,7],[7,7,7],[0,0,0]],                  // L
];

// Canvas colors per theme (canvas can't read CSS variables for fillStyle directly)
const THEMES = {
  dark:  { grid: '#22222e', highlight: 'rgba(255,255,255,0.12)', ghostAlpha: 0.2 },
  light: { grid: '#e3e5ee', highlight: 'rgba(255,255,255,0.35)', ghostAlpha: 0.35 },
};

// Visual skins. Each `colors` array is aligned with COLORS: 0 = empty, 1–7 = pieces, 8 = WILD.
// `drawBlock(context, px, py, size, fill, color)` paints one cell; `fill` is a color or, for WILD,
// a rainbow gradient, and `color` is always a plain color string (used e.g. for the neon glow).
// `grid` overrides the theme grid color; `starColor` is the color of the WILD ★.
const SKINS = {
  retro: {
    colors: COLORS,
    starColor: '#ffffff',
    drawBlock: drawRetroBlock,
  },
  neon: {
    colors: [null, '#00f0ff', '#fff200', '#ff2bd6', '#39ff14', '#ff3131', '#2f7bff', '#ff9900', '#ffffff'],
    grid: '#16161f',
    starColor: '#ffffff',
    drawBlock: drawNeonBlock,
  },
  pastel: {
    colors: [null, '#a8e6ef', '#fff1a8', '#d9bce9', '#bfe6bf', '#f7bcbc', '#bcd5f7', '#ffd6ae', '#ffffff'],
    starColor: '#5a5a78',
    drawBlock: drawPastelBlock,
  },
  pixel: {
    colors: [null, '#3cbcfc', '#f8b800', '#9878f8', '#58d854', '#e45c10', '#0058f8', '#fc9838', '#ffffff'],
    starColor: '#ffffff',
    drawBlock: drawPixelBlock,
  },
};
const SKIN_KEY = 'tetris-skin';
// Texture dots for the pixel-art skin, as [col, row] on a 10×10 grid inside the block
const PIXEL_DOTS = [[3, 3], [4, 3], [3, 4], [6, 5], [5, 6], [4, 7], [7, 7]];

const LINE_SCORES = [0, 100, 300, 500, 800];

// Power-ups: a special 1x1 piece that triggers its effect where it lands
const POWERUPS = {
  bomb:    { name: 'Bomba',    icon: '💣', color: '#ff8a65' },
  ray:     { name: 'Rayo',     icon: '⚡', color: '#fff176' },
  tint:    { name: 'Tinte',    icon: '🎨', color: '#f48fb1' },
  gravity: { name: 'Gravedad', icon: '⏬', color: '#b39ddb' },
  freeze:  { name: 'Congelar', icon: '❄️', color: '#80deea' },
};
const POWERUP_KINDS = Object.keys(POWERUPS);
const POWERUP_LINES = 5;          // a power-up appears every N cleared lines
const POWERUP_BLOCK_SCORE = 10;   // points per block destroyed by bomb/ray (× level)
const FREEZE_MS = 5000;           // how long "freeze" stops gravity

const MAX_START_LEVEL = 10;       // highest level selectable in the pause menu

// High scores: persisted in localStorage
const HIGHSCORES_KEY = 'tetris.highscores';
const STATS_KEY = 'tetris.stats';          // best combo and max lines ever
const PLAYER_NAME_KEY = 'tetris.playerName';
const HIGHSCORES_MAX = 5;
const NAME_MAX_LENGTH = 12;

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('next-canvas');
const nextCtx = nextCanvas.getContext('2d');
const scoreEl = document.getElementById('score');
const linesEl = document.getElementById('lines');
const levelEl = document.getElementById('level');
const powerEl = document.getElementById('power');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayScore = document.getElementById('overlay-score');
const restartBtn = document.getElementById('restart-btn');
const themeBtn = document.getElementById('theme-toggle');
const pauseMenu = document.getElementById('pause-menu');
const resumeBtn = document.getElementById('resume-btn');
const pauseRestartBtn = document.getElementById('pause-restart-btn');
const controlsBtn = document.getElementById('controls-btn');
const pauseControls = document.getElementById('pause-controls');
const startLevelSelect = document.getElementById('start-level');
const newRecordEl = document.getElementById('new-record');
const nameForm = document.getElementById('name-form');
const nameInput = document.getElementById('name-input');
const recordsEl = document.getElementById('records');
const recordsBody = document.getElementById('records-body');
const bestComboEl = document.getElementById('best-combo');
const maxLinesEl = document.getElementById('max-lines');
const resetRecordsBtn = document.getElementById('reset-records-btn');
const skinSelect = document.getElementById('skin-select');

// UI preferences, not game state: intentionally NOT reset by init() so restarting keeps them
let theme = 'dark';
let skin = loadSkin();
// UI preference: level the next game starts at (applied by init(), not reset by it)
let startLevel = 1;
// False only on the start screen, before the first game: the game state below is not set yet
let started = false;

let board, current, next, score, lines, level, paused, gameOver, lastTime, dropAccum, dropInterval, animId;
let linesToPowerUp, powerUpPending, freezeLeft;
let baseLevel; // starting level of the current game; level never drops below it
let combo, maxCombo;

function createBoard() {
  return Array.from({ length: ROWS }, () => new Array(COLS).fill(0));
}

function randomPiece() {
  const type = Math.floor(Math.random() * 7) + 1;
  const shape = PIECES[type].map(row => [...row]);
  return { type, shape, x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2), y: 0 };
}

function powerUpPiece() {
  const power = POWERUP_KINDS[Math.floor(Math.random() * POWERUP_KINDS.length)];
  return { type: 0, power, shape: [[1]], x: Math.floor(COLS / 2), y: 0 };
}

// Next piece to queue: a power-up if one was earned, otherwise a regular tetromino
function nextPiece() {
  if (powerUpPending) {
    powerUpPending = false;
    return powerUpPiece();
  }
  return randomPiece();
}

function collide(shape, ox, oy) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const nx = ox + c;
      const ny = oy + r;
      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && board[ny][nx]) return true;
    }
  }
  return false;
}

function rotateCW(shape) {
  const rows = shape.length, cols = shape[0].length;
  const result = Array.from({ length: cols }, () => new Array(rows).fill(0));
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      result[c][rows - 1 - r] = shape[r][c];
  return result;
}

function tryRotate() {
  const rotated = rotateCW(current.shape);
  const kicks = [0, -1, 1, -2, 2];
  for (const kick of kicks) {
    if (!collide(rotated, current.x + kick, current.y)) {
      current.shape = rotated;
      current.x += kick;
      return;
    }
  }
}

function merge() {
  for (let r = 0; r < current.shape.length; r++)
    for (let c = 0; c < current.shape[r].length; c++)
      if (current.shape[r][c])
        board[current.y + r][current.x + c] = current.shape[r][c];
}

// A row is complete when every gap can be covered by a wildcard in that same row
function isRowComplete(row) {
  let empty = 0, wild = 0;
  for (const v of row) {
    if (v === 0) empty++;
    else if (v === WILD) wild++;
  }
  return empty <= wild;
}

// Gravity speed in ms per row for a given level
function dropIntervalFor(lvl) {
  return Math.max(100, 1000 - (lvl - 1) * 90);
}

function clearLines() {
  let cleared = 0;
  for (let r = ROWS - 1; r >= 0; r--) {
    if (isRowComplete(board[r])) {
      board.splice(r, 1);
      board.unshift(new Array(COLS).fill(0));
      cleared++;
      r++;
    }
  }
  // combo: consecutive locks that clear at least one line
  combo = cleared ? combo + 1 : 0;
  maxCombo = Math.max(maxCombo, combo);
  if (cleared) {
    lines += cleared;
    score += (LINE_SCORES[cleared] || 0) * level;
    level = baseLevel + Math.floor(lines / 10);
    dropInterval = dropIntervalFor(level);
    linesToPowerUp -= cleared;
    if (linesToPowerUp <= 0) {
      linesToPowerUp += POWERUP_LINES;
      powerUpPending = true;
    }
    updateHUD();
  }
}

// Clears one cell; returns 1 if it held a block (for scoring)
function destroyCell(r, c) {
  if (r < 0 || r >= ROWS || c < 0 || c >= COLS || !board[r][c]) return 0;
  board[r][c] = 0;
  return 1;
}

// Most frequent regular color (1–7) on the board, or 0 if there is none
function mostCommonColor() {
  const counts = new Array(COLORS.length).fill(0);
  for (const row of board)
    for (const v of row)
      if (v && v !== WILD) counts[v]++;
  let best = 0;
  for (let t = 1; t < counts.length; t++)
    if (counts[t] > counts[best]) best = t;
  return counts[best] ? best : 0;
}

// Drops every block to the bottom of its column, removing all holes
function compactBoard() {
  for (let c = 0; c < COLS; c++) {
    const blocks = [];
    for (let r = 0; r < ROWS; r++) if (board[r][c]) blocks.push(board[r][c]);
    for (let r = 0; r < ROWS; r++) {
      const i = r - (ROWS - blocks.length);
      board[r][c] = i >= 0 ? blocks[i] : 0;
    }
  }
}

// Triggers the effect of a landed power-up; the power-up cell itself is consumed
function applyPowerUp(piece) {
  const { x, y, power } = piece;
  let destroyed = 0;
  switch (power) {
    case 'bomb':
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++)
          destroyed += destroyCell(y + dr, x + dc);
      break;
    case 'ray':
      for (let c = 0; c < COLS; c++) destroyed += destroyCell(y, c);
      for (let r = 0; r < ROWS; r++) destroyed += destroyCell(r, x);
      break;
    case 'tint': {
      // Color of the block it landed on; if none (floor or a wildcard), the most common one
      const below = y + 1 < ROWS ? board[y + 1][x] : 0;
      const target = below && below !== WILD ? below : mostCommonColor();
      if (target)
        for (const row of board)
          for (let c = 0; c < COLS; c++)
            if (row[c] === target) row[c] = WILD;
      break;
    }
    case 'gravity':
      compactBoard();
      break;
    case 'freeze':
      freezeLeft = FREEZE_MS;
      break;
  }
  score += destroyed * POWERUP_BLOCK_SCORE * level;
  showPower(`${POWERUPS[power].icon} ${POWERUPS[power].name}`);
}

function showPower(text) {
  powerEl.textContent = text;
}

function ghostY() {
  let gy = current.y;
  while (!collide(current.shape, current.x, gy + 1)) gy++;
  return gy;
}

function hardDrop() {
  const gy = ghostY();
  score += (gy - current.y) * 2;
  current.y = gy;
  lockPiece();
}

function softDrop() {
  if (!collide(current.shape, current.x, current.y + 1)) {
    current.y++;
    score += 1;
    updateHUD();
  } else {
    lockPiece();
  }
}

function lockPiece() {
  if (current.power) applyPowerUp(current);
  else merge();
  clearLines();
  spawn();
}

function spawn() {
  current = next;
  next = nextPiece();
  if (collide(current.shape, current.x, current.y)) {
    endGame();
  }
  drawNext();
}

function updateHUD() {
  scoreEl.textContent = score.toLocaleString();
  linesEl.textContent = lines;
  levelEl.textContent = level;
}

function drawBlock(context, x, y, colorIndex, size, alpha) {
  if (!colorIndex) return;
  const s = SKINS[skin];
  const px = x * size, py = y * size;
  context.globalAlpha = alpha ?? 1;
  const color = s.colors[colorIndex];
  const fill = colorIndex === WILD ? wildGradient(context, s.colors, px, py, size) : color;
  s.drawBlock(context, px, py, size, fill, color);
  // Reset the neon glow so it doesn't leak into the grid, icons or the NEXT preview
  context.shadowBlur = 0;
  context.shadowColor = 'transparent';
  if (colorIndex === WILD) drawIcon(context, '★', px, py, size, s.starColor);
  context.globalAlpha = 1;
}

// Rainbow fill for wildcard cells, built from the skin's Z, O, S and J colors
function wildGradient(context, colors, px, py, size) {
  const grad = context.createLinearGradient(px, py, px + size, py + size);
  grad.addColorStop(0, colors[5]);
  grad.addColorStop(0.33, colors[2]);
  grad.addColorStop(0.66, colors[4]);
  grad.addColorStop(1, colors[6]);
  return grad;
}

// Retro: square blocks, flat colors and a thin top highlight
function drawRetroBlock(context, px, py, size, fill) {
  context.fillStyle = fill;
  context.fillRect(px + 1, py + 1, size - 2, size - 2);
  context.fillStyle = THEMES[theme].highlight;
  context.fillRect(px + 1, py + 1, size - 2, 4);
}

// Neon: glowing outline over a dim translucent fill (meant for a black board)
function drawNeonBlock(context, px, py, size, fill, color) {
  const alpha = context.globalAlpha;
  context.shadowColor = color;
  context.shadowBlur = size * 0.5;
  context.globalAlpha = alpha * 0.3;
  context.fillStyle = fill;
  context.fillRect(px + 3, py + 3, size - 6, size - 6);
  context.globalAlpha = alpha;
  context.strokeStyle = fill;
  context.lineWidth = 2;
  context.strokeRect(px + 3, py + 3, size - 6, size - 6);
}

// Rounded-rectangle path built with arcTo (works without ctx.roundRect)
function roundRectPath(context, x, y, w, h, r) {
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + w, y, x + w, y + h, r);
  context.arcTo(x + w, y + h, x, y + h, r);
  context.arcTo(x, y + h, x, y, r);
  context.arcTo(x, y, x + w, y, r);
  context.closePath();
}

// Pastel: soft colors, rounded corners and a soft gloss
function drawPastelBlock(context, px, py, size, fill) {
  roundRectPath(context, px + 1.5, py + 1.5, size - 3, size - 3, size * 0.22);
  context.fillStyle = fill;
  context.fill();
  context.strokeStyle = 'rgba(0, 0, 0, 0.12)';
  context.lineWidth = 1;
  context.stroke();
  roundRectPath(context, px + 5, py + 4, size - 10, size * 0.2, size * 0.1);
  context.fillStyle = 'rgba(255, 255, 255, 0.45)';
  context.fill();
}

// Pixel art: 10×10 "pixel" texture with outline, bevel and dither dots
function drawPixelBlock(context, px, py, size, fill) {
  const p = size / 10;
  context.fillStyle = fill;
  context.fillRect(px, py, size, size);
  // dark outline
  context.fillStyle = 'rgba(0, 0, 0, 0.45)';
  context.fillRect(px, py, size, p);
  context.fillRect(px, py + size - p, size, p);
  context.fillRect(px, py + p, p, size - 2 * p);
  context.fillRect(px + size - p, py + p, p, size - 2 * p);
  // light bevel (top / left)
  context.fillStyle = 'rgba(255, 255, 255, 0.5)';
  context.fillRect(px + p, py + p, size - 3 * p, p);
  context.fillRect(px + p, py + 2 * p, p, size - 4 * p);
  // dark bevel (bottom / right)
  context.fillStyle = 'rgba(0, 0, 0, 0.25)';
  context.fillRect(px + 2 * p, py + size - 2 * p, size - 3 * p, p);
  context.fillRect(px + size - 2 * p, py + 2 * p, p, size - 4 * p);
  // texture
  context.fillStyle = 'rgba(255, 255, 255, 0.3)';
  for (const [c, r] of PIXEL_DOTS) context.fillRect(px + c * p, py + r * p, p, p);
}

function drawIcon(context, icon, px, py, size, color) {
  context.fillStyle = color;
  context.font = `${Math.round(size * 0.6)}px sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(icon, px + size / 2, py + size / 2 + 1);
}

function drawPowerUp(context, x, y, power, size, alpha) {
  const px = x * size, py = y * size;
  context.globalAlpha = alpha ?? 1;
  context.fillStyle = POWERUPS[power].color;
  context.fillRect(px + 1, py + 1, size - 2, size - 2);
  context.strokeStyle = '#ffffff';
  context.lineWidth = 2;
  context.strokeRect(px + 2, py + 2, size - 4, size - 4);
  drawIcon(context, POWERUPS[power].icon, px, py, size, '#000000');
  context.globalAlpha = 1;
}

// Draws a whole piece (regular or power-up) with its top-left cell at (ox, oy)
function drawPiece(context, piece, ox, oy, size, alpha) {
  for (let r = 0; r < piece.shape.length; r++)
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (!piece.shape[r][c]) continue;
      if (piece.power) drawPowerUp(context, ox + c, oy + r, piece.power, size, alpha);
      else drawBlock(context, ox + c, oy + r, piece.shape[r][c], size, alpha);
    }
}

function drawGrid() {
  ctx.strokeStyle = SKINS[skin].grid || THEMES[theme].grid;
  ctx.lineWidth = 0.5;
  for (let c = 1; c < COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(c * BLOCK, 0);
    ctx.lineTo(c * BLOCK, ROWS * BLOCK);
    ctx.stroke();
  }
  for (let r = 1; r < ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * BLOCK);
    ctx.lineTo(COLS * BLOCK, r * BLOCK);
    ctx.stroke();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();

  // board
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      drawBlock(ctx, c, r, board[r][c], BLOCK);

  // after game over the spawned piece overlaps the stack: don't draw it
  if (gameOver) return;

  drawPiece(ctx, current, current.x, ghostY(), BLOCK, THEMES[theme].ghostAlpha);
  drawPiece(ctx, current, current.x, current.y, BLOCK);
}

function drawNext() {
  const NB = 30;
  nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
  const shape = next.shape;
  const offX = Math.floor((4 - shape[0].length) / 2);
  const offY = Math.floor((4 - shape.length) / 2);
  drawPiece(nextCtx, next, offX, offY, NB);
}

// ---- High scores (localStorage) ----

function readStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null; // storage unavailable or corrupt JSON
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable or full: records just won't persist
  }
}

function isCount(n) {
  return Number.isFinite(n) && n >= 0;
}

// Top scores, sorted best first; invalid entries are dropped
function loadHighScores() {
  const data = readStorage(HIGHSCORES_KEY);
  if (!Array.isArray(data)) return [];
  return data
    .filter(e => e && typeof e.name === 'string' && isCount(e.score) && isCount(e.lines))
    .map(e => ({ name: e.name.slice(0, NAME_MAX_LENGTH), score: e.score, lines: e.lines }))
    .sort((a, b) => b.score - a.score)
    .slice(0, HIGHSCORES_MAX);
}

function loadStats() {
  const data = readStorage(STATS_KEY);
  return {
    bestCombo: data && isCount(data.bestCombo) ? data.bestCombo : 0,
    maxLines: data && isCount(data.maxLines) ? data.maxLines : 0,
  };
}

function loadPlayerName() {
  const name = readStorage(PLAYER_NAME_KEY);
  return typeof name === 'string' ? name.slice(0, NAME_MAX_LENGTH) : '';
}

// Position (0-based) the score would take in the top, or -1 if it doesn't make it
function highScoreRank(value) {
  if (value <= 0) return -1;
  const scores = loadHighScores();
  const rank = scores.findIndex(e => value > e.score);
  if (rank !== -1) return rank;
  return scores.length < HIGHSCORES_MAX ? scores.length : -1;
}

// Inserts an entry and returns its index in the saved table (-1 if it didn't fit)
function saveHighScore(entry) {
  const scores = loadHighScores();
  const rank = highScoreRank(entry.score);
  if (rank === -1) return -1;
  scores.splice(rank, 0, entry);
  writeStorage(HIGHSCORES_KEY, scores.slice(0, HIGHSCORES_MAX));
  return rank;
}

// Records this game's best combo and lines if they beat the stored ones
function saveStats() {
  const stats = loadStats();
  writeStorage(STATS_KEY, {
    bestCombo: Math.max(stats.bestCombo, maxCombo),
    maxLines: Math.max(stats.maxLines, lines),
  });
}

// Rebuilds the records table; player names go through textContent only
function renderHighScores(highlight = -1) {
  const scores = loadHighScores();
  recordsBody.replaceChildren();
  if (!scores.length) {
    const tr = document.createElement('tr');
    tr.className = 'empty';
    const td = document.createElement('td');
    td.colSpan = 4;
    td.textContent = 'Aún no hay records';
    tr.append(td);
    recordsBody.append(tr);
  }
  scores.forEach((e, i) => {
    const tr = document.createElement('tr');
    if (i === highlight) tr.className = 'highlight';
    for (const text of [i + 1, e.name, e.score.toLocaleString(), e.lines]) {
      const td = document.createElement('td');
      td.textContent = text;
      tr.append(td);
    }
    recordsBody.append(tr);
  });
  const stats = loadStats();
  bestComboEl.textContent = stats.bestCombo;
  maxLinesEl.textContent = stats.maxLines;
}

function showStartScreen() {
  overlayTitle.textContent = 'TETRIS';
  overlayScore.textContent = '';
  newRecordEl.classList.add('hidden');
  nameForm.classList.add('hidden');
  recordsEl.classList.remove('hidden');
  restartBtn.textContent = 'Jugar';
  renderHighScores();
  overlay.classList.remove('hidden');
}

function endGame() {
  gameOver = true;
  cancelAnimationFrame(animId);
  draw(); // show the final board (with the last locked piece)
  saveStats();
  overlayTitle.textContent = 'GAME OVER';
  overlayScore.textContent =
    `Puntuación: ${score.toLocaleString()} · Líneas: ${lines} · Mejor combo: ${maxCombo}`;
  restartBtn.textContent = 'Reiniciar';
  recordsEl.classList.remove('hidden');
  renderHighScores();

  const rank = highScoreRank(score);
  if (rank !== -1) {
    newRecordEl.textContent = `¡Nuevo récord! Entras en el top ${HIGHSCORES_MAX} (puesto ${rank + 1})`;
    newRecordEl.classList.remove('hidden');
    nameInput.value = loadPlayerName();
    nameForm.classList.remove('hidden');
  } else {
    newRecordEl.classList.add('hidden');
    nameForm.classList.add('hidden');
  }
  overlay.classList.remove('hidden');
  if (rank !== -1) {
    nameInput.focus();
    nameInput.select();
  }
}

function submitName(e) {
  e.preventDefault();
  if (!gameOver || nameForm.classList.contains('hidden')) return;
  const name = nameInput.value.trim().slice(0, NAME_MAX_LENGTH) || 'Jugador';
  writeStorage(PLAYER_NAME_KEY, name);
  const rank = saveHighScore({ name, score, lines });
  nameForm.classList.add('hidden');
  nameInput.blur();
  renderHighScores(rank);
}

function resetRecords() {
  resetRecordsBtn.blur();
  if (!confirm('¿Borrar todos los records? Esta acción no se puede deshacer.')) return;
  try {
    localStorage.removeItem(HIGHSCORES_KEY);
    localStorage.removeItem(STATS_KEY);
  } catch {
    // storage unavailable: nothing to clear
  }
  renderHighScores();
}

// Removes focus from menu buttons/select so Space/Enter can't re-press them after closing
function blurActive() {
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
}

function setControlsVisible(visible) {
  pauseControls.classList.toggle('hidden', !visible);
  controlsBtn.setAttribute('aria-expanded', String(visible));
  controlsBtn.textContent = visible ? 'Ocultar controles' : 'Ver controles';
}

function openPauseMenu() {
  if (gameOver || paused) return;
  paused = true;
  cancelAnimationFrame(animId);
  setControlsVisible(false);
  startLevelSelect.value = String(startLevel);
  pauseMenu.classList.remove('hidden');
  resumeBtn.focus();
}

function closePauseMenu() {
  if (!paused) return;
  paused = false;
  pauseMenu.classList.add('hidden');
  blurActive();
  // Restart timing so the time spent paused doesn't cause an instant drop
  lastTime = performance.now();
  dropAccum = 0;
  cancelAnimationFrame(animId);
  animId = requestAnimationFrame(loop);
}

function togglePause() {
  if (paused) closePauseMenu();
  else openPauseMenu();
}

function loop(ts) {
  const dt = ts - lastTime;
  lastTime = ts;
  if (freezeLeft > 0) {
    // "freeze" power-up: gravity is stopped, the player can still move and drop
    freezeLeft = Math.max(0, freezeLeft - dt);
    dropAccum = 0;
    showPower(freezeLeft > 0 ? `❄️ ${(freezeLeft / 1000).toFixed(1)}s` : '—');
  } else {
    dropAccum += dt;
  }
  if (dropAccum >= dropInterval) {
    dropAccum = 0;
    if (!collide(current.shape, current.x, current.y + 1)) {
      current.y++;
    } else {
      lockPiece();
    }
  }
  // lockPiece() may have ended the game; cancelAnimationFrame in endGame() can't
  // cancel the frame currently running, so stop scheduling here
  if (gameOver) return;
  draw();
  animId = requestAnimationFrame(loop);
}

function init() {
  started = true;
  board = createBoard();
  score = 0;
  lines = 0;
  baseLevel = startLevel;
  level = baseLevel;
  paused = false;
  gameOver = false;
  dropInterval = dropIntervalFor(level);
  dropAccum = 0;
  linesToPowerUp = POWERUP_LINES;
  powerUpPending = false;
  freezeLeft = 0;
  combo = 0;
  maxCombo = 0;
  showPower('—');
  lastTime = performance.now();
  next = randomPiece();
  spawn();
  updateHUD();
  overlay.classList.add('hidden');
  pauseMenu.classList.add('hidden');
  blurActive();
  cancelAnimationFrame(animId);
  animId = requestAnimationFrame(loop);
}

const GAME_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'KeyX', 'Space', 'KeyP', 'Escape'];

document.addEventListener('keydown', e => {
  // If the skin selector kept focus (e.g. reselecting the same skin fires no "change"),
  // don't let game keys change it: drop focus and handle them as game input
  if (e.target === skinSelect && GAME_KEYS.includes(e.code)) {
    e.preventDefault();
    skinSelect.blur();
  }
  // Typing in a text field (player name) must not move pieces or open the menu
  if (e.target instanceof HTMLInputElement) return;
  // Start screen: no game to pause or control yet
  if (!started) return;
  // Leave browser shortcuts (e.g. Ctrl+P to print) alone
  if ((e.code === 'KeyP' || e.code === 'Escape') && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    // Holding the key must not toggle the menu over and over
    if (e.repeat) return;
    togglePause();
    return;
  }
  // Menu open or game over: block every gameplay input (menu controls still get their own keys)
  if (paused || gameOver) return;
  switch (e.code) {
    case 'ArrowLeft':
      if (!collide(current.shape, current.x - 1, current.y)) current.x--;
      break;
    case 'ArrowRight':
      if (!collide(current.shape, current.x + 1, current.y)) current.x++;
      break;
    case 'ArrowDown':
      softDrop();
      break;
    case 'ArrowUp':
    case 'KeyX':
      tryRotate();
      break;
    case 'Space':
      e.preventDefault();
      hardDrop();
      break;
  }
  updateHUD();
});

restartBtn.addEventListener('click', () => {
  // Drop focus so Space/Enter during play don't re-trigger the button
  restartBtn.blur();
  init();
});
nameForm.addEventListener('submit', submitName);
resetRecordsBtn.addEventListener('click', resetRecords);
resumeBtn.addEventListener('click', closePauseMenu);
pauseRestartBtn.addEventListener('click', init);
controlsBtn.addEventListener('click', () => {
  setControlsVisible(pauseControls.classList.contains('hidden'));
});

for (let l = 1; l <= MAX_START_LEVEL; l++) {
  const opt = document.createElement('option');
  opt.value = String(l);
  opt.textContent = String(l);
  startLevelSelect.appendChild(opt);
}
startLevelSelect.addEventListener('change', () => {
  startLevel = Number(startLevelSelect.value);
});

themeBtn.addEventListener('click', () => {
  theme = theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  themeBtn.setAttribute('aria-pressed', String(theme === 'light'));
  themeBtn.textContent = theme === 'light' ? '🌙 Modo oscuro' : '☀️ Modo claro';
  // Repaint so the change shows even while paused or after game over
  if (started) {
    draw();
    drawNext();
  }
  // Give focus back to the game so Space doesn't re-trigger the button
  themeBtn.blur();
});

// Saved skin, falling back to retro if storage is unavailable or the value is unknown
function loadSkin() {
  try {
    const saved = localStorage.getItem(SKIN_KEY);
    return Object.hasOwn(SKINS, saved) ? saved : 'retro';
  } catch {
    return 'retro';
  }
}

function applySkin(name) {
  skin = Object.hasOwn(SKINS, name) ? name : 'retro';
  document.documentElement.dataset.skin = skin;
  skinSelect.value = skin;
}

skinSelect.addEventListener('change', () => {
  applySkin(skinSelect.value);
  try { localStorage.setItem(SKIN_KEY, skin); } catch { /* storage unavailable: keep it for this session */ }
  // Repaint so the change shows even while paused or after game over
  if (started) {
    draw();
    drawNext();
  }
  // Give focus back to the game so arrows/Space don't change the selection
  skinSelect.blur();
});

applySkin(skin);
showStartScreen();
