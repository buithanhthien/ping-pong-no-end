import {
    GAME_WIDTH,
    GAME_HEIGHT,
    BALL_RADIUS,
    PADDLE_WIDTH,
    PADDLE_TOP_Y,
    INITIAL_DX,
    INITIAL_DY,
    INITIAL_LIVES,
    FIXED_STEP,
    MAX_DELTA,
    TAP_MAX_DIST,
    TAP_MAX_TIME,
} from "./config.js?v=step5-1";
import { loadHighScore, saveHighScore, loadMuted, saveMuted } from "./storage.js?v=step5-1";
import { createBricks, updatePaddleByKeys, updatePlayingStep } from "./physics.js?v=step5-1";
import {
    createEffectsState,
    clearEffects,
    spawnWallFlash,
    spawnPaddleFlash,
    spawnBrickEffects,
    updateEffects,
} from "./effects.js?v=step5-1";
import {
    initAudio,
    unlockAudio,
    isMuted,
    toggleMute,
    playWall,
    playPaddle,
    playBrick,
    playLoseLife,
    playGameOver,
    playWin,
} from "./audio.js?v=step5-1";
import { syncCanvasResolution, renderFrame } from "./renderer.js?v=step5-1";

const stage = document.querySelector(".game-stage");
const canvas = document.getElementById("myCanvas");
const ctx = canvas.getContext("2d");
const pauseBtn = document.getElementById("pause-btn");
const replayBtn = document.getElementById("replay-btn");
const soundBtn = document.getElementById("sound-btn");
const fullscreenBtn = document.getElementById("fullscreen-btn");

const initialHighScore = loadHighScore();
initAudio(loadMuted());

const state = {
    ball: { x: 0, y: 0, dx: INITIAL_DX, dy: INITIAL_DY },
    paddleX: (GAME_WIDTH - PADDLE_WIDTH) / 2,
    leftPressed: false,
    rightPressed: false,
    bricks: [],
    score: 0,
    lives: INITIAL_LIVES,
    highScore: initialHighScore,
    bestAtRoundStart: initialHighScore,
    isNewBest: false,
    gameState: "start",
    pausedFromState: "playing",
};

const effects = createEffectsState();
let brickCombo = 0;
let lastTime = 0;
let accumulator = 0;
let activePointerId = null;
let pointerDown = null;
let lastFullscreenExitTime = 0;

function isFullscreenSupported() {
    return Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled);
}

function getFullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
}

function syncFullscreenUI() {
    if (!isFullscreenSupported()) {
        fullscreenBtn.hidden = true;
        return;
    }
    fullscreenBtn.hidden = false;
    const isFull = Boolean(getFullscreenElement());
    fullscreenBtn.textContent = isFull ? "Exit" : "Full";
    fullscreenBtn.setAttribute("aria-label", isFull ? "Exit fullscreen (F)" : "Enter fullscreen (F)");
}

function toggleFullscreen() {
    if (!isFullscreenSupported()) {
        return;
    }
    try {
        if (getFullscreenElement()) {
            const exit = document.exitFullscreen || document.webkitExitFullscreen;
            if (exit) {
                const res = exit.call(document);
                if (res && typeof res.catch === "function") {
                    res.catch(() => {});
                }
            }
        } else {
            const el = document.documentElement;
            const req = el.requestFullscreen || el.webkitRequestFullscreen;
            if (req) {
                const res = req.call(el);
                if (res && typeof res.catch === "function") {
                    res.catch(() => {});
                }
            }
        }
    } catch {
        // Ignore fullscreen errors on restricted environments
    }
}

function syncSoundUI() {
    const muted = isMuted();
    soundBtn.textContent = muted ? "Muted" : "Sound";
    soundBtn.setAttribute("aria-label", muted ? "Unmute sound (M)" : "Mute sound (M)");
}

function handleToggleMute() {
    const muted = toggleMute();
    saveMuted(muted);
    syncSoundUI();
}

function fitCanvasToStage() {
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
        return;
    }

    const aspect = GAME_WIDTH / GAME_HEIGHT;
    let displayWidth = rect.width;
    let displayHeight = displayWidth / aspect;

    if (displayHeight > rect.height) {
        displayHeight = rect.height;
        displayWidth = displayHeight * aspect;
    }

    canvas.style.width = `${Math.floor(displayWidth)}px`;
    canvas.style.height = `${Math.floor(displayHeight)}px`;
    syncCanvasResolution(canvas);
}

