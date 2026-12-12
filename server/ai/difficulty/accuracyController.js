import {
    calculateDifficulty
} from "./difficultyEngine.js";

export function getAIAccuracy(level) {
    return calculateDifficulty(level).accuracy;
}

export function shouldAnswerCorrectly(
    level,
    random = Math.random
) {
    return random() < getAIAccuracy(level);
}
