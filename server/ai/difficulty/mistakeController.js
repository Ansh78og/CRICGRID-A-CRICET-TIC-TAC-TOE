import {
    shouldAnswerCorrectly
} from "./accuracyController.js";

export function shouldMakeMistake(
    level,
    random = Math.random
) {
    return !shouldAnswerCorrectly(level, random);
}
