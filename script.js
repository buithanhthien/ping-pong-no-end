const canvas = document.getElementById("myCanvas");
const ctx = canvas.getContext("2d");
const ballRadius = 10;
const INITIAL_DX = 2;
const INITIAL_DY = -2;
const BALL_SPEED = Math.hypot(INITIAL_DX, INITIAL_DY);
const MAX_BOUNCE_ANGLE = Math.PI / 3;
let x = canvas.width / 2;
let y = canvas.height - 30;
let dx = INITIAL_DX;
let dy = INITIAL_DY;
const paddleWidth = 75;
const paddleHeight = 10;
const paddleTopY = canvas.height - paddleHeight;
let paddleX = (canvas.width - paddleWidth) / 2;
let rightPressed = false;
let leftPressed = false;
const brickColumnCount = 5;
const brickRowCount = 3;
const brickWidth = 75;
const brickHeight = 20;
const brickPadding = 10;
const brickOffsetLeft = 30;
const brickOffsetTop = 30;
const bricks = [];
let score = 0;
let lives = 3;

const FIXED_STEP = 10;
const MAX_DELTA_TIME = 50;
let isGameOver = false;
let animationId = null;
let lastTime = null;
let accumulator = 0;

for (let c = 0; c < brickColumnCount; ++c) {
    bricks[c] = [];

    for (let r = 0; r < brickRowCount; ++r) {
        const brickX = (c * (brickWidth + brickPadding)) + brickOffsetLeft;
        const brickY = (r * (brickHeight + brickPadding)) + brickOffsetTop;
        bricks[c][r] = { x: brickX, y: brickY, status: 1 };
    }
}

function drawBricks() {
    for (let c = 0; c < brickColumnCount; ++c) {
        for (let r = 0; r < brickRowCount; ++r) {
            const b = bricks[c][r];

            if (b.status === 1) {
                ctx.beginPath();
                ctx.rect(b.x, b.y, brickWidth, brickHeight);
                ctx.fillStyle = "#0095DD";
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}

document.addEventListener("keyup", keyUpHandler, false);
document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("mousemove", mouseMoveHandler, false);

function drawBall() {
    ctx.beginPath();
    ctx.arc(x, y, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#0095DD";
    ctx.fill();
    ctx.closePath();
}

function drawPaddle() {
    ctx.beginPath();
    ctx.rect(paddleX, canvas.height - paddleHeight, paddleWidth, paddleHeight);
    ctx.fillStyle = "#0095DD";
    ctx.fill();
    ctx.closePath();
}

function keyUpHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight") {
        rightPressed = false;
    } else if (e.key === "Left" || e.key === "ArrowLeft") {
        leftPressed = false;
    }
}

function keyDownHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight") {
        rightPressed = true;
    } else if (e.key === "Left" || e.key === "ArrowLeft") {
        leftPressed = true;
    }
}

function mouseMoveHandler(e) {
    const relativeX = e.clientX - canvas.getBoundingClientRect().left;

    if (relativeX > 0 && relativeX < canvas.width) {
        paddleX = Math.max(0, Math.min(canvas.width - paddleWidth, relativeX - paddleWidth / 2));
    }
}

function drawScore() {
    ctx.font = "17px Arial";
    ctx.fillStyle = "#0095DD";
    ctx.fillText("Score: " + score, 8, 20);
}

function drawLives() {
    ctx.font = "17px Arial";
    ctx.fillStyle = "#0095DD";
    ctx.fillText("Lives: " + lives, canvas.width - 65, 20);
}

function endGame(message) {
    if (isGameOver) {
        return;
    }

    isGameOver = true;
    if (animationId !== null) {
        cancelAnimationFrame(animationId);
    }
    render();
    alert(message);
    document.location.reload();
}

