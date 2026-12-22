export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 320;

export const BALL_RADIUS = 10;
export const INITIAL_DX = 2;
export const INITIAL_DY = -2;
export const BALL_SPEED = Math.hypot(INITIAL_DX, INITIAL_DY);
export const MAX_BOUNCE_ANGLE = Math.PI / 3;

export const PADDLE_WIDTH = 75;
export const PADDLE_HEIGHT = 10;
export const PADDLE_TOP_Y = GAME_HEIGHT - PADDLE_HEIGHT;
export const PADDLE_SPEED = 7;

export const BRICK_COLUMN_COUNT = 5;
export const BRICK_ROW_COUNT = 3;
export const BRICK_WIDTH = 75;
export const BRICK_HEIGHT = 20;
export const BRICK_PADDING = 10;
export const BRICK_OFFSET_LEFT = 30;
export const BRICK_OFFSET_TOP = 30;
export const TOTAL_BRICKS = BRICK_COLUMN_COUNT * BRICK_ROW_COUNT;

export const INITIAL_LIVES = 3;
export const FIXED_STEP = 10;
export const MAX_DELTA = 50;

export const TAP_MAX_DIST = 10;
export const TAP_MAX_TIME = 350;

export const HIGH_SCORE_KEY = "brick_break_high_score_v1";
export const MUTED_KEY = "brick_break_muted_v1";

export const COLORS = {
    pageBg: "#090e1a",
    canvasBg: "#0f172a",
    wallBorder: "#334155",
    wallGlow: "#38bdf8",
    brickRows: [
        { base: "#f43f5e", highlight: "#fda4af", edge: "#be123c" },
        { base: "#f59e0b", highlight: "#fde68a", edge: "#b45309" },
        { base: "#22d3ee", highlight: "#a5f3fc", edge: "#0e7490" },
    ],
    ballCore: "#f8fafc",
    ballGlowInner: "rgba(56, 189, 248, 0.55)",
    ballGlowOuter: "rgba(56, 189, 248, 0)",
    paddle: "#38bdf8",
    paddleHighlight: "#e0f2fe",
    paddleEdge: "#0284c7",
    hudText: "#e2e8f0",
    hudMuted: "#94a3b8",
    bestAccent: "#fbbf24",
    scrim: "rgba(9, 14, 26, 0.72)",
    cardBg: "#111c33",
    cardBorder: "#38bdf8",
    btnBg: "#38bdf8",
    btnText: "#082f49",
    textLight: "#e2e8f0",
    textMuted: "#94a3b8",
    badgeNewBest: "#fbbf24",
    badgeNewBestText: "#082f49",
    servingHint: "rgba(224, 242, 254, 0.92)",
};
