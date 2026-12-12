import { DIFFICULTY_CONFIG } from "./difficultyConfig.js";

export function validateLevel(level) {
    if (!Number.isSafeInteger(level) || level < 1) {
        throw new Error("Invalid AI level");
    }
}

export function calculateAccuracy(level) {
    validateLevel(level);

    return Math.min(
        DIFFICULTY_CONFIG.maximumAccuracy,
        DIFFICULTY_CONFIG.minimumAccuracy +
        (level - 1) * DIFFICULTY_CONFIG.accuracyGrowth
    );
}

export function calculateThinkingTime(level) {
    validateLevel(level);

    return Math.max(
        DIFFICULTY_CONFIG.minimumThinkingTime,
        DIFFICULTY_CONFIG.maximumThinkingTime -
        (level - 1) * 15
    );
}

export function calculateSearchDepth(level) {
    validateLevel(level);

    if (level < 31) return 0;
    if (level < 41) return 2;
    if (level < 51) return 4;
    if (level < 76) return 6;

    return 9;
}
