import {
    WINNING_COMBINATIONS
} from "../../utils/gameRules.js";

import {
    getWinner,
    getOpponent
} from "./gameTree.js";

export function evaluateState(
    board,
    ai = "black",
    depth = 0
) {
    const opponent = getOpponent(ai);
    const winner = getWinner(board);

    if (winner === ai) {
        return 1000 + depth;
    }

    if (winner === opponent) {
        return -1000 - depth;
    }

    let score = 0;

    for (const line of WINNING_COMBINATIONS) {

        const aiCount = line.filter(
            index => board[index]?.owner === ai
        ).length;

        const opponentCount = line.filter(
            index => board[index]?.owner === opponent
        ).length;

        if (aiCount && opponentCount) {
            continue;
        }

        if (aiCount === 2) score += 30;
        if (aiCount === 1) score += 3;

        if (opponentCount === 2) score -= 30;
        if (opponentCount === 1) score -= 3;
    }

    if (board[4]?.owner === ai) score += 5;
    if (board[4]?.owner === opponent) score -= 5;

    return score;
}