function updateHighScore() {
    if (state.score > state.highScore) {
        state.highScore = state.score;
        saveHighScore(state.highScore);
    }
    if (state.score > state.bestAtRoundStart && state.score > 0) {
        state.isNewBest = true;
    }
}

function clearPressedKeys() {
    state.leftPressed = false;
    state.rightPressed = false;
}

function clearPointerState(releaseCapture = false) {
    if (releaseCapture && activePointerId !== null) {
        try {
            if (canvas.hasPointerCapture && canvas.hasPointerCapture(activePointerId)) {
                canvas.releasePointerCapture(activePointerId);
            }
        } catch {
            // Ignore capture release errors
        }
    }
    activePointerId = null;
    pointerDown = null;
}

function syncControlsUI() {
    const gs = state.gameState;

    if (gs === "playing" || gs === "serving") {
        pauseBtn.disabled = false;
        pauseBtn.textContent = "Pause";
        pauseBtn.setAttribute("aria-label", "Pause game (P)");
    } else if (gs === "paused") {
        pauseBtn.disabled = false;
        pauseBtn.textContent = "Resume";
        pauseBtn.setAttribute("aria-label", "Resume game (P)");
    } else {
        pauseBtn.disabled = true;
        pauseBtn.textContent = "Pause";
        pauseBtn.setAttribute("aria-label", "Pause game (P)");
    }

    replayBtn.disabled = gs === "start";
    syncSoundUI();
    syncFullscreenUI();
}

function setGameState(nextState) {
    state.gameState = nextState;
    canvas.style.cursor = nextState === "playing" ? "default" : "pointer";
    syncControlsUI();
}

function placeBallOnPaddle() {
    state.ball.x = state.paddleX + PADDLE_WIDTH / 2;
    state.ball.y = PADDLE_TOP_Y - BALL_RADIUS;
    state.ball.dx = INITIAL_DX;
    state.ball.dy = INITIAL_DY;
}

function resetGame(nextState = "serving") {
    state.score = 0;
    state.lives = INITIAL_LIVES;
    state.isNewBest = false;
    state.bestAtRoundStart = state.highScore;
    state.bricks = createBricks();
    state.paddleX = (GAME_WIDTH - PADDLE_WIDTH) / 2;
    brickCombo = 0;
    clearEffects(effects);
    clearPressedKeys();
    clearPointerState(true);
    placeBallOnPaddle();
    accumulator = 0;
    lastTime = 0;
    setGameState(nextState);
}

function launchBall() {
    state.ball.dx = INITIAL_DX;
    state.ball.dy = INITIAL_DY;
    accumulator = 0;
    lastTime = 0;
    setGameState("playing");
}

function pauseGame() {
    if (state.gameState !== "playing" && state.gameState !== "serving") {
        return;
    }
    state.pausedFromState = state.gameState;
    clearPressedKeys();
    clearPointerState(true);
    accumulator = 0;
    lastTime = 0;
    setGameState("paused");
}

function resumeGame() {
    if (state.gameState !== "paused") {
        return;
    }
    accumulator = 0;
    lastTime = 0;
    setGameState(state.pausedFromState);
}

function togglePause() {
    if (state.gameState === "playing" || state.gameState === "serving") {
        pauseGame();
    } else if (state.gameState === "paused") {
        resumeGame();
    }
}

function handleTapAction() {
    const gs = state.gameState;
    if (gs === "start" || gs === "serving") {
        launchBall();
    } else if (gs === "paused") {
        resumeGame();
    } else if (gs === "win" || gs === "gameover") {
        resetGame("serving");
    }
}

function clientToLogicalX(clientX) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0) {
        return null;
    }
    return ((clientX - rect.left) / rect.width) * GAME_WIDTH;
}

function movePaddleToClientX(clientX) {
    const logicalX = clientToLogicalX(clientX);
    if (logicalX === null) {
        return;
    }
    state.paddleX = Math.max(0, Math.min(GAME_WIDTH - PADDLE_WIDTH, logicalX - PADDLE_WIDTH / 2));
    if (state.gameState === "serving") {
        state.ball.x = state.paddleX + PADDLE_WIDTH / 2;
        state.ball.y = PADDLE_TOP_Y - BALL_RADIUS;
    }
}

