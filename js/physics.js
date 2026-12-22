import {
    GAME_WIDTH,
    GAME_HEIGHT,
    BALL_RADIUS,
    BALL_SPEED,
    MAX_BOUNCE_ANGLE,
    PADDLE_WIDTH,
    PADDLE_TOP_Y,
    PADDLE_SPEED,
    BRICK_COLUMN_COUNT,
    BRICK_ROW_COUNT,
    BRICK_WIDTH,
    BRICK_HEIGHT,
    BRICK_PADDING,
    BRICK_OFFSET_LEFT,
    BRICK_OFFSET_TOP,
    TOTAL_BRICKS,
} from "./config.js?v=step5-1";

export function createBricks() {
    const bricks = [];
    for (let c = 0; c < BRICK_COLUMN_COUNT; ++c) {
        bricks[c] = [];
        for (let r = 0; r < BRICK_ROW_COUNT; ++r) {
            const brickX = (c * (BRICK_WIDTH + BRICK_PADDING)) + BRICK_OFFSET_LEFT;
            const brickY = (r * (BRICK_HEIGHT + BRICK_PADDING)) + BRICK_OFFSET_TOP;
            bricks[c][r] = { x: brickX, y: brickY, row: r, status: 1 };
        }
    }
    return bricks;
}

export function updatePaddleByKeys(state) {
    if (state.rightPressed) {
        state.paddleX += PADDLE_SPEED;
        if (state.paddleX + PADDLE_WIDTH > GAME_WIDTH) {
            state.paddleX = GAME_WIDTH - PADDLE_WIDTH;
        }
    } else if (state.leftPressed) {
        state.paddleX -= PADDLE_SPEED;
        if (state.paddleX < 0) {
            state.paddleX = 0;
        }
    }
}

function resolveBrickCollision(state, events) {
    const { ball, bricks } = state;
    let hit = null;

    for (let c = 0; c < BRICK_COLUMN_COUNT; ++c) {
        for (let r = 0; r < BRICK_ROW_COUNT; ++r) {
            const b = bricks[c][r];
            if (b.status !== 1) {
                continue;
            }

            const closestX = Math.max(b.x, Math.min(ball.x, b.x + BRICK_WIDTH));
            const closestY = Math.max(b.y, Math.min(ball.y, b.y + BRICK_HEIGHT));
            const diffX = ball.x - closestX;
            const diffY = ball.y - closestY;
            const distSq = diffX * diffX + diffY * diffY;

            if (distSq <= BALL_RADIUS * BALL_RADIUS && (!hit || distSq < hit.distSq)) {
                hit = { b, closestX, closestY, diffX, diffY, distSq };
            }
        }
    }

    if (!hit) {
        return;
    }

    const { b, closestX, closestY, diffX, diffY, distSq } = hit;

    if (distSq > 0) {
        const dist = Math.sqrt(distSq);
        ball.x = closestX + (diffX / dist) * BALL_RADIUS;
        ball.y = closestY + (diffY / dist) * BALL_RADIUS;

        if (Math.abs(diffX) > Math.abs(diffY)) {
            ball.dx = diffX > 0 ? Math.abs(ball.dx) : -Math.abs(ball.dx);
        } else if (Math.abs(diffY) > Math.abs(diffX)) {
            ball.dy = diffY > 0 ? Math.abs(ball.dy) : -Math.abs(ball.dy);
        } else {
            ball.dx = diffX > 0 ? Math.abs(ball.dx) : -Math.abs(ball.dx);
            ball.dy = diffY > 0 ? Math.abs(ball.dy) : -Math.abs(ball.dy);
        }
    } else {
        const penLeft = ball.x - b.x;
        const penRight = (b.x + BRICK_WIDTH) - ball.x;
        const penTop = ball.y - b.y;
        const penBottom = (b.y + BRICK_HEIGHT) - ball.y;
        const minPen = Math.min(penLeft, penRight, penTop, penBottom);

        if (minPen === penLeft) {
            ball.x = b.x - BALL_RADIUS;
            ball.dx = -Math.abs(ball.dx);
        } else if (minPen === penRight) {
            ball.x = b.x + BRICK_WIDTH + BALL_RADIUS;
            ball.dx = Math.abs(ball.dx);
        } else if (minPen === penTop) {
            ball.y = b.y - BALL_RADIUS;
            ball.dy = -Math.abs(ball.dy);
        } else {
            ball.y = b.y + BRICK_HEIGHT + BALL_RADIUS;
            ball.dy = Math.abs(ball.dy);
        }
    }

    ball.x = Math.max(BALL_RADIUS, Math.min(GAME_WIDTH - BALL_RADIUS, ball.x));
    if (ball.y < BALL_RADIUS) {
        ball.y = BALL_RADIUS;
    }

    b.status = 0;
    state.score++;

    events.push({
        type: "brick",
        x: closestX,
        y: closestY,
        row: b.row,
        brickX: b.x,
        brickY: b.y,
    });

    if (state.score === TOTAL_BRICKS) {
        events.push({
            type: "win",
            x: ball.x,
            y: ball.y,
        });
    }
}

