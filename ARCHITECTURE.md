# Architecture

Ping Pong uses vanilla HTML5 Canvas, CSS, and native ES Modules with zero build tools or external dependencies.

## File Structure

- `index.html` — Full-screen viewport meta tags (`viewport-fit=cover`, `theme-color`), Open Graph tags, SVG favicon, `.game-stage`, `<canvas>` (`400×480`), 4 control buttons (`Pause`, `Replay`, `Sound`, `Full`), module entry.
- `style.css` — Minimalist Light full-viewport layout (`100dvh`, `overflow: hidden`, `#e5e7eb` / `#f8fafc`), safe-area padding, `.game-stage`, single-row control bar, touch restrictions.
- `js/config.js` — Pure constants (`400×480` logical `5:6` court, ball/player/bot paddle metrics, fixed `BALL_SPEED`, `FIXED_STEP`, `MAX_DELTA`, tap thresholds, storage keys including `ping_pong_best_time_ms_v1`, `formatTime()`, light `COLORS`).
- `js/storage.js` — `localStorage` helpers (`loadBestTimeMs`, `saveBestTimeMs`, `loadMuted`, `saveMuted`) wrapped in `try/catch`.
- `js/physics.js` — Pure Ping Pong physics (`updatePlayerPaddleByKeys`, `updatePlayingStep`); Slide Bot unbeatable tracking, `60°` player steering, emits `wall`, `bot_hit`, `player_hit`, and `miss` events using only `GAME_WIDTH`/`GAME_HEIGHT`.
- `js/effects.js` — Minimal localized impact rings, paddle edge strips, and small stone-grey particles (no screen shake, no ball trail).
- `js/audio.js` — Lazy Web Audio API SFX synthesizer (`playWall`, `playBotHit`, `playPlayerHit`, `playMiss`) with smooth gain envelopes and mute state.
- `js/renderer.js` — DPR sync (`syncCanvasResolution`), minimalist court with dashed midline, `mm:ss` watermark + compact `Time`/`Best` HUD, pill paddles, ball, light overlays, and `renderFrame`.
- `js/main.js` — Game state machine (`start`, `serving`, `playing`, `paused`, `gameover`), survival timer (`elapsedMs`), button & fullscreen UI sync, keyboard shortcuts (`P`/`Esc`/`M`/`F`/`R`), unified Pointer Events, `ResizeObserver` stage fitting, auto-pause, and `requestAnimationFrame` loop.

## Key Conventions

- **Logical vs DPR Coordinates**: All physics and drawing operate in fixed `400×480` (`5:6`) units. `fitCanvasToStage()` sizes the canvas CSS box to the largest `5:6` fit inside `.game-stage`, `syncCanvasResolution()` scales the backing store by `min(devicePixelRatio, 3)`, and `renderFrame()` applies `ctx.setTransform(canvas.width / GAME_WIDTH, 0, 0, canvas.height / GAME_HEIGHT, 0, 0)` each frame.
- **No Circular Imports**: `config.js` ← `storage.js` / `physics.js` / `effects.js` ← `renderer.js` ← `main.js`; `audio.js` standalone ← `main.js`.
- **Relative Paths & Cache-Busting**: All asset URLs and ES module `import` statements start with `./` and share a single query tag (`?v=pong-2`) so GitHub Pages subpaths (`/ping-pong/`) and browser module caches stay consistent.
- **Local Development**: Serve over HTTP (e.g. VS Code Live Server or `python -m http.server 8000`); do not open `index.html` via `file://`.