function handlePointerDown(e) {
    unlockAudio();

    if (e.pointerType === "mouse") {
        if (e.button !== 0 || activePointerId !== null) {
            return;
        }
        activePointerId = e.pointerId;
        pointerDown = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            time: performance.now(),
            moved: false,
        };
        return;
    }

    if (e.pointerType === "touch" || e.pointerType === "pen") {
        if (activePointerId !== null) {
            return;
        }
        activePointerId = e.pointerId;
        pointerDown = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            time: performance.now(),
            moved: false,
        };

        try {
            canvas.setPointerCapture(e.pointerId);
        } catch {
            // Ignore capture errors on unsupported devices
        }

        if (state.gameState === "playing") {
            movePaddleToClientX(e.clientX);
        }
    }
}

function handlePointerMove(e) {
    if (e.pointerType === "mouse") {
        if (state.gameState === "playing" || state.gameState === "serving") {
            movePaddleToClientX(e.clientX);
        }
        if (pointerDown && e.pointerId === pointerDown.id) {
            const dist = Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y);
            if (dist > TAP_MAX_DIST) {
                pointerDown.moved = true;
            }
        }
        return;
    }

    if (e.pointerType === "touch" || e.pointerType === "pen") {
        if (activePointerId === null || e.pointerId !== activePointerId) {
            return;
        }

        if (pointerDown && !pointerDown.moved) {
            const dist = Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y);
            if (dist > TAP_MAX_DIST) {
                pointerDown.moved = true;
            }
        }

        if (state.gameState === "playing") {
            movePaddleToClientX(e.clientX);
        } else if (state.gameState === "serving" && pointerDown && pointerDown.moved) {
            movePaddleToClientX(e.clientX);
        }
    }
}

function handlePointerUp(e) {
    if (!pointerDown || e.pointerId !== pointerDown.id) {
        return;
    }

    const dt = performance.now() - pointerDown.time;
    const isShortTap = !pointerDown.moved && dt <= TAP_MAX_TIME;

    if (e.pointerType === "mouse") {
        clearPointerState(false);
        if (isShortTap && state.gameState !== "playing") {
            handleTapAction();
        }
        return;
    }

    if (e.pointerType === "touch" || e.pointerType === "pen") {
        clearPointerState(true);
        if (isShortTap && state.gameState !== "playing") {
            handleTapAction();
        }
    }
}

function handlePointerCancel(e) {
    if (activePointerId !== null && e.pointerId === activePointerId) {
        clearPointerState(true);
    }
}

function keyUpHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight") {
        state.rightPressed = false;
    } else if (e.key === "Left" || e.key === "ArrowLeft") {
        state.leftPressed = false;
    }
}

function keyDownHandler(e) {
    unlockAudio();

    if (e.repeat) {
        return;
    }

    const key = e.key;
    const gs = state.gameState;

    if (key === "Right" || key === "ArrowRight") {
        e.preventDefault();
        if (gs === "playing" || gs === "serving") {
            state.rightPressed = true;
        }
        return;
    }

    if (key === "Left" || key === "ArrowLeft") {
        e.preventDefault();
        if (gs === "playing" || gs === "serving") {
            state.leftPressed = true;
        }
        return;
    }

    if (key === " " || e.code === "Space" || key === "Enter") {
        if (gs === "start" || gs === "serving") {
            e.preventDefault();
            launchBall();
        } else if (gs === "paused") {
            e.preventDefault();
            resumeGame();
        } else if (gs === "win" || gs === "gameover") {
            e.preventDefault();
            resetGame("serving");
        }
        return;
    }

    if (key === "p" || key === "P") {
        togglePause();
        return;
    }

    if (key === "Escape") {
        if (performance.now() - lastFullscreenExitTime < 250) {
            return;
        }
        togglePause();
        return;
    }

    if (key === "m" || key === "M") {
        handleToggleMute();
        return;
    }

    if (key === "f" || key === "F") {
        toggleFullscreen();
        return;
    }

    if (key === "r" || key === "R") {
        if (gs !== "start") {
            resetGame("serving");
        }
    }
}

function handleVisibilityChange() {
    clearPressedKeys();
    clearPointerState(true);
    if (document.hidden) {
        if (state.gameState === "playing") {
            pauseGame();
        }
    } else {
        lastTime = 0;
        accumulator = 0;
    }
}

