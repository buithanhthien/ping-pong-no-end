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
} from "./config.js?v=step4-1";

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

export function drawBricks(ctx, bricks) {
    for (let c = 0; c < BRICK_COLUMN_COUNT; ++c) {
        for (let r = 0; r < BRICK_ROW_COUNT; ++r) {
            const b = bricks[c][r];
            if (b.status === 1) {
                ctx.beginPath();
                ctx.rect(b.x, b.y, BRICK_WIDTH, BRICK_HEIGHT);
                ctx.fillStyle = COLORS.primary;
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}

export function drawBall(ctx, ball) {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.primary;
    ctx.fill();
    ctx.closePath();
}

export function drawPaddle(ctx, paddleX) {
    ctx.beginPath();
    ctx.rect(paddleX, PADDLE_TOP_Y, PADDLE_WIDTH, PADDLE_HEIGHT);
    ctx.fillStyle = COLORS.primary;
    ctx.fill();
    ctx.closePath();
}

export function drawHud(ctx, state) {
    ctx.save();
    ctx.font = "17px Arial";
    ctx.fillStyle = COLORS.primary;
    ctx.textBaseline = "alphabetic";

    ctx.textAlign = "left";
    ctx.fillText("Score: " + state.score, 8, 20);

    ctx.textAlign = "center";
    ctx.fillText("Best: " + state.highScore, GAME_WIDTH / 2, 20);

    ctx.textAlign = "right";
    ctx.fillText("Lives: " + state.lives, GAME_WIDTH - 8, 20);
    ctx.restore();
}

function drawRoundedRect(ctx, rx, ry, rw, rh, radius) {
    ctx.beginPath();
    ctx.moveTo(rx + radius, ry);
    ctx.lineTo(rx + rw - radius, ry);
    ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + radius);
    ctx.lineTo(rx + rw, ry + rh - radius);
    ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - radius, ry + rh);
    ctx.lineTo(rx + radius, ry + rh);
    ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - radius);
    ctx.lineTo(rx, ry + radius);
    ctx.quadraticCurveTo(rx, ry, rx + radius, ry);
    ctx.closePath();
}

function drawCard(ctx, cardWidth, cardHeight) {
    const cx = (GAME_WIDTH - cardWidth) / 2;
    const cy = (GAME_HEIGHT - cardHeight) / 2;

    ctx.fillStyle = COLORS.cardBg;
    drawRoundedRect(ctx, cx, cy, cardWidth, cardHeight, 12);
    ctx.fill();

    ctx.lineWidth = 2;
    ctx.strokeStyle = COLORS.primary;
    ctx.stroke();

    return { cx, cy };
}

function drawPillButton(ctx, label, centerY, width = 148, height = 34) {
    const bx = (GAME_WIDTH - width) / 2;
    const by = centerY - height / 2;

    ctx.fillStyle = COLORS.primary;
    drawRoundedRect(ctx, bx, by, width, height, height / 2);
    ctx.fill();

    ctx.fillStyle = COLORS.white;
    ctx.font = "bold 14px Arial";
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
        ctx.font = "bold 13px Arial";
        ctx.fillStyle = COLORS.servingHint;
        ctx.fillText("Press SPACE / Tap to Launch", GAME_WIDTH / 2, GAME_HEIGHT - 62);
        ctx.restore();
        return;
    }

    ctx.fillStyle = COLORS.scrim;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    const centerX = GAME_WIDTH / 2;

    if (gameState === "start") {
        const { cy } = drawCard(ctx, 340, 178);

        ctx.fillStyle = COLORS.primary;
        ctx.font = "bold 28px Arial";
        ctx.fillText("BRICK BREAK", centerX, cy + 38);

        drawPillButton(ctx, "PLAY", cy + 84, 132, 34);

        ctx.fillStyle = COLORS.textDark;
        ctx.font = "13px Arial";
        ctx.fillText("Press SPACE or Tap to Play", centerX, cy + 124);

        ctx.fillStyle = COLORS.textMuted;
        ctx.font = "11px Arial";
        ctx.fillText("Arrows / Drag: Move  •  P / Esc: Pause  •  R: Replay", centerX, cy + 150);
    } else if (gameState === "paused") {
        const { cy } = drawCard(ctx, 290, 134);

        ctx.fillStyle = COLORS.primary;
        ctx.font = "bold 26px Arial";
        ctx.fillText("PAUSED", centerX, cy + 38);

        ctx.fillStyle = COLORS.textDark;
        ctx.font = "13px Arial";
        ctx.fillText("Press SPACE / P / Tap to Resume", centerX, cy + 78);

        ctx.fillStyle = COLORS.textMuted;
        ctx.font = "12px Arial";
        ctx.fillText("Press R to Replay", centerX, cy + 104);
    } else if (gameState === "win" || gameState === "gameover") {
        const title = gameState === "win" ? "YOU WIN!" : "GAME OVER!";
        const cardHeight = isNewBest ? 196 : 172;
        const { cy } = drawCard(ctx, 320, cardHeight);

        ctx.fillStyle = COLORS.primary;
        ctx.font = "bold 26px Arial";
        ctx.fillText(title, centerX, cy + 36);

        ctx.fillStyle = COLORS.textDark;
        ctx.font = "15px Arial";
        ctx.fillText("Score: " + score + "  •  Best: " + highScore, centerX, cy + 70);

        let buttonY = cy + 114;
        if (isNewBest) {
            ctx.fillStyle = COLORS.badgeNewBest;
            drawRoundedRect(ctx, centerX - 48, cy + 88, 96, 20, 10);
            ctx.fill();

            ctx.fillStyle = COLORS.white;
            ctx.font = "bold 11px Arial";
            ctx.fillText("NEW BEST!", centerX, cy + 98);
            buttonY = cy + 136;
        }

        drawPillButton(ctx, "PLAY AGAIN", buttonY, 148, 34);

        ctx.fillStyle = COLORS.textMuted;
        ctx.font = "12px Arial";
        ctx.fillText("Press SPACE / R / Tap", centerX, buttonY + 34);
    }

    ctx.restore();
}

export function renderFrame(ctx, canvas, state) {
    ctx.setTransform(canvas.width / GAME_WIDTH, 0, 0, canvas.height / GAME_HEIGHT, 0, 0);
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    drawBricks(ctx, state.bricks);
    drawBall(ctx, state.ball);
    drawPaddle(ctx, state.paddleX);
    drawHud(ctx, state);
    drawOverlay(ctx, state);
}
