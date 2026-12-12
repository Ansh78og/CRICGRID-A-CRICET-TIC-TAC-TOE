// ============================================
// CRICGRID 2.0
// PHASE 32 — RANDOM MODE
// ============================================

export const AI_GAME_MODES = [
    "ipl",
    "bbl",
    "international_all_time",
    "international_mixed"
];

export function getRandomMode() {
    const index = Math.floor(
        Math.random() * AI_GAME_MODES.length
    );

    return AI_GAME_MODES[index];
}

export function isSupportedAIMode(mode) {
    return AI_GAME_MODES.includes(mode);
}