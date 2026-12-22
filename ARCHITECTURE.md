# Architecture

Brick Break uses vanilla HTML5 Canvas, CSS, and native ES Modules with zero build tools or external dependencies.

## File Structure

- `index.html` — Viewport (`viewport-fit=cover`), Open Graph tags, inline SVG favicon, `.game-shell`, `<canvas>`, `Pause`/`Replay` buttons, module entry.
- `style.css` — Responsive `3:2` layout, safe-area padding, touch restrictions (`touch-action: none` on canvas), button states.
- `js/config.js` — Pure constants (`480×320` logical space, ball/paddle/brick metrics, `FIXED_STEP`, `MAX_DELTA`, tap thresholds, storage key, `COLORS`).
- `js/storage.js` — `localStorage` helpers (`loadHighScore`, `saveHighScore`) wrapped in `try/catch` with integer validation.
- `js/physics.js` — Pure game physics (`createBricks`, `updatePaddleByKeys`, `updatePlayingStep`); depends only on `GAME_WIDTH`/`GAME_HEIGHT`.
- `js/renderer.js` — DPR sync (`syncCanvasResolution`), HUD, overlays, and `renderFrame` drawing in logical `480×320` coordinates.
- `js/main.js` — Game state machine, `Pause`/`Replay` UI sync, keyboard, unified Pointer Events, resize observers, auto-pause, and `requestAnimationFrame` loop.

## Key Conventions

- **Logical vs DPR Coordinates**: All physics and drawing operate in fixed `480×320` units. `syncCanvasResolution()` scales the canvas backing store by `min(devicePixelRatio, 3)`, and `renderFrame()` applies `ctx.setTransform(canvas.width / GAME_WIDTH, 0, 0, canvas.height / GAME_HEIGHT, 0, 0)` each frame.
- **No Circular Imports**: `config.js` ← `storage.js` / `physics.js` / `renderer.js` ← `main.js`.
- **Relative Paths & Cache-Busting**: All asset URLs and ES module `import` statements start with `./` and share a single query tag (`?v=step4-1`) so GitHub Pages subpaths (`/brick-break/`) and browser module caches stay consistent.
- **Local Development**: Serve over HTTP (e.g. VS Code Live Server or `python -m http.server 8000`); do not open `index.html` via `file://`.
