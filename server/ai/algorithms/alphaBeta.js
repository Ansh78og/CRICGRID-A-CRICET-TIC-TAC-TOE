import {
    getLegalMoves,
    simulateMove,
    isTerminal,
    getOpponent
} from "./gameTree.js";

import {
    evaluateState
} from "./stateEvaluation.js";

import {
    orderMoves
} from "./moveOrdering.js";

export function alphaBeta(
    board,
    depth,
    alpha,
    beta,
    maximizing,
    ai = "black",
    stats = { nodes: 0, pruned: 0 }
) {
    stats.nodes++;

    if (isTerminal(board)) {
        return evaluateState(board, ai, depth);
    }

    if (depth <= 0) {
        return evaluateState(board, ai);
    }

    const owner = maximizing
        ? ai
        : getOpponent(ai);

    const moves = orderMoves(
        board,
        getLegalMoves(board),
        owner
    );

    let best = maximizing
        ? -Infinity
        : Infinity;

    for (let i = 0; i < moves.length; i++) {

        const next = simulateMove(
            board,
            moves[i],
            owner
        );

        const score = alphaBeta(
            next,
            depth - 1,
            alpha,
            beta,
            !maximizing,
            ai,
            stats
        );

        if (maximizing) {
            best = Math.max(best, score);
            alpha = Math.max(alpha, best);
        } else {
            best = Math.min(best, score);
            beta = Math.min(beta, best);
        }

        if (beta <= alpha) {
            stats.pruned += moves.length - i - 1;
            break;
        }
    }

    return best;
}

export function findBestAlphaBetaMove(
    board,
    depth = 9,
    ai = "black",
    allowedCells = null
) {
    if (isTerminal(board)) return null;

    const legal = getLegalMoves(board)
        .filter(index =>
            !allowedCells ||
            allowedCells.includes(index)
        );

    const moves = orderMoves(
        board,
        legal,
        ai
    );

    const stats = {
        nodes: 0,
        pruned: 0
    };

    let bestMove = null;
    let bestScore = -Infinity;
    let alpha = -Infinity;

    for (const move of moves) {

        const next = simulateMove(
            board,
            move,
            ai
        );

        const score = alphaBeta(
            next,
            Math.max(0, depth - 1),
            alpha,
            Infinity,
            false,
            ai,
            stats
        );

        if (score > bestScore) {
            bestScore = score;
            bestMove = move;
        }

        alpha = Math.max(alpha, bestScore);
    }

    if (bestMove === null) return null;

    return {
        cellIndex: bestMove,
        score: bestScore,
        reason: "alpha_beta",
        nodes: stats.nodes,
        pruned: stats.pruned
    };
}
