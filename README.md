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
  - [Power-ups](#power-ups)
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
- **Niveles** que aumentan cada 10 líneas y aceleran la caída.
- **Power-ups aleatorios**: cada 5 líneas aparece una pieza especial (Bomba, Rayo, Tinte, Gravedad o Congelar). Ver [Power-ups](#power-ups).
- **Pausa** y **Game Over** con opción de reinicio.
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
| `P`       | Pausar / reanudar                 |

---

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
- Un overlay para los estados **PAUSA** y **GAME OVER**.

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
- **Nivel y velocidad**: el nivel sube cada 10 líneas; la velocidad de caída se calcula como `max(100, 1000 − (level − 1) × 90)` milisegundos.
- **Ghost piece** (`ghostY`): proyecta la posición final de la pieza actual hacia abajo y la dibuja con `globalAlpha = 0.2` (0.35 en el tema claro).
- **Tema** (`THEMES`, `theme`): el canvas toma de aquí el color de la cuadrícula, el brillo de los bloques y la opacidad del ghost; `theme` no se reinicia en `init()`.
- **Skins** (`SKINS`, `skin`): cada skin tiene su propia paleta de 9 colores alineada con `COLORS` (0 vacío, 1–7 piezas, 8 comodín) y su función de dibujo (`drawRetroBlock`, `drawNeonBlock`, `drawPastelBlock`, `drawPixelBlock`); `drawBlock` delega en la de la skin activa y después restablece `shadowBlur`. `loadSkin()` la lee de `localStorage` al arrancar y `skin` tampoco se reinicia en `init()`.

### Flujo del juego

```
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

   keydown → mover / rotar / soft-drop / hard-drop / pausa
```

Cuando una pieza recién generada ya colisiona al aparecer (`spawn`), se dispara `endGame()` y se muestra el overlay de **Game Over**.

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
├── game.js         # Toda la lógica del Tetris (~630 líneas)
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
| `dropInterval` | Velocidad inicial de caída en ms         | `1000`                |
| `POWERUPS`     | Nombre, icono y color de cada power-up   | 5 power-ups           |
| `POWERUP_LINES` | Líneas necesarias para que aparezca un power-up | `5`         |
| `POWERUP_BLOCK_SCORE` | Puntos por bloque destruido (Bomba / Rayo) × nivel | `10` |
| `FREEZE_MS`    | Duración de Congelar en ms               | `5000`                |

> Si cambias `COLS`, `ROWS` o `BLOCK`, recuerda ajustar también `width` y `height` del `<canvas id="board">` en `index.html` para que coincida (`COLS × BLOCK` × `ROWS × BLOCK`).

---

## Licencia

Proyecto de uso libre con fines educativos y de práctica.
