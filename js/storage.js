import { HIGH_SCORE_KEY, MUTED_KEY } from "./config.js?v=step5-1";

export function loadHighScore() {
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

export function saveHighScore(value) {
    try {
        localStorage.setItem(HIGH_SCORE_KEY, String(value));
    } catch {
        // Ignore storage errors (e.g. restricted in-app browsers)
    }
}

export function loadMuted() {
    try {
        return localStorage.getItem(MUTED_KEY) === "1";
    } catch {
        return false;
    }
}

export function saveMuted(value) {
    try {
        localStorage.setItem(MUTED_KEY, value ? "1" : "0");
    } catch {
        // Ignore storage errors (e.g. restricted in-app browsers)
    }
}
