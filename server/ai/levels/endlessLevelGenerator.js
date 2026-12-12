import {
    generateLevel,
    validateLevel
} from "./levelGenerator.js";

import {
    createLevelState
} from "./levelState.js";

import {
    generateUniqueAIGrid
} from "../../services/ai/aiGridService.js";

import {
    calculateDifficulty
} from "../difficulty/difficultyEngine.js";

export async function createNextLevel(
    level = 1,
    previousSignature = null
) {

    const config = generateLevel(level);

    if (!validateLevel(config)) {
        throw new Error("Generated level is invalid");
    }

    const grid = await generateUniqueAIGrid(
        config.mode,
        previousSignature
    );

    return {
        ...createLevelState(level),
        mode: config.mode,
        difficulty: calculateDifficulty(level),
        grid,
        generatedAt: config.generatedAt
    };
}

export async function createCampaignStart() {
    return createNextLevel(1);
}

export async function createFollowingLevel(previousState) {

    if (
        !previousState ||
        !Number.isSafeInteger(previousState.level)
    ) {
        throw new Error("Invalid previous level");
    }

    return createNextLevel(
        previousState.level + 1,
        previousState.grid?.signature || null
    );
}
