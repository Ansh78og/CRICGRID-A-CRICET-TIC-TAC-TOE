import {
    WINNING_COMBINATIONS
} from "../../utils/gameRules.js";

export function getLegalMoves(board) {
    return board
        .map((cell, index) =>
            cell === null ? index : null
        )
        .filter(index => index !== null);
}

export function simulateMove(board, index, owner) {
    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index > 8 ||
        board[index] !== null
    ) {
        throw new Error("Illegal simulated move");
    }

    const next = [...board];

    next[index] = { owner };

    return next;
}

export function getWinner(board) {
    for (const line of WINNING_COMBINATIONS) {
        const [a, b, c] = line;

        const owner = board[a]?.owner;

        if (
            owner &&
            board[b]?.owner === owner &&
            board[c]?.owner === owner
        ) {
            return owner;
        }
    }

    return null;
}

export function isTerminal(board) {
    return Boolean(getWinner(board)) ||
        getLegalMoves(board).length === 0;
}

export function getOpponent(owner) {
    return owner === "black" ? "red" : "black";
}