function handleWindowBlur() {
    clearPressedKeys();
    clearPointerState(true);
    if (state.gameState === "playing") {
        pauseGame();
    }
}

function handleFullscreenChange() {
    if (!getFullscreenElement()) {
        lastFullscreenExitTime = performance.now();
    }
    syncFullscreenUI();
    fitCanvasToStage();
}

function handleResize() {
    fitCanvasToStage();
}

pauseBtn.addEventListener("click", (e) => {
    unlockAudio();
    togglePause();
    e.currentTarget.blur();
});

replayBtn.addEventListener("click", (e) => {
    unlockAudio();
    resetGame("serving");
    e.currentTarget.blur();
});

soundBtn.addEventListener("click", (e) => {
    unlockAudio();
    handleToggleMute();
    e.currentTarget.blur();
});

fullscreenBtn.addEventListener("click", (e) => {
    unlockAudio();
    toggleFullscreen();
    e.currentTarget.blur();
});

canvas.addEventListener("pointerdown", handlePointerDown, false);
canvas.addEventListener("pointermove", handlePointerMove, false);
canvas.addEventListener("pointerup", handlePointerUp, false);
canvas.addEventListener("pointercancel", handlePointerCancel, false);
document.addEventListener("keyup", keyUpHandler, false);
document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("visibilitychange", handleVisibilityChange, false);
document.addEventListener("fullscreenchange", handleFullscreenChange, false);
document.addEventListener("webkitfullscreenchange", handleFullscreenChange, false);
window.addEventListener("blur", handleWindowBlur, false);
window.addEventListener("resize", handleResize, false);
window.addEventListener("orientationchange", handleResize, false);

if (typeof ResizeObserver !== "undefined") {
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(stage);
}

function processEvents(events) {
    for (let i = 0; i < events.length; i++) {
        const ev = events[i];
        if (ev.type === "wall") {
            spawnWallFlash(effects, ev.x, ev.y);
            playWall();
        } else if (ev.type === "paddle") {
            brickCombo = 0;
            spawnPaddleFlash(effects, ev.x, ev.y, state.paddleX);
            playPaddle(ev.hitRatio);
        } else if (ev.type === "brick") {
            spawnBrickEffects(effects, ev.brickX, ev.brickY, ev.row);
            playBrick(brickCombo);
            brickCombo++;
            updateHighScore();
        } else if (ev.type === "win") {
            brickCombo = 0;
            updateHighScore();
            clearPressedKeys();
            clearPointerState(true);
            playWin();
            setGameState("win");
        } else if (ev.type === "gameover") {
            brickCombo = 0;
            updateHighScore();
            clearPressedKeys();
            clearPointerState(true);
            playGameOver();
            setGameState("gameover");
        } else if (ev.type === "life_lost") {
            brickCombo = 0;
            clearPressedKeys();
            clearPointerState(true);
            playLoseLife();
            state.paddleX = (GAME_WIDTH - PADDLE_WIDTH) / 2;
            placeBallOnPaddle();
            setGameState("serving");
        }
    }
}

function update() {
    if (state.gameState === "serving") {
        updatePaddleByKeys(state);
        state.ball.x = state.paddleX + PADDLE_WIDTH / 2;
        state.ball.y = PADDLE_TOP_Y - BALL_RADIUS;
        return;
    }

    if (state.gameState !== "playing") {
        return;
    }

    const events = updatePlayingStep(state);
    if (events.length > 0) {
        processEvents(events);
    }
}

function gameLoop(timestamp) {
    if (lastTime === 0) {
        lastTime = timestamp;
    }

    const deltaTime = Math.min(Math.max(0, timestamp - lastTime), MAX_DELTA);
    lastTime = timestamp;

    const gs = state.gameState;
    if (gs === "playing" || gs === "serving") {
        accumulator += deltaTime;

        while (accumulator >= FIXED_STEP) {
            update();
            accumulator -= FIXED_STEP;
            if (state.gameState !== "playing" && state.gameState !== "serving") {
                accumulator = 0;
                break;
            }
        }
    } else {
        accumulator = 0;
    }

    if (state.gameState === "playing" || state.gameState === "win" || state.gameState === "gameover") {
        updateEffects(effects, deltaTime / 1000);
    }

    renderFrame(ctx, canvas, state, effects);
    requestAnimationFrame(gameLoop);
}

resetGame("start");
fitCanvasToStage();
requestAnimationFrame(gameLoop);
