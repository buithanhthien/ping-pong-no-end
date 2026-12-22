import {
    GAME_WIDTH,
    GAME_HEIGHT,
    BALL_RADIUS,
    PADDLE_WIDTH,
    PADDLE_HEIGHT,
    PADDLE_TOP_Y,
    BRICK_COLUMN_COUNT,
    BRICK_ROW_COUNT,
    BRICK_WIDTH,
    BRICK_HEIGHT,
    COLORS,
} from "./config.js?v=step5-1";
import { drawEffects } from "./effects.js?v=step5-1";

const HUD_FONT = "bold 15px system-ui, -apple-system, sans-serif";
const TITLE_FONT = "bold 28px system-ui, -apple-system, sans-serif";

export function syncCanvasResolution(canvas) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
        return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const nextWidth = Math.max(1, Math.round(rect.width * dpr));
    const nextHeight = Math.max(1, Math.round(rect.height * dpr));

    if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
    }
}

function traceRoundedRect(ctx, rx, ry, rw, rh, radius) {
    const r = Math.min(radius, rw / 2, rh / 2);
    ctx.beginPath();
    ctx.moveTo(rx + r, ry);
    ctx.lineTo(rx + rw - r, ry);
    ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + r);
    ctx.lineTo(rx + rw, ry + rh - r);
    ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - r, ry + rh);
    ctx.lineTo(rx + r, ry + rh);
    ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - r);
    ctx.lineTo(rx, ry + r);
    ctx.quadraticCurveTo(rx, ry, rx + r, ry);
    ctx.closePath();
}

function drawPlayfield(ctx) {
    ctx.fillStyle = COLORS.canvasBg;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Subtle glowing boundary along left/top/right walls
    ctx.save();
    ctx.strokeStyle = COLORS.wallBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1, GAME_HEIGHT);
    ctx.lineTo(1, 1);
    ctx.lineTo(GAME_WIDTH - 1, 1);
    ctx.lineTo(GAME_WIDTH - 1, GAME_HEIGHT);
    ctx.stroke();

    ctx.strokeStyle = COLORS.wallGlow;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0.5, GAME_HEIGHT);
    ctx.lineTo(0.5, 0.5);
    ctx.lineTo(GAME_WIDTH - 0.5, 0.5);
    ctx.lineTo(GAME_WIDTH - 0.5, GAME_HEIGHT);
    ctx.stroke();
    ctx.restore();
}

export function drawBricks(ctx, bricks) {
    ctx.save();
    for (let c = 0; c < BRICK_COLUMN_COUNT; ++c) {
        for (let r = 0; r < BRICK_ROW_COUNT; ++r) {
            const b = bricks[c][r];
            if (b.status !== 1) {
                continue;
            }
            const palette = COLORS.brickRows[r % COLORS.brickRows.length];

            traceRoundedRect(ctx, b.x, b.y, BRICK_WIDTH, BRICK_HEIGHT, 4);
            ctx.fillStyle = palette.base;
            ctx.fill();

            // Subtle darker bottom edge
            ctx.fillStyle = palette.edge;
            ctx.fillRect(b.x + 3, b.y + BRICK_HEIGHT - 3, BRICK_WIDTH - 6, 3);

            // Crisp top highlight strip
            ctx.fillStyle = palette.highlight;
            ctx.globalAlpha = 0.72;
            ctx.fillRect(b.x + 5, b.y + 2, BRICK_WIDTH - 10, 2);
            ctx.globalAlpha = 1;
        }
    }
    ctx.restore();
}

