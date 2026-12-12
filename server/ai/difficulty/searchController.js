import {
    calculateDifficulty
} from "./difficultyEngine.js";

import {
    getSearchDepth
} from "../algorithms/searchDepth.js";

export function getSearchConfiguration(level) {

    const difficulty = calculateDifficulty(level);

    return {
        ...difficulty,
        searchDepth: getSearchDepth(level)
    };
}
