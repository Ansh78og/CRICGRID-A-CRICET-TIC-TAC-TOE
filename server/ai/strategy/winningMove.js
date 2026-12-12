import {
    WINNING_COMBINATIONS
} from "../../utils/gameRules.js";

export function findWinningMove(board, owner, allowedCells = null) {
    const allowed = allowedCells
        ? new Set(allowedCells)
        : null;

    for (let index = 0; index < 9; index++) {
        if (board[index] !== null) continue;
        if (allowed && !allowed.has(index)) continue;

        const simulated = [...board];
        simulated[index] = { owner };

        const wins = WINNING_COMBINATIONS.some(
            combination => combination.every(
                cell => simulated[cell]?.owner === owner
            )
        );

        if (wins) return index;
    }

    return null;
}