export function drawBall(ctx, ball) {
    const glowRadius = BALL_RADIUS * 2.1;
    const grad = ctx.createRadialGradient(ball.x, ball.y, BALL_RADIUS * 0.2, ball.x, ball.y, glowRadius);
    grad.addColorStop(0, COLORS.ballGlowInner);
    grad.addColorStop(1, COLORS.ballGlowOuter);

    ctx.save();
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = COLORS.ballCore;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

export function drawPaddle(ctx, paddleX) {
    ctx.save();
    traceRoundedRect(ctx, paddleX, PADDLE_TOP_Y, PADDLE_WIDTH, PADDLE_HEIGHT, PADDLE_HEIGHT / 2);
    ctx.fillStyle = COLORS.paddle;
    ctx.fill();

    // Subtle bottom edge for depth
    ctx.strokeStyle = COLORS.paddleEdge;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Bright top edge so players can read the 60° bounce surface clearly
    ctx.strokeStyle = COLORS.paddleHighlight;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(paddleX + 5, PADDLE_TOP_Y + 1.5);
    ctx.lineTo(paddleX + PADDLE_WIDTH - 5, PADDLE_TOP_Y + 1.5);
    ctx.stroke();
    ctx.restore();
}

export function drawHud(ctx, state) {
    ctx.save();
    ctx.font = HUD_FONT;
    ctx.textBaseline = "alphabetic";

    ctx.textAlign = "left";
    ctx.fillStyle = COLORS.hudText;
    ctx.fillText("Score: " + state.score, 10, 20);

    ctx.textAlign = "center";
    ctx.fillStyle = COLORS.bestAccent;
    ctx.fillText("Best: " + state.highScore, GAME_WIDTH / 2, 20);

    ctx.textAlign = "right";
    ctx.fillStyle = COLORS.hudText;
    ctx.fillText("Lives: " + state.lives, GAME_WIDTH - 10, 20);
    ctx.restore();
}

function drawCard(ctx, cardWidth, cardHeight) {
    const cx = (GAME_WIDTH - cardWidth) / 2;
    const cy = (GAME_HEIGHT - cardHeight) / 2;

    ctx.fillStyle = COLORS.cardBg;
    traceRoundedRect(ctx, cx, cy, cardWidth, cardHeight, 12);
    ctx.fill();

    ctx.lineWidth = 2;
    ctx.strokeStyle = COLORS.cardBorder;
    ctx.stroke();

    return { cx, cy };
}

function drawPillButton(ctx, label, centerY, width = 148, height = 34) {
    const bx = (GAME_WIDTH - width) / 2;
    const by = centerY - height / 2;

    ctx.fillStyle = COLORS.btnBg;
    traceRoundedRect(ctx, bx, by, width, height, height / 2);
    ctx.fill();

    ctx.fillStyle = COLORS.btnText;
    ctx.font = "bold 14px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, GAME_WIDTH / 2, centerY);
}

export function drawOverlay(ctx, state) {
    const { gameState, score, highScore, isNewBest } = state;
    if (gameState === "playing") {
        return;
    }

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (gameState === "serving") {
        ctx.font = "bold 13px system-ui, -apple-system, sans-serif";
        ctx.fillStyle = COLORS.servingHint;
        ctx.fillText("Press SPACE / Tap to Launch", GAME_WIDTH / 2, GAME_HEIGHT - 62);
        ctx.restore();
        return;
    }

    ctx.fillStyle = COLORS.scrim;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    const centerX = GAME_WIDTH / 2;

    if (gameState === "start") {
        const { cy } = drawCard(ctx, 392, 182);

        ctx.fillStyle = COLORS.cardBorder;
        ctx.font = TITLE_FONT;
        ctx.fillText("BRICK BREAK", centerX, cy + 38);

        drawPillButton(ctx, "PLAY", cy + 84, 132, 34);

        ctx.fillStyle = COLORS.textLight;
        ctx.font = "13px system-ui, -apple-system, sans-serif";
        ctx.fillText("Press SPACE or Tap to Play", centerX, cy + 124);

        ctx.fillStyle = COLORS.textMuted;
        ctx.font = "11px system-ui, -apple-system, sans-serif";
        ctx.fillText("Arrows / Mouse / Touch • P: Pause • M: Mute • F: Full • R: Replay", centerX, cy + 152);
    } else if (gameState === "paused") {
        const { cy } = drawCard(ctx, 300, 136);

        ctx.fillStyle = COLORS.cardBorder;
        ctx.font = "bold 26px system-ui, -apple-system, sans-serif";
        ctx.fillText("PAUSED", centerX, cy + 38);

        ctx.fillStyle = COLORS.textLight;
        ctx.font = "13px system-ui, -apple-system, sans-serif";
        ctx.fillText("Press SPACE / P / Tap to Resume", centerX, cy + 78);

        ctx.fillStyle = COLORS.textMuted;
        ctx.font = "12px system-ui, -apple-system, sans-serif";
        ctx.fillText("Press R to Replay", centerX, cy + 104);
    } else if (gameState === "win" || gameState === "gameover") {
        const title = gameState === "win" ? "YOU WIN!" : "GAME OVER!";
        const cardHeight = isNewBest ? 198 : 174;
        const { cy } = drawCard(ctx, 326, cardHeight);

        ctx.fillStyle = gameState === "win" ? COLORS.bestAccent : COLORS.cardBorder;
        ctx.font = "bold 26px system-ui, -apple-system, sans-serif";
        ctx.fillText(title, centerX, cy + 36);

        ctx.fillStyle = COLORS.textLight;
        ctx.font = "15px system-ui, -apple-system, sans-serif";
        ctx.fillText("Score: " + score + "  •  Best: " + highScore, centerX, cy + 70);

        let buttonY = cy + 114;
        if (isNewBest) {
            ctx.fillStyle = COLORS.badgeNewBest;
            traceRoundedRect(ctx, centerX - 50, cy + 88, 100, 20, 10);
            ctx.fill();

            ctx.fillStyle = COLORS.badgeNewBestText;
            ctx.font = "bold 11px system-ui, -apple-system, sans-serif";
            ctx.fillText("NEW BEST!", centerX, cy + 98);
            buttonY = cy + 136;
        }

        drawPillButton(ctx, "PLAY AGAIN", buttonY, 148, 34);

        ctx.fillStyle = COLORS.textMuted;
        ctx.font = "12px system-ui, -apple-system, sans-serif";
        ctx.fillText("Press SPACE / R / Tap", centerX, buttonY + 34);
    }

    ctx.restore();
}

export function renderFrame(ctx, canvas, state, effects) {
    ctx.setTransform(canvas.width / GAME_WIDTH, 0, 0, canvas.height / GAME_HEIGHT, 0, 0);
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    drawPlayfield(ctx);
    drawBricks(ctx, state.bricks);
    drawBall(ctx, state.ball);
    drawPaddle(ctx, state.paddleX);
    if (effects) {
        drawEffects(ctx, effects);
    }
    drawHud(ctx, state);
    drawOverlay(ctx, state);
}
