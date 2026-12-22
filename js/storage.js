import { HIGH_SCORE_KEY } from "./config.js?v=step4-1";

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
