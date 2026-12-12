import {
    validateLevel,
    calculateAccuracy,
    calculateThinkingTime,
    calculateSearchDepth
} from "./difficultyCurve.js";

export function calculateDifficulty(level = 1) {
    validateLevel(level);

    let tier;
    let strategy;
    let timer;

    if (level <= 5) {
        tier = "beginner";
        strategy = "random";
        timer = 0;
    } else if (level <= 10) {
        tier = "rookie";
        strategy = "random";
        timer = 60;
    } else if (level <= 15) {
        tier = "easy";
        strategy = "basic";
        timer = 45;
    } else if (level <= 30) {
        tier = "medium";
        strategy = "tactical";
        timer = 30;
    } else if (level <= 50) {
        tier = "hard";
        strategy = "minimax";
        timer = 25;
    } else if (level <= 75) {
        tier = "expert";
        strategy = "minimax";
        timer = 20;
    } else {
        tier = "master";
        strategy = "alpha_beta";
        timer = 15;
    }

    const accuracy = calculateAccuracy(level);

    return {
        level,
        tier,
        strategy,
        accuracy,
        mistakeProbability: 1 - accuracy,
        thinkingDelayMs: calculateThinkingTime(level),
        searchDepth: calculateSearchDepth(level),
        turnSeconds: 30,
        bossLevel: level % 10 === 0
    };
}

