import { detectThreats } from "./threatDetection.js";

export function findFork(board, owner, allowedCells = null) {
    for (let index = 0; index < 9; index++) {
        if (board[index] !== null) continue;

        if (allowedCells && !allowedCells.includes(index)) {
            continue;
        }

        const simulated = [...board];
        simulated[index] = { owner };

        if (detectThreats(simulated, owner).length >= 2) {
            return index;
        }
    }

    return null;
}
