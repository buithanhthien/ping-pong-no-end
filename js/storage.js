import { BEST_TIME_KEY, MUTED_KEY } from "./config.js?v=pong-2";

export function loadBestTimeMs() {
    try {
        const raw = localStorage.getItem(BEST_TIME_KEY);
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

export function saveBestTimeMs(value) {
    try {
        localStorage.setItem(BEST_TIME_KEY, String(Math.max(0, Math.floor(value))));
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
