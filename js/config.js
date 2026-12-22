export const GAME_WIDTH = 400;
export const GAME_HEIGHT = 480;

export const BALL_RADIUS = 9;
export const BALL_SPEED = 3.6;
export const MAX_BOUNCE_ANGLE = Math.PI / 3;
export const INITIAL_DX = 2.0;
export const INITIAL_DY = -Math.sqrt(BALL_SPEED * BALL_SPEED - INITIAL_DX * INITIAL_DX);

export const PADDLE_WIDTH = 76;
export const PADDLE_HEIGHT = 10;
export const PADDLE_SPEED = 7;
export const PLAYER_PADDLE_TOP_Y = GAME_HEIGHT - 22 - PADDLE_HEIGHT;

export const BOT_PADDLE_WIDTH = 76;
export const BOT_PADDLE_HEIGHT = 10;
export const BOT_PADDLE_TOP_Y = 22;
export const BOT_PADDLE_BOTTOM_Y = BOT_PADDLE_TOP_Y + BOT_PADDLE_HEIGHT;

export const FIXED_STEP = 10;
export const MAX_DELTA = 50;

export const TAP_MAX_DIST = 10;
export const TAP_MAX_TIME = 350;

export const BEST_TIME_KEY = "ping_pong_best_time_ms_v1";
export const MUTED_KEY = "ping_pong_muted_v1";

export function formatTime(ms) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

export const COLORS = {
    pageBg: "#e5e7eb",
    courtBg: "#f8fafc",
    courtBorder: "#cbd5e1",
    midLine: "#cbd5e1",
    playerPaddle: "#0f172a",
    playerHighlight: "#475569",
    botPaddle: "#475569",
    botHighlight: "#94a3b8",
    ball: "#0f172a",
    ballHighlight: "#ffffff",
    hudText: "#334155",
    hudWatermark: "#0f172a",
    fxRing: "#64748b",
    fxParticleDark: "#0f172a",
    fxParticleSoft: "#64748b",
    scrim: "rgba(248, 250, 252, 0.82)",
    cardBg: "#ffffff",
    cardBorder: "#cbd5e1",
    btnBg: "#0f172a",
    btnText: "#f8fafc",
    textDark: "#0f172a",
    textMuted: "#475569",
    badgeNewBest: "#d97706",
    badgeNewBestText: "#ffffff",
    servingHint: "rgba(51, 65, 85, 0.88)",
};
