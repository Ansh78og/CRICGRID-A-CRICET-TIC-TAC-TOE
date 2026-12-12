// ============================================
// CRICGRID 2.0
// PHASE 32 — LEVEL GENERATOR
// ============================================

import {
    getRandomMode,
    isSupportedAIMode
} from "./randomMode.js";

export function generateLevel(level = 1) {

    if (!Number.isInteger(level) || level < 1) {
        throw new Error(
            "Level must be a positive integer"
        );
    }

    const mode = getRandomMode();

    return {
        level,

        mode,

        difficulty: {
            level,

            tier:
                level <= 5
                    ? "beginner"
                    : level <= 15
                        ? "easy"
                        : level <= 30
                            ? "medium"
                            : level <= 50
                                ? "hard"
                                : level <= 75
                                    ? "expert"
                                    : "master"
        },

        generatedAt:
            new Date().toISOString()
    };
}

export function validateLevel(level) {

    if (!level) {
        return false;
    }

    if (
        !Number.isInteger(level.level) ||
        level.level < 1
    ) {
        return false;
    }

    if (
        !isSupportedAIMode(level.mode)
    ) {
        return false;
    }

    return true;
}