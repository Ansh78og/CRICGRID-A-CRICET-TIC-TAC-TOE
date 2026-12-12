// ============================================
// CRICGRID 2.0
// PHASE 32 — LEVEL PROGRESSION
// ============================================

export function getNextLevel(level) {

    if (
        !Number.isInteger(level) ||
        level < 1
    ) {
        throw new Error(
            "Invalid current level"
        );
    }

    return level + 1;
}


export function shouldAdvanceLevel(result) {

    return (
        result &&
        result.winner === "red"
    );
}


export function shouldEndCampaign(result) {

    return (
        result &&
        result.winner === "black"
    );
}


export function getLevelStatus(
    currentLevel,
    result
) {

    if (
        shouldAdvanceLevel(result)
    ) {

        return {
            status: "advance",
            currentLevel,
            nextLevel:
                getNextLevel(
                    currentLevel
                )
        };
    }

    if (
        shouldEndCampaign(result)
    ) {

        return {
            status: "game_over",
            currentLevel,
            nextLevel: null
        };
    }

    return {
        status: "replay",
        currentLevel,
        nextLevel: currentLevel
    };
}