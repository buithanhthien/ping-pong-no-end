const canvas = document.getElementById("myCanvas");
const ctx = canvas.getContext("2d");

const ballRadius = 10;
const INITIAL_DX = 2;
const INITIAL_DY = -2;
const BALL_SPEED = Math.hypot(INITIAL_DX, INITIAL_DY);
const MAX_BOUNCE_ANGLE = Math.PI / 3;
const paddleWidth = 75;
const paddleHeight = 10;
const paddleTopY = canvas.height - paddleHeight;
const paddleSpeed = 7;

const brickColumnCount = 5;
const brickRowCount = 3;
const brickWidth = 75;
const brickHeight = 20;
const brickPadding = 10;
const brickOffsetLeft = 30;
const brickOffsetTop = 30;
const totalBricks = brickColumnCount * brickRowCount;

const FIXED_STEP = 10;
const MAX_DELTA_TIME = 50;
const HIGH_SCORE_KEY = "brick_break_high_score_v1";

let x = 0;
let y = 0;
let dx = INITIAL_DX;
let dy = INITIAL_DY;
let paddleX = (canvas.width - paddleWidth) / 2;
let rightPressed = false;
let leftPressed = false;
let bricks = [];
let score = 0;
let lives = 3;

let highScore = loadHighScore();
let bestAtRoundStart = highScore;
let isNewBest = false;

let gameState = "start";
let pausedFromState = "playing";
let lastTime = 0;
let accumulator = 0;

function loadHighScore() {
    try {
        const raw = localStorage.getItem(HIGH_SCORE_KEY);
        if (raw === null) {
            return 0;
        }
        const parsed = Number(raw);
        if (Number.isInteger(parsed) && parsed >= 0) {
            return parsed;
        }
        return 0;
    } catch {
        return 0;
    }
}

function saveHighScore(value) {
    try {
        localStorage.setItem(HIGH_SCORE_KEY, String(value));
    } catch {
        // Ignore storage errors (e.g. restricted in-app browsers)
    }
}

function updateHighScore() {
    if (score > highScore) {
        highScore = score;
        saveHighScore(highScore);
    }
    if (score > bestAtRoundStart && score > 0) {
        isNewBest = true;
    }
}

function setGameState(nextState) {
    gameState = nextState;
    canvas.style.cursor = nextState === "playing" ? "default" : "pointer";
}

function initBricks() {
    bricks = [];
    for (let c = 0; c < brickColumnCount; ++c) {
        bricks[c] = [];
        for (let r = 0; r < brickRowCount; ++r) {
            const brickX = (c * (brickWidth + brickPadding)) + brickOffsetLeft;
            const brickY = (r * (brickHeight + brickPadding)) + brickOffsetTop;
            bricks[c][r] = { x: brickX, y: brickY, status: 1 };
        }
    }
}

function placeBallOnPaddle() {
    x = paddleX + paddleWidth / 2;
    y = paddleTopY - ballRadius;
    dx = INITIAL_DX;
    dy = INITIAL_DY;
}

function clearPressedKeys() {
    leftPressed = false;
    rightPressed = false;
}

function resetGame(nextState = "serving") {
    score = 0;
    lives = 3;
    isNewBest = false;
    bestAtRoundStart = highScore;
    initBricks();
    paddleX = (canvas.width - paddleWidth) / 2;
    clearPressedKeys();
    placeBallOnPaddle();
    accumulator = 0;
    lastTime = 0;
    setGameState(nextState);
}

function launchBall() {
    dx = INITIAL_DX;
    dy = INITIAL_DY;
    accumulator = 0;
    lastTime = 0;
    setGameState("playing");
}

function pauseGame() {
    if (gameState !== "playing" && gameState !== "serving") {
        return;
    }
    pausedFromState = gameState;
    clearPressedKeys();
    accumulator = 0;
    lastTime = 0;
    setGameState("paused");
}

function resumeGame() {
    if (gameState !== "paused") {
        return;
    }
    accumulator = 0;
    lastTime = 0;
    setGameState(pausedFromState);
}

function keyUpHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight") {
        rightPressed = false;
    } else if (e.key === "Left" || e.key === "ArrowLeft") {
        leftPressed = false;
    }
}

