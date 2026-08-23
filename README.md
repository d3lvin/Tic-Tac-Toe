# Tic-Tac-Toe — drawn on paper

A polished, responsive Tic-Tac-Toe game with a hand-drawn **pencil-and-paper**
aesthetic. Warm paper background, irregular hand-sketched board lines, X and O
rendered as animated graphite strokes, and subtle synthesized pencil-on-paper
sound effects.

Built with **zero dependencies** — plain HTML, CSS, and vanilla ES modules. No
framework, no build step.

## Features

- **Two modes** — Player vs Computer and local Player vs Player.
- **Three AI difficulties**
  - *Easy* — mostly random.
  - *Medium* — takes wins, blocks obvious threats.
  - *Hard* — full **minimax**, provably unbeatable (best case against it is a draw).
- **Hand-drawn visuals** — SVG X/O and board lines with per-render jitter and a
  graphite "roughen" filter; each mark animates as if being drawn by hand.
- **Synthesized sound** — Web Audio pencil scratches, win/draw cues, and button
  ticks. No audio files. Toggleable, and never autoplays before you interact.
- **Fully accessible** — keyboard grid navigation (arrow keys + Enter), visible
  focus states, per-cell ARIA labels, and an `aria-live` status region.
- **Responsive** — mobile-first, works from 320px up to large desktops.
- **Session scoreboard** with reset, and respects `prefers-reduced-motion`.

## Run it

The game uses ES modules, which browsers won't load over `file://`, so serve it
over `http://`. A tiny zero-dependency dev server is included:

```bash
node serve.mjs
```

Then open <http://localhost:4173>. (Set `PORT` or `HOST` env vars to override;
defaults to `127.0.0.1:4173`.)

Any static file server works too — e.g. `npx serve`, or VS Code's Live Server.

## Project structure

```
index.html        # markup: start screen + game screen
styles.css        # paper texture, palette, layout, animations
serve.mjs         # optional local dev server (Node built-ins only)
src/
  engine.js       # pure game rules (board, moves, win/draw) — single source of truth
  ai.js           # easy / medium / minimax move selection
  state.js        # in-memory session state
  sound.js        # Web Audio pencil-sound synthesis
  draw.js         # hand-drawn SVG generators + stroke animation
  board.js        # board rendering, interaction, keyboard nav
  ui.js           # screens, header, turn indicator, scoreboard, overlays
  main.js         # bootstrap + game loop
```

Game logic is kept strictly separate from rendering — the UI and AI both consume
the same pure `engine.js`.

## Palette

Paper `#F7F2E8` · graphite `#242424` · secondary `#66615A` · light pencil
`#B8B1A5` · one muted terracotta accent `#B5643C`.
