import {
    GAME_WIDTH,
    GAME_HEIGHT,
    BALL_RADIUS,
    BALL_SPEED,
    MAX_BOUNCE_ANGLE,
    PADDLE_WIDTH,
    PADDLE_SPEED,
    PLAYER_PADDLE_TOP_Y,
    BOT_PADDLE_WIDTH,
    BOT_PADDLE_BOTTOM_Y,
} from "./config.js?v=pong-1";

export function updatePlayerPaddleByKeys(state) {
    if (state.rightPressed) {
        state.playerX += PADDLE_SPEED;
        if (state.playerX + PADDLE_WIDTH > GAME_WIDTH) {
            state.playerX = GAME_WIDTH - PADDLE_WIDTH;
        }
    } else if (state.leftPressed) {
        state.playerX -= PADDLE_SPEED;
        if (state.playerX < 0) {
            state.playerX = 0;
        }
    }
}

export function updatePlayingStep(state) {
    const events = [];
    const { ball } = state;

    // 1. Move player paddle via keyboard
    updatePlayerPaddleByKeys(state);

    // 2. Save previous position and advance ball
    const prevY = ball.y;
    ball.x += ball.dx;
    ball.y += ball.dy;

    // 3. Left / right wall bounce
    if (ball.x < BALL_RADIUS) {
        ball.x = BALL_RADIUS;
        ball.dx = Math.abs(ball.dx);
        events.push({ type: "wall", x: 0, y: ball.y });
    } else if (ball.x > GAME_WIDTH - BALL_RADIUS) {
        ball.x = GAME_WIDTH - BALL_RADIUS;
        ball.dx = -Math.abs(ball.dx);
        events.push({ type: "wall", x: GAME_WIDTH, y: ball.y });
    }

    // 4. Slide Bot tracking (100% unbeatable living wall)
    const targetBotX = Math.max(
        0,
        Math.min(GAME_WIDTH - BOT_PADDLE_WIDTH, ball.x - BOT_PADDLE_WIDTH / 2)
    );
    if (ball.dy < 0) {
        state.botX = targetBotX;
    } else {
        state.botX += (targetBotX - state.botX) * 0.14;
        state.botX = Math.max(0, Math.min(GAME_WIDTH - BOT_PADDLE_WIDTH, state.botX));
    }

    // 5. Bot paddle collision (top)
    if (ball.dy < 0 && ball.y - BALL_RADIUS <= BOT_PADDLE_BOTTOM_Y) {
        state.botX = targetBotX;
        ball.y = BOT_PADDLE_BOTTOM_Y + BALL_RADIUS;
        ball.dy = Math.abs(ball.dy);
        events.push({
            type: "bot_hit",
            x: ball.x,
            y: BOT_PADDLE_BOTTOM_Y,
        });
    }

    // 6. Player paddle collision (bottom, rounded top surface with 60° steering)
    let bouncedOnPlayer = false;

    if (ball.dy > 0 && prevY <= PLAYER_PADDLE_TOP_Y && ball.y <= PLAYER_PADDLE_TOP_Y) {
        const closestX = Math.max(state.playerX, Math.min(ball.x, state.playerX + PADDLE_WIDTH));
        const distX = ball.x - closestX;
        const distY = ball.y - PLAYER_PADDLE_TOP_Y;

        if (distX * distX + distY * distY <= BALL_RADIUS * BALL_RADIUS) {
            ball.y = PLAYER_PADDLE_TOP_Y - Math.sqrt(Math.max(0, BALL_RADIUS * BALL_RADIUS - distX * distX));
            ball.x = Math.max(BALL_RADIUS, Math.min(GAME_WIDTH - BALL_RADIUS, ball.x));

            const paddleCenter = state.playerX + PADDLE_WIDTH / 2;
            const hitRatio = Math.max(-1, Math.min(1, (ball.x - paddleCenter) / (PADDLE_WIDTH / 2)));
            const bounceAngle = hitRatio * MAX_BOUNCE_ANGLE;
            ball.dx = BALL_SPEED * Math.sin(bounceAngle);
            ball.dy = -BALL_SPEED * Math.cos(bounceAngle);
            bouncedOnPlayer = true;

            state.rally += 1;
            events.push({
                type: "player_hit",
                x: ball.x,
                y: PLAYER_PADDLE_TOP_Y,
                hitRatio,
                rally: state.rally,
            });
        }
    }

    // 7. Bottom miss -> gameover
    if (!bouncedOnPlayer && ball.y - BALL_RADIUS > GAME_HEIGHT) {
        events.push({
            type: "miss",
            x: ball.x,
            y: GAME_HEIGHT,
        });
    }

    return events;
}
