import { findWinningMove } from "./winningMove.js";
import { findBlockingMove } from "./blockingMove.js";
import { findFork } from "./forkDetection.js";
import { getAvailableCorners } from "./cornerStrategy.js";

export function chooseStrategicMove(
    board,
    strategy = "tactical",
    ai = "black",
    opponent = "red",
    allowedCells = null,
    random = Math.random
) {
    const empty = board
        .map((cell, index) => cell === null ? index : null)
        .filter(index => index !== null)
        .filter(index =>
            !allowedCells || allowedCells.includes(index)
        );

    if (!empty.length) return null;

    const pick = items =>
        items[Math.floor(random() * items.length)];

    if (strategy === "random") {
        return {
            cellIndex: pick(empty),
            reason: "random"
        };
    }

    const win = findWinningMove(board, ai, empty);

    if (win !== null) {
        return {
            cellIndex: win,
            reason: "winning_move"
        };
    }

    const block = findBlockingMove(board, opponent, empty);

    if (block !== null) {
        return {
            cellIndex: block,
            reason: "blocking_move"
        };
    }

    if (strategy !== "basic") {
        const fork = findFork(board, ai, empty);

        if (fork !== null) {
            return {
                cellIndex: fork,
                reason: "fork"
            };
        }
    }

    if (empty.includes(4)) {
        return {
            cellIndex: 4,
            reason: "center"
        };
    }

    const corners = getAvailableCorners(board)
        .filter(index => empty.includes(index));

    if (corners.length) {
        return {
            cellIndex: pick(corners),
            reason: "corner"
        };
    }

    return {
        cellIndex: pick(empty),
        reason: "random"
    };
}