export function updatePlayingStep(state) {
    const events = [];
    const { ball } = state;

    // 1. Di chuyển thanh đỡ theo bàn phím
    updatePaddleByKeys(state);

    // 2. Lưu vị trí trước đó và cập nhật vị trí bóng
    const prevX = ball.x;
    const prevY = ball.y;
    ball.x += ball.dx;
    ball.y += ball.dy;

    // 3. Va chạm tường trái/phải/trên
    if (ball.x < BALL_RADIUS) {
        ball.x = BALL_RADIUS;
        ball.dx = Math.abs(ball.dx);
        events.push({ type: "wall", x: 0, y: ball.y });
    } else if (ball.x > GAME_WIDTH - BALL_RADIUS) {
        ball.x = GAME_WIDTH - BALL_RADIUS;
        ball.dx = -Math.abs(ball.dx);
        events.push({ type: "wall", x: GAME_WIDTH, y: ball.y });
    }
    if (ball.y < BALL_RADIUS) {
        ball.y = BALL_RADIUS;
        ball.dy = Math.abs(ball.dy);
        events.push({ type: "wall", x: ball.x, y: 0 });
    }

    // 4. Va chạm bóng – thanh đỡ và kiểm tra đáy canvas
    let bouncedOnPaddle = false;

    if (ball.dy > 0 && prevY <= PADDLE_TOP_Y && ball.y <= PADDLE_TOP_Y) {
        const closestX = Math.max(state.paddleX, Math.min(ball.x, state.paddleX + PADDLE_WIDTH));
        const distX = ball.x - closestX;
        const distY = ball.y - PADDLE_TOP_Y;

        if (distX * distX + distY * distY <= BALL_RADIUS * BALL_RADIUS) {
            ball.y = PADDLE_TOP_Y - Math.sqrt(Math.max(0, BALL_RADIUS * BALL_RADIUS - distX * distX));
            ball.x = Math.max(BALL_RADIUS, Math.min(GAME_WIDTH - BALL_RADIUS, ball.x));

            const paddleCenter = state.paddleX + PADDLE_WIDTH / 2;
            const hitRatio = Math.max(-1, Math.min(1, (ball.x - paddleCenter) / (PADDLE_WIDTH / 2)));
            const bounceAngle = hitRatio * MAX_BOUNCE_ANGLE;
            ball.dx = BALL_SPEED * Math.sin(bounceAngle);
            ball.dy = -BALL_SPEED * Math.cos(bounceAngle);
            bouncedOnPaddle = true;

            events.push({
                type: "paddle",
                x: closestX,
                y: PADDLE_TOP_Y,
                hitRatio,
            });
        }
    }

    if (!bouncedOnPaddle && ball.y > GAME_HEIGHT - BALL_RADIUS) {
        state.lives--;
        events.push({
            type: state.lives <= 0 ? "gameover" : "life_lost",
            x: ball.x,
            y: GAME_HEIGHT - BALL_RADIUS,
        });
        return events;
    }

    // 5. Va chạm bóng – gạch
    resolveBrickCollision(state, events);
    return events;
}
