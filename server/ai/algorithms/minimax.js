import {
    getLegalMoves,
    simulateMove,
    isTerminal,
    getOpponent
} from "./gameTree.js";

import {
    evaluateState
} from "./stateEvaluation.js";

export function minimax(
    board,
    depth,
    maximizing,
    ai = "black",
    stats = { nodes: 0 }
) {
    stats.nodes++;

    if (isTerminal(board)) {
        return evaluateState(board, ai, depth);
    }

    if (depth <= 0) {
        return evaluateState(board, ai);
    }

    const moves = getLegalMoves(board);

    const owner = maximizing
        ? ai
        : getOpponent(ai);

    let best = maximizing
        ? -Infinity
        : Infinity;

    for (const move of moves) {

        const next = simulateMove(
            board,
            move,
            owner
        );

        const score = minimax(
            next,
            depth - 1,
            !maximizing,
            ai,
            stats
        );

        best = maximizing
            ? Math.max(best, score)
            : Math.min(best, score);
    }

    return best;
}

export function findBestMinimaxMove(
    board,
    depth = 4,
    ai = "black",
    allowedCells = null
) {
    if (isTerminal(board)) return null;

    const moves = getLegalMoves(board)
        .filter(index =>
            !allowedCells ||
            allowedCells.includes(index)
        );

    let bestMove = null;
    let bestScore = -Infinity;

    const stats = { nodes: 0 };

    for (const move of moves) {

        const next = simulateMove(
            board,
            move,
            ai
        );

        const score = minimax(
            next,
            Math.max(0, depth - 1),
            false,
            ai,
            stats
        );

        if (score > bestScore) {
            bestScore = score;
            bestMove = move;
        }
    }

    if (bestMove === null) return null;

    return {
        cellIndex: bestMove,
        score: bestScore,
        reason: "minimax",
        nodes: stats.nodes
    };
}