function keyDownHandler(e) {
    if (e.repeat) {
        return;
    }

    const key = e.key;

    if (key === "Right" || key === "ArrowRight") {
        e.preventDefault();
        if (gameState === "playing" || gameState === "serving") {
            rightPressed = true;
        }
        return;
    }

    if (key === "Left" || key === "ArrowLeft") {
        e.preventDefault();
        if (gameState === "playing" || gameState === "serving") {
            leftPressed = true;
        }
        return;
    }

    if (key === " " || e.code === "Space" || key === "Enter") {
        if (gameState === "start" || gameState === "serving") {
            e.preventDefault();
            launchBall();
        } else if (gameState === "paused") {
            e.preventDefault();
            resumeGame();
        } else if (gameState === "win" || gameState === "gameover") {
            e.preventDefault();
            resetGame("serving");
        }
        return;
    }

    if (key === "p" || key === "P" || key === "Escape") {
        if (gameState === "playing" || gameState === "serving") {
            pauseGame();
        } else if (gameState === "paused") {
            resumeGame();
        }
        return;
    }

    if (key === "r" || key === "R") {
        if (gameState !== "start") {
            resetGame("serving");
        }
    }
}

function mouseMoveHandler(e) {
    if (gameState !== "playing" && gameState !== "serving") {
        return;
    }

    const relativeX = e.clientX - canvas.getBoundingClientRect().left;
    if (relativeX > 0 && relativeX < canvas.width) {
        paddleX = Math.max(0, Math.min(canvas.width - paddleWidth, relativeX - paddleWidth / 2));
        if (gameState === "serving") {
            x = paddleX + paddleWidth / 2;
            y = paddleTopY - ballRadius;
        }
    }
}

function canvasClickHandler() {
    if (gameState === "start" || gameState === "serving") {
        launchBall();
    } else if (gameState === "paused") {
        resumeGame();
    } else if (gameState === "win" || gameState === "gameover") {
        resetGame("serving");
    }
}

function handleVisibilityChange() {
    clearPressedKeys();
    if (document.hidden) {
        if (gameState === "playing") {
            pauseGame();
        }
    } else {
        lastTime = 0;
        accumulator = 0;
    }
}

function handleWindowBlur() {
    clearPressedKeys();
    if (gameState === "playing") {
        pauseGame();
    }
}

document.addEventListener("keyup", keyUpHandler, false);
document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("mousemove", mouseMoveHandler, false);
canvas.addEventListener("click", canvasClickHandler, false);
document.addEventListener("visibilitychange", handleVisibilityChange, false);
window.addEventListener("blur", handleWindowBlur, false);

function movePaddleByKeyboard() {
    if (rightPressed) {
        paddleX += paddleSpeed;
        if (paddleX + paddleWidth > canvas.width) {
            paddleX = canvas.width - paddleWidth;
        }
    } else if (leftPressed) {
        paddleX -= paddleSpeed;
        if (paddleX < 0) {
            paddleX = 0;
        }
    }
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
    updateHighScore();

    if (score === totalBricks) {
        clearPressedKeys();
        setGameState("win");
    }
}

function update() {
    if (gameState === "serving") {
        movePaddleByKeyboard();
        x = paddleX + paddleWidth / 2;
        y = paddleTopY - ballRadius;
        return;
    }

    if (gameState !== "playing") {
        return;
    }

    // 1. Di chuyển thanh đỡ theo bàn phím
    movePaddleByKeyboard();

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
        clearPressedKeys();

        if (lives <= 0) {
            updateHighScore();
            setGameState("gameover");
            return;
        }

        paddleX = (canvas.width - paddleWidth) / 2;
        placeBallOnPaddle();
        setGameState("serving");
        return;
    }

    // 5. Va chạm bóng – gạch
    collisionDetection();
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

