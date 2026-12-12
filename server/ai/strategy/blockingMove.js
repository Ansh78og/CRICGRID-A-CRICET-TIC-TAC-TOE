import { findWinningMove } from "./winningMove.js";

export function findBlockingMove(
    board,
    opponent = "red",
    allowedCells = null
) {
    return findWinningMove(board, opponent, allowedCells);
}