function collisionDetection() {
    let hit = null;

    for (let c = 0; c < brickColumnCount; ++c) {
        for (let r = 0; r < brickRowCount; ++r) {
            const b = bricks[c][r];

            if (b.status === 1) {
                const closestX = Math.max(b.x, Math.min(x, b.x + brickWidth));
                const closestY = Math.max(b.y, Math.min(y, b.y + brickHeight));
                const diffX = x - closestX;
                const diffY = y - closestY;
                const distSq = diffX * diffX + diffY * diffY;

                if (distSq <= ballRadius * ballRadius && (!hit || distSq < hit.distSq)) {
                    hit = { b, closestX, closestY, diffX, diffY, distSq };
                }
            }
        }
    }

    if (!hit) {
        return;
    }

    const { b, closestX, closestY, diffX, diffY, distSq } = hit;

    if (distSq > 0) {
        const dist = Math.sqrt(distSq);
        x = closestX + (diffX / dist) * ballRadius;
        y = closestY + (diffY / dist) * ballRadius;

        if (Math.abs(diffX) > Math.abs(diffY)) {
            dx = diffX > 0 ? Math.abs(dx) : -Math.abs(dx);
        } else if (Math.abs(diffY) > Math.abs(diffX)) {
            dy = diffY > 0 ? Math.abs(dy) : -Math.abs(dy);
        } else {
            dx = diffX > 0 ? Math.abs(dx) : -Math.abs(dx);
            dy = diffY > 0 ? Math.abs(dy) : -Math.abs(dy);
        }
    } else {
        const penLeft = x - b.x;
        const penRight = (b.x + brickWidth) - x;
        const penTop = y - b.y;
        const penBottom = (b.y + brickHeight) - y;
        const minPen = Math.min(penLeft, penRight, penTop, penBottom);

        if (minPen === penLeft) {
            x = b.x - ballRadius;
            dx = -Math.abs(dx);
        } else if (minPen === penRight) {
            x = b.x + brickWidth + ballRadius;
            dx = Math.abs(dx);
        } else if (minPen === penTop) {
            y = b.y - ballRadius;
            dy = -Math.abs(dy);
        } else {
            y = b.y + brickHeight + ballRadius;
            dy = Math.abs(dy);
        }
    }

    x = Math.max(ballRadius, Math.min(canvas.width - ballRadius, x));
    if (y < ballRadius) {
        y = ballRadius;
    }

    b.status = 0;
    score++;

    if (score === brickColumnCount * brickRowCount) {
        endGame("You Win! - Score: " + score);
    }
}

function update() {
    // 1. Di chuyển thanh đỡ theo bàn phím
    if (rightPressed) {
        paddleX += 7;

        if (paddleX + paddleWidth > canvas.width) {
            paddleX = canvas.width - paddleWidth;
        }
    } else if (leftPressed) {
        paddleX -= 7;

        if (paddleX < 0) {
            paddleX = 0;
        }
    }

    // 2. Lưu vị trí trước đó và cập nhật vị trí bóng
    const prevX = x;
    const prevY = y;
    x += dx;
    y += dy;

    // 3. Va chạm tường trái/phải/trên
    if (x < ballRadius) {
        x = ballRadius;
        dx = Math.abs(dx);
    } else if (x > canvas.width - ballRadius) {
        x = canvas.width - ballRadius;
        dx = -Math.abs(dx);
    }
    if (y < ballRadius) {
        y = ballRadius;
        dy = Math.abs(dy);
    }

    // 4. Va chạm bóng – thanh đỡ và kiểm tra đáy canvas
    let bouncedOnPaddle = false;

    if (dy > 0 && prevY <= paddleTopY && y <= paddleTopY) {
        const closestX = Math.max(paddleX, Math.min(x, paddleX + paddleWidth));
        const distX = x - closestX;
        const distY = y - paddleTopY;

        if (distX * distX + distY * distY <= ballRadius * ballRadius) {
            y = paddleTopY - Math.sqrt(Math.max(0, ballRadius * ballRadius - distX * distX));
            x = Math.max(ballRadius, Math.min(canvas.width - ballRadius, x));

            const paddleCenter = paddleX + paddleWidth / 2;
            const hitRatio = Math.max(-1, Math.min(1, (x - paddleCenter) / (paddleWidth / 2)));
            const bounceAngle = hitRatio * MAX_BOUNCE_ANGLE;
            dx = BALL_SPEED * Math.sin(bounceAngle);
            dy = -BALL_SPEED * Math.cos(bounceAngle);
            bouncedOnPaddle = true;
        }
    }

    if (!bouncedOnPaddle && y > canvas.height - ballRadius) {
        lives--;
        if (lives <= 0) {
            endGame("Game Over!");
            return;
        }

        x = canvas.width / 2;
        y = canvas.height - 30;
        dx = INITIAL_DX;
        dy = INITIAL_DY;
        paddleX = (canvas.width - paddleWidth) / 2;
    }

    // 5. Va chạm bóng – gạch
    collisionDetection();
}

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBricks();
    drawBall();
    drawPaddle();
    drawScore();
    drawLives();
}

function gameLoop(timestamp) {
    if (isGameOver) {
        return;
    }

    if (lastTime === null) {
        lastTime = timestamp;
    }

    const deltaTime = Math.min(timestamp - lastTime, MAX_DELTA_TIME);
    lastTime = timestamp;
    accumulator += deltaTime;

    while (accumulator >= FIXED_STEP) {
        update();
        if (isGameOver) {
            return;
        }
        accumulator -= FIXED_STEP;
    }

    render();
    animationId = requestAnimationFrame(gameLoop);
}

animationId = requestAnimationFrame(gameLoop);
