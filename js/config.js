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

export const COLORS = {
    primary: "#0095DD",
    canvasBg: "#eee",
    scrim: "rgba(238, 238, 238, 0.72)",
    cardBg: "rgba(255, 255, 255, 0.96)",
    textDark: "#333",
    textMuted: "#666",
    white: "#ffffff",
    badgeNewBest: "#ff8c00",
    servingHint: "rgba(0, 149, 221, 0.9)",
};
