import {
    calculateDifficulty
} from "./difficultyEngine.js";

export function getThinkingTime(level) {
    return calculateDifficulty(level).thinkingDelayMs;
}

export function waitForAI(level) {
    return new Promise(resolve =>
        setTimeout(
            resolve,
            getThinkingTime(level)
        )
    );
}
