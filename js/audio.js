let audioCtx = null;
let muted = false;

function ensureContext() {
    if (audioCtx) {
        return audioCtx;
    }
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) {
        return null;
    }
    try {
        audioCtx = new Ctor();
    } catch {
        audioCtx = null;
    }
    return audioCtx;
}

function playTone(startFreq, endFreq, durationSec, volume, type = "triangle", delaySec = 0) {
    if (muted) {
        return;
    }
    const ctx = audioCtx;
    if (!ctx || ctx.state !== "running") {
        return;
    }

    try {
        const now = ctx.currentTime + delaySec;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(startFreq, now);
        if (endFreq !== startFreq) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
        }

        const attack = Math.min(0.006, durationSec * 0.25);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(volume, now + attack);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + durationSec + 0.01);
    } catch {
        // Ignore audio scheduling errors
    }
}

export function initAudio(initialMuted = false) {
    muted = Boolean(initialMuted);
}

export function unlockAudio() {
    const ctx = ensureContext();
    if (!ctx) {
        return;
    }
    try {
        if (ctx.state === "suspended") {
            const p = ctx.resume();
            if (p && typeof p.catch === "function") {
                p.catch(() => {});
            }
        }
    } catch {
        // Ignore autoplay restrictions
    }
}

export function isMuted() {
    return muted;
}

export function setMuted(value) {
    muted = Boolean(value);
}

export function toggleMute() {
    muted = !muted;
    return muted;
}

export function playWall() {
    playTone(340, 280, 0.045, 0.055, "sine");
}

export function playBotHit() {
    playTone(460, 500, 0.055, 0.065, "triangle");
}

export function playPlayerHit(hitRatio = 0) {
    const base = 220 + Math.min(1, Math.abs(hitRatio)) * 65;
    playTone(base, base * 1.12, 0.065, 0.095, "triangle");
}

export function playMiss() {
    playTone(280, 125, 0.22, 0.1, "sawtooth");
}