function drawBall() {
    ctx.beginPath();
    ctx.arc(x, y, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#0095DD";
    ctx.fill();
    ctx.closePath();
}

function drawPaddle() {
    ctx.beginPath();
    ctx.rect(paddleX, paddleTopY, paddleWidth, paddleHeight);
    ctx.fillStyle = "#0095DD";
    ctx.fill();
    ctx.closePath();
}

function drawHUD() {
    ctx.save();
    ctx.font = "17px Arial";
    ctx.fillStyle = "#0095DD";
    ctx.textBaseline = "alphabetic";

    ctx.textAlign = "left";
    ctx.fillText("Score: " + score, 8, 20);

    ctx.textAlign = "center";
    ctx.fillText("Best: " + highScore, canvas.width / 2, 20);

    ctx.textAlign = "right";
    ctx.fillText("Lives: " + lives, canvas.width - 8, 20);
    ctx.restore();
}

function drawRoundedRect(rx, ry, rw, rh, radius) {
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

function drawCard(cardWidth, cardHeight) {
    const cx = (canvas.width - cardWidth) / 2;
    const cy = (canvas.height - cardHeight) / 2;

    ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
    drawRoundedRect(cx, cy, cardWidth, cardHeight, 12);
    ctx.fill();

    ctx.lineWidth = 2;
    ctx.strokeStyle = "#0095DD";
    ctx.stroke();

    return { cx, cy };
}

function drawPillButton(label, centerY, width = 148, height = 34) {
    const bx = (canvas.width - width) / 2;
    const by = centerY - height / 2;

    ctx.fillStyle = "#0095DD";
    drawRoundedRect(bx, by, width, height, height / 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, canvas.width / 2, centerY);
}

function drawOverlay() {
    if (gameState === "playing") {
        return;
    }

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (gameState === "serving") {
        ctx.font = "bold 13px Arial";
        ctx.fillStyle = "rgba(0, 149, 221, 0.9)";
        ctx.fillText("Press SPACE / Click to Launch", canvas.width / 2, canvas.height - 62);
        ctx.restore();
        return;
    }

    // Light scrim for full-screen overlays
    ctx.fillStyle = "rgba(238, 238, 238, 0.72)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;

    if (gameState === "start") {
        const { cy } = drawCard(340, 178);

        ctx.fillStyle = "#0095DD";
        ctx.font = "bold 28px Arial";
        ctx.fillText("BRICK BREAK", centerX, cy + 38);

        drawPillButton("PLAY", cy + 84, 132, 34);

        ctx.fillStyle = "#333";
        ctx.font = "13px Arial";
        ctx.fillText("Press SPACE or Click to Play", centerX, cy + 124);

        ctx.fillStyle = "#666";
        ctx.font = "11px Arial";
        ctx.fillText("Arrows / Mouse: Move  •  P / Esc: Pause  •  R: Replay", centerX, cy + 150);
    } else if (gameState === "paused") {
        const { cy } = drawCard(290, 134);

        ctx.fillStyle = "#0095DD";
        ctx.font = "bold 26px Arial";
        ctx.fillText("PAUSED", centerX, cy + 38);

        ctx.fillStyle = "#333";
        ctx.font = "13px Arial";
        ctx.fillText("Press SPACE / P / Click to Resume", centerX, cy + 78);

        ctx.fillStyle = "#666";
        ctx.font = "12px Arial";
        ctx.fillText("Press R to Replay", centerX, cy + 104);
    } else if (gameState === "win" || gameState === "gameover") {
        const title = gameState === "win" ? "YOU WIN!" : "GAME OVER!";
        const cardHeight = isNewBest ? 196 : 172;
        const { cy } = drawCard(320, cardHeight);

        ctx.fillStyle = "#0095DD";
        ctx.font = "bold 26px Arial";
        ctx.fillText(title, centerX, cy + 36);

        ctx.fillStyle = "#333";
        ctx.font = "15px Arial";
        ctx.fillText("Score: " + score + "  •  Best: " + highScore, centerX, cy + 70);

        let buttonY = cy + 114;
        if (isNewBest) {
            ctx.fillStyle = "#ff8c00";
            drawRoundedRect(centerX - 48, cy + 88, 96, 20, 10);
            ctx.fill();

            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 11px Arial";
            ctx.fillText("NEW BEST!", centerX, cy + 98);
            buttonY = cy + 136;
        }

        drawPillButton("PLAY AGAIN", buttonY, 148, 34);

        ctx.fillStyle = "#666";
        ctx.font = "12px Arial";
        ctx.fillText("Press SPACE / R / Click", centerX, buttonY + 34);
    }

    ctx.restore();
}

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBricks();
    drawBall();
    drawPaddle();
    drawHUD();
    drawOverlay();
}

function gameLoop(timestamp) {
    if (gameState === "playing" || gameState === "serving") {
        if (lastTime === 0) {
            lastTime = timestamp;
        }

        const deltaTime = Math.min(timestamp - lastTime, MAX_DELTA_TIME);
        lastTime = timestamp;
        accumulator += deltaTime;

        while (accumulator >= FIXED_STEP) {
            update();
            accumulator -= FIXED_STEP;
            if (gameState !== "playing" && gameState !== "serving") {
                accumulator = 0;
                break;
            }
        }
    } else {
        accumulator = 0;
        lastTime = timestamp;
    }

    render();
    requestAnimationFrame(gameLoop);
}

resetGame("start");
requestAnimationFrame(gameLoop);
