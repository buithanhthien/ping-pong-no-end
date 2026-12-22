# Architecture

Brick Break uses vanilla HTML5 Canvas, CSS, and native ES Modules with zero build tools or external dependencies.

## File Structure

- `index.html` — Full-screen viewport meta tags (`viewport-fit=cover`, `theme-color`), Open Graph tags, SVG favicon, `.game-stage`, `<canvas>`, 4 control buttons (`Pause`, `Replay`, `Sound`, `Full`), module entry.
- `style.css` — Full-viewport dark Retro Arcade layout (`100dvh`, `overflow: hidden`), safe-area padding, `.game-stage`, single-row control bar, touch restrictions.
- `js/config.js` — Pure constants (`480×320` logical space, ball/paddle/brick metrics, `FIXED_STEP`, `MAX_DELTA`, tap thresholds, storage keys, Retro Arcade `COLORS`).
- `js/storage.js` — `localStorage` helpers (`loadHighScore`, `saveHighScore`, `loadMuted`, `saveMuted`) wrapped in `try/catch`.
- `js/physics.js` — Pure game physics (`createBricks`, `updatePaddleByKeys`, `updatePlayingStep`); emits collision events (`wall`, `paddle`, `brick`, `life_lost`, `gameover`, `win`) and uses only `GAME_WIDTH`/`GAME_HEIGHT`.
- `js/effects.js` — Minimal visual juice: brick shatter particles (`max 180`) and localized collision flashes (no screen shake, no ball trail).
- `js/audio.js` — Lazy Web Audio API retro SFX synthesizer with smooth gain envelopes, pentatonic brick combo scaling, and mute state.
- `js/renderer.js` — DPR sync (`syncCanvasResolution`), dark playfield, 3-row rounded bricks, radial-glow ball, pill paddle, HUD, overlays, and `renderFrame`.
- `js/main.js` — Game state machine, button & fullscreen UI sync, keyboard shortcuts (`P`/`Esc`/`M`/`F`/`R`), unified Pointer Events, `ResizeObserver` stage fitting, auto-pause, and `requestAnimationFrame` loop.

## Key Conventions

- **Logical vs DPR Coordinates**: All physics and drawing operate in fixed `480×320` units. `fitCanvasToStage()` sizes the canvas CSS box to the largest `3:2` fit inside `.game-stage`, `syncCanvasResolution()` scales the backing store by `min(devicePixelRatio, 3)`, and `renderFrame()` applies `ctx.setTransform(canvas.width / GAME_WIDTH, 0, 0, canvas.height / GAME_HEIGHT, 0, 0)` each frame.
- **No Circular Imports**: `config.js` ← `storage.js` / `physics.js` / `effects.js` ← `renderer.js` ← `main.js`; `audio.js` standalone ← `main.js`.
- **Relative Paths & Cache-Busting**: All asset URLs and ES module `import` statements start with `./` and share a single query tag (`?v=step5-1`) so GitHub Pages subpaths (`/brick-break/`) and browser module caches stay consistent.
- **Local Development**: Serve over HTTP (e.g. VS Code Live Server or `python -m http.server 8000`); do not open `index.html` via `file://`.
