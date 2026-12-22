const PENTATONIC_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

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

        const attack = Math.min(0.008, durationSec * 0.25);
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
    playTone(330, 290, 0.055, 0.06, "sine");
}

export function playPaddle(hitRatio = 0) {
    const base = 210 + Math.min(1, Math.abs(hitRatio)) * 60;
    playTone(base, base * 1.12, 0.07, 0.09, "triangle");
}

export function playBrick(combo = 0) {
    const idx = Math.min(Math.max(0, combo), PENTATONIC_HZ.length - 1);
    const freq = PENTATONIC_HZ[idx];
    playTone(freq, freq * 1.04, 0.085, 0.095, "triangle");
}

export function playLoseLife() {
    playTone(300, 130, 0.22, 0.11, "sawtooth");
}

export function playGameOver() {
    const notes = [330, 261.63, 196];
    notes.forEach((freq, i) => {
        playTone(freq, freq * 0.94, 0.16, 0.1, "triangle", i * 0.12);
    });
}

export function playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
        playTone(freq, freq, 0.15, 0.095, "triangle", i * 0.095);
    });
}
