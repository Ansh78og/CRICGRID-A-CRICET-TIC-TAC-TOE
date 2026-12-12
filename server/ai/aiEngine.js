import {
    chooseStrategicMove
} from "./strategy/strategyEngine.js";

import {
    findBestMinimaxMove
} from "./algorithms/minimax.js";

import {
    findBestAlphaBetaMove
} from "./algorithms/alphaBeta.js";

import {
    isTerminal
} from "./algorithms/gameTree.js";

export function chooseAICell(
    board,
    aiOwner = "black",
    opponentOwner = "red",
    strategy = "tactical",
    allowedCells = null,
    searchDepth = 4
) {
    if (isTerminal(board)) return null;

    if (strategy === "minimax") {

        return findBestMinimaxMove(
            board,
            searchDepth,
            aiOwner,
            allowedCells
        );
    }

    if (strategy === "alpha_beta") {

        return findBestAlphaBetaMove(
            board,
            searchDepth,
            aiOwner,
            allowedCells
        );
    }

    return chooseStrategicMove(
        board,
        strategy,
        aiOwner,
        opponentOwner,
        allowedCells
    );
}
