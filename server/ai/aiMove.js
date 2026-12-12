export function createAIMove({
    cellIndex,
    playerId,
    reason = "random"
}) {

    if (
        !Number.isInteger(cellIndex) ||
        cellIndex < 0 ||
        cellIndex > 8
    ) {
        throw new Error(
            "Invalid AI cell index"
        );
    }

    if (!playerId) {
        throw new Error(
            "AI move requires a player ID"
        );
    }

    return {
        cellIndex,
        playerId,
        reason
    };
}