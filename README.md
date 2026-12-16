# Tetris

Implementación del clásico **Tetris** en JavaScript vanilla, usando HTML5 Canvas y CSS. Sin dependencias externas, sin frameworks, sin proceso de build: solo abrir y jugar.

![Tech](https://img.shields.io/badge/HTML5-Canvas-orange)
![Tech](https://img.shields.io/badge/CSS3-blueviolet)
![Tech](https://img.shields.io/badge/JavaScript-Vanilla-yellow)

---

## Tabla de contenidos

- [Tetris](#tetris)
  - [Tabla de contenidos](#tabla-de-contenidos)
  - [Qué hace el proyecto](#qué-hace-el-proyecto)
  - [Cómo ejecutar el juego](#cómo-ejecutar-el-juego)
    - [Opción 1: abrir el archivo directamente](#opción-1-abrir-el-archivo-directamente)
    - [Opción 2: servidor local (recomendado)](#opción-2-servidor-local-recomendado)
  - [Controles](#controles)
  - [Menú de pausa](#menú-de-pausa)
  - [Power-ups](#power-ups)
  - [Tabla de records](#tabla-de-records)
  - [Skins](#skins)
  - [Cómo funciona](#cómo-funciona)
    - [1. `index.html`](#1-indexhtml)
    - [2. `style.css`](#2-stylecss)
    - [3. `game.js`](#3-gamejs)
    - [Flujo del juego](#flujo-del-juego)
  - [Tecnologías](#tecnologías)
  - [Estructura del proyecto](#estructura-del-proyecto)
  - [Personalización](#personalización)
  - [Licencia](#licencia)

---

## Qué hace el proyecto

Es una versión jugable del Tetris clásico con todas las mecánicas que esperarías:

- Tablero de **10 × 20** celdas.
- Las **7 piezas estándar** (I, O, T, S, Z, J, L) con colores diferenciados.
- **Rotación** con _wall kicks_ básicos (pequeños desplazamientos para que la pieza pueda rotar pegada a la pared).
- **Soft drop** (bajada acelerada) y **hard drop** (caída instantánea).
- **Pieza fantasma** (_ghost piece_): muestra dónde aterrizará la pieza actual.
- **Vista previa** de la siguiente pieza.
- **Sistema de puntuación** clásico de Tetris (100 / 300 / 500 / 800 multiplicado por nivel).
- **Niveles** que aumentan cada 10 líneas y aceleran la caída, con **nivel inicial** configurable (1–10).
- **Power-ups aleatorios**: cada 5 líneas aparece una pieza especial (Bomba, Rayo, Tinte, Gravedad o Congelar). Ver [Power-ups](#power-ups).
- **Pantalla de inicio** con la tabla de records: la partida empieza al pulsar **Jugar**.
- **Tabla de records local** (top 5 con nombre, mejor combo y líneas máximas) guardada en `localStorage`. Ver [Tabla de records](#tabla-de-records).
- **Menú de pausa** (`P` o `Escape`) con Reanudar, Reiniciar, Ver controles y selector de nivel inicial. Ver [Menú de pausa](#menú-de-pausa).
- **Game Over** con opción de reinicio.
- **Tema oscuro / claro**: el modo oscuro es el predeterminado y un botón en el panel lateral alterna al modo claro (se mantiene al reiniciar la partida).
- **Skins visuales**: Retro, Neon, Pastel y Pixel art, seleccionables desde el panel lateral sin recargar; la elección se guarda en `localStorage`. Ver [Skins](#skins).

---

## Cómo ejecutar el juego

No hay nada que instalar ni compilar. Tienes dos opciones:

### Opción 1: abrir el archivo directamente

```bash
open index.html        # macOS
xdg-open index.html    # Linux
start index.html       # Windows
```

### Opción 2: servidor local (recomendado)

Cualquier servidor estático funciona. Algunos ejemplos:

```bash
# Con Python 3
python3 -m http.server 8000

# Con Node.js (npx)
npx serve .

# Con PHP
php -S localhost:8000
```

Después abre `http://localhost:8000` en el navegador.

---

## Controles

| Tecla     | Acción                            |
| --------- | --------------------------------- |
| `←` / `→` | Mover la pieza horizontalmente    |
| `↑` o `X` | Rotar la pieza en sentido horario |
| `↓`       | Soft drop (bajar más rápido)      |
| `Espacio` | Hard drop (caída instantánea)     |
| `P` / `Escape` | Abrir / cerrar el menú de pausa |

---

## Menú de pausa

Al pulsar `P` o `Escape` el juego se detiene y aparece un menú con:

- **Reanudar**: cierra el menú y continúa la partida (también con `P` o `Escape`). El temporizador de caída se reinicia, así que la pieza no baja de golpe al volver.
- **Reiniciar**: empieza una partida nueva sin recargar la página.
- **Ver controles**: muestra u oculta la lista de teclas dentro del menú.
- **Nivel inicial**: selector del 1 al 10 con el nivel con el que empezará la **próxima** partida (no cambia la actual). La velocidad inicial es la de ese nivel y el nivel sigue subiendo cada 10 líneas a partir de él. La elección se mantiene al reiniciar.

Mientras el menú está abierto se ignoran todas las teclas de juego (flechas, `X`, `Espacio`), y al cerrarlo se quita el foco de los botones para que `Espacio`/`Enter` no vuelvan a pulsarlos.

## Power-ups

Cada **5 líneas** eliminadas, la siguiente pieza de la cola (visible en `NEXT`) es un **power-up**: una pieza especial de 1 × 1 con un icono. Se mueve y se suelta como cualquier otra pieza, y al aterrizar se consume y dispara su efecto en ese punto. El tipo se elige al azar:

| Power-up    | Efecto                                                                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 💣 Bomba    | Destruye los bloques del área 3 × 3 centrada donde cae.                                                                                                      |
| ⚡ Rayo     | Limpia la fila y la columna completas donde cae.                                                                                                             |
| 🎨 Tinte    | Convierte todos los bloques del color sobre el que cae (o, si cae al suelo, del color más frecuente) en **comodines** ★.                                     |
| ⏬ Gravedad | Compacta el tablero: cada bloque cae hasta el fondo de su columna y desaparecen los huecos.                                                                 |
| ❄️ Congelar | Detiene la caída automática durante 5 s (la cuenta atrás se ve en el panel). Se puede seguir moviendo, rotando y soltando la pieza.                          |

- **Comodines**: cada comodín de una fila cubre un hueco de esa misma fila. Una fila se elimina cuando tiene tantos comodines como huecos o más (por ejemplo, 9 bloques con al menos un comodín y 1 hueco).
- **Puntos**: la Bomba y el Rayo suman 10 puntos por bloque destruido × nivel. Las líneas que se completen después de un efecto (comodines, gravedad) puntúan como siempre.
- El panel `POWER-UP` muestra el último power-up activado.

---

## Tabla de records

Las mejores puntuaciones se guardan en el navegador (`localStorage`), así que sobreviven a recargar la página:

- **Top 5** con nombre del jugador, puntos y líneas. Se muestra en la pantalla de inicio y en el overlay de **Game Over**.
- Si la puntuación de la partida entra en el top 5, el Game Over lo anuncia (con el puesto) y pide un nombre (máx. 12 caracteres; se propone el último usado). Al pulsar `Enter` o **Guardar**, la entrada aparece resaltada en la tabla. Mientras se escribe, las teclas no mueven piezas.
- Debajo de la tabla se muestran el **mejor combo** (piezas seguidas que eliminan al menos una línea) y las **líneas máximas** conseguidas en una partida. Se guardan aparte del top 5, aunque la partida no entre en él.
- El botón **Borrar records** (con confirmación) vacía la tabla y estas dos estadísticas.

---

## Skins

El selector `SKIN` del panel lateral cambia la apariencia de los bloques (tablero, pieza fantasma y vista `NEXT`) al instante, incluso en pausa o tras el Game Over:

| Skin      | Aspecto                                                                                     |
| --------- | ------------------------------------------------------------------------------------------- |
| Retro     | Bloques cuadrados con colores planos (el estilo original). Es la skin predeterminada.       |
| Neon      | Fondo negro y bloques con contorno brillante (efecto _glow_ con `shadowBlur`).              |
| Pastel    | Colores suaves y bordes redondeados.                                                         |
| Pixel art | Cada bloque lleva una textura de píxeles con contorno, relieve y puntos de tramado.         |

- La skin elegida se guarda en `localStorage` (clave `tetris-skin`) y se restaura al recargar; si el valor guardado no es válido se usa Retro.
- Es independiente del tema claro / oscuro: Neon siempre usa el tablero negro, pero el resto de la página sigue el tema.
- Los comodines ★ mantienen su degradado arcoíris y los power-ups su icono en todas las skins.

---

## Cómo funciona

El juego se compone de tres archivos que cooperan:

### 1. `index.html`

Define la estructura visual:

- Un `<canvas id="board">` de **300 × 600** píxeles donde se renderiza el tablero.
- Un panel lateral con `SCORE`, `LINES`, `LEVEL`, `POWER-UP` (último power-up activado o cuenta atrás de Congelar), vista de la siguiente pieza, el botón de tema claro/oscuro, el selector de skin y la lista de controles.
- Un overlay para la pantalla de inicio y el estado **GAME OVER**, con el formulario de nombre, la tabla de records (`#records`) y el botón **Jugar** / **Reiniciar**.
- Un overlay para el **menú de pausa** (botones Reanudar, Reiniciar y Ver controles, lista de teclas y selector `Nivel inicial`).

### 2. `style.css`

Aporta el aspecto visual con estética _dark / retro arcade_: fondo oscuro, tipografía monoespaciada para los marcadores y _backdrop blur_ en los overlays. Los colores se definen como variables CSS en `:root` (tema oscuro) y se sobrescriben con `[data-theme="light"]` para el tema claro. La skin Neon pinta el fondo del tablero de negro mediante `[data-skin="neon"]`.

### 3. `game.js`

Contiene toda la lógica del juego. A grandes rasgos:

- **Modelo del tablero**: una matriz `ROWS × COLS` donde cada celda guarda `0` (vacía) o un índice de color (1–7) que identifica la pieza; el valor `8` (`WILD`) marca un comodín.
- **Piezas**: definidas como matrices cuadradas. Para rotar se calcula la transposición + reverso de filas (`rotateCW`).
- **Detección de colisiones** (`collide`): comprueba que ninguna celda de la pieza salga del tablero ni se solape con bloques ya fijados.
- **Wall kicks** (`tryRotate`): si la rotación choca, intenta desplazar la pieza ±1 y ±2 columnas antes de descartar el giro.
- **Game loop** (`loop`): basado en `requestAnimationFrame`, acumula el tiempo transcurrido y baja la pieza una fila cuando se supera `dropInterval`.
- **Limpieza de líneas** (`clearLines`): recorre el tablero de abajo hacia arriba; cada fila completa (`isRowComplete`: sin huecos, o con no más huecos que comodines) se elimina y se inserta una vacía en la cima.
- **Power-ups** (`nextPiece`, `powerUpPiece`, `applyPowerUp`): cada `POWERUP_LINES` líneas se marca un power-up pendiente y la siguiente pieza generada es una de 1 × 1 con la propiedad `power`. En `lockPiece()` no se fija en el tablero: se aplica su efecto (`destroyCell`, `compactBoard`, `mostCommonColor`…) y después se llama a `clearLines()`. Congelar usa `freezeLeft`, que `loop` descuenta en lugar de acumular `dropAccum`.
- **Puntuación**: usa la tabla clásica `[0, 100, 300, 500, 800]` multiplicada por el nivel actual; el hard drop suma 2 puntos por celda recorrida y el soft drop 1 punto por fila.
- **Nivel y velocidad**: la partida empieza en `startLevel` (elegido en el menú de pausa y guardado en `baseLevel` por `init()`); el nivel es `baseLevel + floor(lines / 10)`, así que nunca baja del inicial. La velocidad de caída (`dropIntervalFor`) se calcula como `max(100, 1000 − (level − 1) × 90)` milisegundos.
- **Pausa** (`openPauseMenu`, `closePauseMenu`, `togglePause`): al abrir se cancela el `requestAnimationFrame`; al cerrar se reinician `lastTime` y `dropAccum` y se quita el foco del elemento activo (`blurActive`). Con `paused` activo el `keydown` ignora todas las teclas de juego.
- **Ghost piece** (`ghostY`): proyecta la posición final de la pieza actual hacia abajo y la dibuja con `globalAlpha = 0.2` (0.35 en el tema claro).
- **Combos** (`combo`, `maxCombo`): `clearLines()` suma 1 a `combo` si la pieza fijada elimina líneas y lo pone a 0 si no; `maxCombo` guarda el máximo de la partida.
- **Records** (`loadHighScores`, `highScoreRank`, `saveHighScore`, `saveStats`, `renderHighScores`): leen y escriben `localStorage` (claves `tetris.highscores`, `tetris.stats` y `tetris.playerName`) protegidos con `try/catch` y validando el JSON. La tabla se construye con `textContent`, nunca con `innerHTML`.
- **Tema** (`THEMES`, `theme`): el canvas toma de aquí el color de la cuadrícula, el brillo de los bloques y la opacidad del ghost; `theme` no se reinicia en `init()` (igual que `startLevel` y `skin`).
- **Skins** (`SKINS`, `skin`): cada skin tiene su propia paleta de 9 colores alineada con `COLORS` (0 vacío, 1–7 piezas, 8 comodín) y su función de dibujo (`drawRetroBlock`, `drawNeonBlock`, `drawPastelBlock`, `drawPixelBlock`); `drawBlock` delega en la de la skin activa y después restablece `shadowBlur`. `loadSkin()` la lee de `localStorage` al arrancar y `skin` tampoco se reinicia en `init()`.

### Flujo del juego

```
showStartScreen()                   → overlay con records y botón Jugar
  ↓ (clic en Jugar)
init()
  ├─ createBoard()                  → matriz vacía
  ├─ next = randomPiece()
  ├─ spawn()                        → mueve next a current y genera nueva next
  └─ requestAnimationFrame(loop)
        ↓
   loop(timestamp)
     ├─ acumula dt (o descuenta freezeLeft si Congelar está activo)
     ├─ si dt ≥ dropInterval → baja la pieza o llama a lockPiece()
     │     └─ lockPiece(): merge() o applyPowerUp() → clearLines() → spawn()
     ├─ draw()  (grid + tablero + ghost + pieza actual)
     └─ requestAnimationFrame(loop)

   keydown → mover / rotar / soft-drop / hard-drop
   P / Escape → openPauseMenu() ⇄ closePauseMenu()  (con el menú abierto se ignoran las teclas de juego)
```

Cuando una pieza recién generada ya colisiona al aparecer (`spawn`), se dispara `endGame()`: guarda el mejor combo y las líneas (`saveStats`), muestra el overlay de **Game Over** con la tabla de records y, si la puntuación entra en el top 5, el campo de nombre.

---

## Tecnologías

- **HTML5** — marcado y dos elementos `<canvas>` (tablero y vista previa).
- **CSS3** — _flexbox_, variables de color, `backdrop-filter` y `box-shadow`.
- **JavaScript (ES6+) vanilla** — `const`/`let`, _arrow functions_, _spread operator_, `Array.from`, _template literals_…
- **Canvas 2D API** — para todo el renderizado del juego.
- **`requestAnimationFrame`** — para el bucle de juego sincronizado con el navegador.

**Sin dependencias.** No hay `package.json`, ni bundler, ni transpilador.

---

## Estructura del proyecto

```
03-tetris/
├── index.html      # Estructura del DOM y canvas
├── style.css       # Estilos del juego (tema oscuro y claro, skins)
├── game.js         # Toda la lógica del Tetris (~900 líneas)
└── README.md
```

---

## Personalización

Algunos parámetros fáciles de tunear en `game.js`:

| Constante      | Significado                              | Por defecto           |
| -------------- | ---------------------------------------- | --------------------- |
| `COLS`         | Columnas del tablero                     | `10`                  |
| `ROWS`         | Filas del tablero                        | `20`                  |
| `BLOCK`        | Tamaño en píxeles de cada celda          | `30`                  |
| `COLORS`       | Paleta de colores por tipo de pieza (skin Retro) | 7 colores + comodín |
| `SKINS`        | Paleta y función de dibujo de cada skin  | 4 skins               |
| `LINE_SCORES`  | Puntos por 1, 2, 3 o 4 líneas eliminadas | `[0,100,300,500,800]` |
| `dropInterval` | Velocidad de caída en ms (`dropIntervalFor(level)`) | `1000` en nivel 1 |
| `MAX_START_LEVEL` | Nivel inicial máximo seleccionable en el menú de pausa | `10`     |
| `POWERUPS`     | Nombre, icono y color de cada power-up   | 5 power-ups           |
| `POWERUP_LINES` | Líneas necesarias para que aparezca un power-up | `5`         |
| `POWERUP_BLOCK_SCORE` | Puntos por bloque destruido (Bomba / Rayo) × nivel | `10` |
| `FREEZE_MS`    | Duración de Congelar en ms               | `5000`                |
| `HIGHSCORES_MAX` | Entradas de la tabla de records        | `5`                   |
| `NAME_MAX_LENGTH` | Longitud máxima del nombre del jugador | `12`                 |

> Si cambias `COLS`, `ROWS` o `BLOCK`, recuerda ajustar también `width` y `height` del `<canvas id="board">` en `index.html` para que coincida (`COLS × BLOCK` × `ROWS × BLOCK`).

---

## Licencia

Proyecto de uso libre con fines educativos y de práctica.
