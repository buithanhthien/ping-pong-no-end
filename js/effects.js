import {
    PADDLE_WIDTH,
    BOT_PADDLE_WIDTH,
    PLAYER_PADDLE_TOP_Y,
    BOT_PADDLE_BOTTOM_Y,
    COLORS,
} from "./config.js?v=pong-4";

const MAX_PARTICLES = 100;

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
        color: COLORS.fxRing,
        startRadius: 3,
        endRadius: 13,
        age: 0,
        duration: 0.12,
    });
}

export function spawnPaddleImpact(fx, x, y, paddleX, isPlayer) {
    const paddleWidth = isPlayer ? PADDLE_WIDTH : BOT_PADDLE_WIDTH;
    const stripY = isPlayer ? PLAYER_PADDLE_TOP_Y : BOT_PADDLE_BOTTOM_Y;
    const baseDir = isPlayer ? -Math.PI / 2 : Math.PI / 2;

    fx.flashes.push({
        kind: "strip",
        x: paddleX,
        y: stripY,
        width: paddleWidth,
        color: isPlayer ? COLORS.playerPaddle : COLORS.fxRing,
        age: 0,
        duration: 0.14,
    });

    fx.flashes.push({
        kind: "ring",
        x,
        y,
        color: COLORS.fxRing,
        startRadius: 4,
        endRadius: 17,
        age: 0,
        duration: 0.14,
    });

    const count = 7;
    for (let i = 0; i < count; i++) {
        if (fx.particles.length >= MAX_PARTICLES) {
            fx.particles.shift();
        }

        const spread = (Math.random() - 0.5) * 1.9;
        const angle = baseDir + spread;
        const speed = 36 + Math.random() * 68;
        const size = 2 + Math.random() * 2;
        const duration = 0.24 + Math.random() * 0.18;

        fx.particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size,
            color: i % 2 === 0 ? COLORS.fxParticleDark : COLORS.fxParticleSoft,
            age: 0,
            duration,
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
        p.x += p.vx * dtSeconds;
        p.y += p.vy * dtSeconds;
        p.vx *= 0.96;
        p.vy *= 0.96;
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
            ctx.globalAlpha = alpha * 0.42;
            ctx.strokeStyle = f.color;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(f.x, f.y, radius, 0, Math.PI * 2);
            ctx.stroke();
        } else if (f.kind === "strip") {
            ctx.globalAlpha = alpha * 0.45;
            ctx.strokeStyle = f.color;
            ctx.lineWidth = 2.5;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(f.x + 5, f.y);
            ctx.lineTo(f.x + f.width - 5, f.y);
            ctx.stroke();
        }
    }

    for (let i = 0; i < fx.particles.length; i++) {
        const p = fx.particles[i];
        const t = Math.min(1, p.age / p.duration);
        const size = p.size * (1 - t * 0.55);

        ctx.globalAlpha = (1 - t) * 0.55;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, size * 0.5, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}
