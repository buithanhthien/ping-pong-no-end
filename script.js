const canvas = document.getElementById("myCanvas");
const ctx = canvas.getContext("2d");
const ballRadius = 10;
let x = canvas.width / 2;
let y = canvas.height - 30;
let dx = 2;
let dy = -2;
const paddleWidth = 75;
const paddleHeight = 10;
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
    for (let c = 0; c < brickColumnCount; ++c) {
        for (let r = 0; r < brickRowCount; ++r) {
            const b = bricks[c][r];

            if (b.status === 1) {
                if (
                    x + ballRadius > b.x &&
                    x - ballRadius < b.x + brickWidth &&
                    y + ballRadius > b.y &&
                    y - ballRadius < b.y + brickHeight
                ) {
                    dy = -dy;
                    b.status = 0;
                    score++;

                    if (score === brickColumnCount * brickRowCount) {
                        endGame("You Win! - Score: " + score);
                    }
                    return;
                }
            }
        }
    }
}

function update() {
    collisionDetection();
    if (isGameOver) {
        return;
    }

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

    if (x + dx < ballRadius || x + dx > canvas.width - ballRadius) {
        dx = -dx;
    }
    if (y + dy < ballRadius) {
        dy = -dy;
    } else if (y + dy > canvas.height - ballRadius) {
        if (x > paddleX && x < paddleX + paddleWidth) {
            dy = -dy;
        } else {
            lives--;
            if (lives <= 0) {
                endGame("Game Over!");
                return;
            } else {
                x = canvas.width / 2;
                y = canvas.height - 30;

                dx = 2;
                dy = -2;

                paddleX = (canvas.width - paddleWidth) / 2;
            }
        }
    }

    x += dx;
    y += dy;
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
