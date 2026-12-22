import {
    BRICK_WIDTH,
    BRICK_HEIGHT,
    PADDLE_WIDTH,
    PADDLE_TOP_Y,
    COLORS,
} from "./config.js?v=step5-1";

const MAX_PARTICLES = 180;
const PARTICLE_GRAVITY = 220;

export function createEffectsState() {
    return {
        particles: [],
        flashes: [],
    };
}

export function clearEffects(fx) {
    fx.particles.length = 0;
    fx.flashes.length = 0;
}

export function spawnWallFlash(fx, x, y) {
    fx.flashes.push({
        kind: "ring",
        x,
        y,
        color: COLORS.wallGlow,
        startRadius: 4,
        endRadius: 15,
        age: 0,
        duration: 0.12,
    });
}

export function spawnPaddleFlash(fx, x, y, paddleX) {
    fx.flashes.push({
        kind: "paddle",
        x: paddleX,
        y: PADDLE_TOP_Y,
        width: PADDLE_WIDTH,
        color: COLORS.paddleHighlight,
        age: 0,
        duration: 0.15,
    });
    fx.flashes.push({
        kind: "ring",
        x,
        y,
        color: COLORS.paddleHighlight,
        startRadius: 4,
        endRadius: 18,
        age: 0,
        duration: 0.15,
    });
}

export function spawnBrickEffects(fx, brickX, brickY, row) {
    const palette = COLORS.brickRows[row % COLORS.brickRows.length];
    const count = 12;

    fx.flashes.push({
        kind: "brick",
        x: brickX,
        y: brickY,
        width: BRICK_WIDTH,
        height: BRICK_HEIGHT,
        color: palette.highlight,
        age: 0,
        duration: 0.14,
    });

    for (let i = 0; i < count; i++) {
        if (fx.particles.length >= MAX_PARTICLES) {
            fx.particles.shift();
        }

        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = 42 + Math.random() * 88;
        const size = 2.5 + Math.random() * 3;
        const duration = 0.32 + Math.random() * 0.23;

        fx.particles.push({
            x: brickX + Math.random() * BRICK_WIDTH,
            y: brickY + Math.random() * BRICK_HEIGHT,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 25,
            size,
            color: i % 3 === 0 ? palette.highlight : palette.base,
            age: 0,
            duration,
            round: i % 2 === 0,
        });
    }
}

export function updateEffects(fx, dtSeconds) {
    if (dtSeconds <= 0) {
        return;
    }

    for (let i = fx.particles.length - 1; i >= 0; i--) {
        const p = fx.particles[i];
        p.age += dtSeconds;
        if (p.age >= p.duration) {
            fx.particles.splice(i, 1);
            continue;
        }
        p.vy += PARTICLE_GRAVITY * dtSeconds;
        p.x += p.vx * dtSeconds;
        p.y += p.vy * dtSeconds;
    }

    for (let i = fx.flashes.length - 1; i >= 0; i--) {
        const f = fx.flashes[i];
        f.age += dtSeconds;
        if (f.age >= f.duration) {
            fx.flashes.splice(i, 1);
        }
    }
}

export function drawEffects(ctx, fx) {
    if (fx.flashes.length === 0 && fx.particles.length === 0) {
        return;
    }

    ctx.save();

    for (let i = 0; i < fx.flashes.length; i++) {
        const f = fx.flashes[i];
        const t = Math.min(1, f.age / f.duration);
        const alpha = 1 - t;

        if (f.kind === "ring") {
            const radius = f.startRadius + (f.endRadius - f.startRadius) * t;
            ctx.globalAlpha = alpha * 0.8;
            ctx.strokeStyle = f.color;
            ctx.lineWidth = 2 * (1 - t * 0.5);
            ctx.beginPath();
            ctx.arc(f.x, f.y, radius, 0, Math.PI * 2);
            ctx.stroke();
        } else if (f.kind === "paddle") {
            ctx.globalAlpha = alpha * 0.9;
            ctx.strokeStyle = f.color;
            ctx.lineWidth = 3;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(f.x + 4, f.y + 1);
            ctx.lineTo(f.x + f.width - 4, f.y + 1);
            ctx.stroke();
        } else if (f.kind === "brick") {
            ctx.globalAlpha = alpha * 0.85;
            ctx.strokeStyle = f.color;
            ctx.lineWidth = 2;
            ctx.strokeRect(f.x + 1, f.y + 1, f.width - 2, f.height - 2);
        }
    }

    for (let i = 0; i < fx.particles.length; i++) {
        const p = fx.particles[i];
        const t = Math.min(1, p.age / p.duration);
        const scale = 1 - t * 0.65;
        const size = p.size * scale;

        ctx.globalAlpha = (1 - t) * 0.95;
        ctx.fillStyle = p.color;

        if (p.round) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, size * 0.5, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillRect(p.x - size * 0.5, p.y - size * 0.5, size, size);
        }
    }

    ctx.restore();
}
