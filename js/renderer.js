import {
    GAME_WIDTH,
    GAME_HEIGHT,
    BALL_RADIUS,
    PADDLE_WIDTH,
    PADDLE_HEIGHT,
    PLAYER_PADDLE_TOP_Y,
    BOT_PADDLE_WIDTH,
    BOT_PADDLE_HEIGHT,
    BOT_PADDLE_TOP_Y,
    BOT_PADDLE_BOTTOM_Y,
    COLORS,
    formatTime,
} from "./config.js?v=pong-2";
import { drawEffects } from "./effects.js?v=pong-2";

const FONT_FAMILY = "system-ui, -apple-system, sans-serif";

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

function drawCourt(ctx) {
    ctx.fillStyle = COLORS.courtBg;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Subtle crisp border around the 4 court edges
    ctx.save();
    ctx.strokeStyle = COLORS.courtBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, GAME_WIDTH - 2, GAME_HEIGHT - 2);

    // Dashed horizontal midline at center
    ctx.strokeStyle = COLORS.midLine;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(8, GAME_HEIGHT / 2);
    ctx.lineTo(GAME_WIDTH - 8, GAME_HEIGHT / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small center circle and dot
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(GAME_WIDTH / 2, GAME_HEIGHT / 2, 26, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = COLORS.midLine;
    ctx.beginPath();
    ctx.arc(GAME_WIDTH / 2, GAME_HEIGHT / 2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawHud(ctx, state) {
    const timeText = formatTime(state.elapsedMs);
    const bestText = formatTime(state.bestTimeMs);

    ctx.save();

    // Subtle oversized survival timer watermark in lower half center
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = COLORS.hudWatermark;
    ctx.font = `bold 52px ${FONT_FAMILY}`;
    ctx.fillText(timeText, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 78);

    // Crisp compact Time / Best labels just below the bot area
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = COLORS.hudText;
    ctx.font = `bold 13px ${FONT_FAMILY}`;
    ctx.textBaseline = "alphabetic";

    ctx.textAlign = "left";
    ctx.fillText("Time: " + timeText, 14, BOT_PADDLE_BOTTOM_Y + 24);

    ctx.textAlign = "right";
    ctx.fillText("Best: " + bestText, GAME_WIDTH - 14, BOT_PADDLE_BOTTOM_Y + 24);

    ctx.restore();
}

function drawPaddle(ctx, px, topY, width, height, fillColor, highlightColor, isPlayer) {
    ctx.save();
    traceRoundedRect(ctx, px, topY, width, height, height / 2);
    ctx.fillStyle = fillColor;
    ctx.fill();

    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    const lineY = isPlayer ? topY + 1.5 : topY + height - 1.5;
    ctx.beginPath();
    ctx.moveTo(px + 6, lineY);
    ctx.lineTo(px + width - 6, lineY);
    ctx.stroke();
    ctx.restore();
}

function drawBall(ctx, ball) {
    ctx.save();
    ctx.fillStyle = COLORS.ball;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    // Subtle specular highlight dot
    ctx.fillStyle = COLORS.ballHighlight;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(ball.x - BALL_RADIUS * 0.3, ball.y - BALL_RADIUS * 0.3, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawCard(ctx, cardWidth, cardHeight) {
    const cx = (GAME_WIDTH - cardWidth) / 2;
    const cy = (GAME_HEIGHT - cardHeight) / 2;

    ctx.fillStyle = COLORS.cardBg;
    traceRoundedRect(ctx, cx, cy, cardWidth, cardHeight, 12);
    ctx.fill();

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = COLORS.cardBorder;
    ctx.stroke();

    return { cx, cy };
}

function drawPillButton(ctx, label, centerY, width = 148, height = 36) {
    const bx = (GAME_WIDTH - width) / 2;
    const by = centerY - height / 2;

    ctx.fillStyle = COLORS.btnBg;
    traceRoundedRect(ctx, bx, by, width, height, height / 2);
    ctx.fill();

    ctx.fillStyle = COLORS.btnText;
    ctx.font = `bold 14px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, GAME_WIDTH / 2, centerY);
}

function drawOverlay(ctx, state) {
    const { gameState, elapsedMs, bestTimeMs, isNewBest } = state;
    if (gameState === "playing") {
        return;
    }

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (gameState === "serving") {
        ctx.font = `bold 13px ${FONT_FAMILY}`;
        ctx.fillStyle = COLORS.servingHint;
        ctx.fillText("Press SPACE / Tap to Serve", GAME_WIDTH / 2, PLAYER_PADDLE_TOP_Y - 38);
        ctx.restore();
        return;
    }

    ctx.fillStyle = COLORS.scrim;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    const centerX = GAME_WIDTH / 2;

    if (gameState === "start") {
        const { cy } = drawCard(ctx, 368, 192);

        ctx.fillStyle = COLORS.textDark;
        ctx.font = `bold 30px ${FONT_FAMILY}`;
        ctx.fillText("PING PONG", centerX, cy + 42);

        drawPillButton(ctx, "PLAY", cy + 92, 134, 36);

        ctx.fillStyle = COLORS.textDark;
        ctx.font = `13px ${FONT_FAMILY}`;
        ctx.fillText("Press SPACE or Tap to Play", centerX, cy + 134);

        ctx.fillStyle = COLORS.textMuted;
        ctx.font = `10.5px ${FONT_FAMILY}`;
        ctx.fillText("Arrows / Mouse / Touch • P: Pause • M: Mute • F: Full • R: Replay", centerX, cy + 164);
    } else if (gameState === "paused") {
        const { cy } = drawCard(ctx, 292, 144);

        ctx.fillStyle = COLORS.textDark;
        ctx.font = `bold 26px ${FONT_FAMILY}`;
        ctx.fillText("PAUSED", centerX, cy + 40);

        ctx.fillStyle = COLORS.textDark;
        ctx.font = `13px ${FONT_FAMILY}`;
        ctx.fillText("Press SPACE / P / Tap to Resume", centerX, cy + 82);

        ctx.fillStyle = COLORS.textMuted;
        ctx.font = `12px ${FONT_FAMILY}`;
        ctx.fillText("Press R to Replay", centerX, cy + 110);
    } else if (gameState === "gameover") {
        const cardHeight = isNewBest ? 210 : 186;
        const { cy } = drawCard(ctx, 304, cardHeight);

        ctx.fillStyle = COLORS.textDark;
        ctx.font = `bold 26px ${FONT_FAMILY}`;
        ctx.fillText("GAME OVER", centerX, cy + 38);

        ctx.fillStyle = COLORS.textDark;
        ctx.font = `bold 15px ${FONT_FAMILY}`;
        ctx.fillText("TIME: " + formatTime(elapsedMs) + "  •  BEST: " + formatTime(bestTimeMs), centerX, cy + 74);

        let buttonY = cy + 122;
        if (isNewBest) {
            ctx.fillStyle = COLORS.badgeNewBest;
            traceRoundedRect(ctx, centerX - 50, cy + 94, 100, 22, 11);
            ctx.fill();

            ctx.fillStyle = COLORS.badgeNewBestText;
            ctx.font = `bold 11px ${FONT_FAMILY}`;
            ctx.fillText("NEW BEST!", centerX, cy + 105);
            buttonY = cy + 144;
        }

        drawPillButton(ctx, "PLAY AGAIN", buttonY, 148, 36);

        ctx.fillStyle = COLORS.textMuted;
        ctx.font = `12px ${FONT_FAMILY}`;
        ctx.fillText("Press SPACE / R / Tap", centerX, buttonY + 34);
    }

    ctx.restore();
}

export function renderFrame(ctx, canvas, state, effects) {
    ctx.setTransform(canvas.width / GAME_WIDTH, 0, 0, canvas.height / GAME_HEIGHT, 0, 0);
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    drawCourt(ctx);
    drawHud(ctx, state);
    drawPaddle(
        ctx,
        state.botX,
        BOT_PADDLE_TOP_Y,
        BOT_PADDLE_WIDTH,
        BOT_PADDLE_HEIGHT,
        COLORS.botPaddle,
        COLORS.botHighlight,
        false
    );
    drawPaddle(
        ctx,
        state.playerX,
        PLAYER_PADDLE_TOP_Y,
        PADDLE_WIDTH,
        PADDLE_HEIGHT,
        COLORS.playerPaddle,
        COLORS.playerHighlight,
        true
    );
    drawBall(ctx, state.ball);
    if (effects) {
        drawEffects(ctx, effects);
    }
    drawOverlay(ctx, state);
}
