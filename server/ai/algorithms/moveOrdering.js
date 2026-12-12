import {
    simulateMove,
    getWinner
} from "./gameTree.js";

import {
    evaluateState
} from "./stateEvaluation.js";

export function orderMoves(
    board,
    moves,
    owner = "black"
) {
    return [...moves]
        .map(index => {

            const next = simulateMove(
                board,
                index,
                owner
            );

            let score = evaluateState(
                next,
                owner
            );

            if (getWinner(next) === owner) {
                score += 10000;
            }

            if (index === 4) {
                score += 5;
            }

            if ([0, 2, 6, 8].includes(index)) {
                score += 2;
            }

            return { index, score };
        })
        .sort((a, b) => b.score - a.score)
        .map(move => move.index);
}
