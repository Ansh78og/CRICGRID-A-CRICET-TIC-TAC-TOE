import {
    chooseAICell
} from "../../ai/aiEngine.js";

import {
    chooseAIPlayer
} from "./aiMoveService.js";

import {
    AI_CONFIG
} from "../../ai/aiConfig.js";

import {
    getSearchConfiguration
} from "../../ai/difficulty/searchController.js";

import {
    waitForAI
} from "../../ai/difficulty/thinkingTime.js";

const processingGames = new WeakSet();

export async function makeAIMove(
    game,
    level = null,
    options = {}
) {
    if (game.status !== "active") {
        return {
            success: false,
            message: "Game is not active"
        };
    }

    if (game.currentPlayer !== "black") {
        return {
            success: false,
            message: "It is not the AI turn"
        };
    }

    if (!AI_CONFIG.supportedModes.includes(game.mode)) {
        throw new Error(
            `Unsupported AI mode: ${game.mode}`
        );
    }

    if (processingGames.has(game)) {
        return {
            success: false,
            message: "AI is already thinking"
        };
    }

    processingGames.add(game);

    try {

        const difficulty = level === null
            ? {
                strategy: "tactical",
                accuracy: 1,
                searchDepth: 0
            }
            : getSearchConfiguration(level);

        const originalBoard = game.board;
        const originalGrid = game.grid;
        const originalHistoryLength = game.history.length;

        const stateUnchanged = () =>
            game.status === "active" &&
            game.currentPlayer === "black" &&
            game.board === originalBoard &&
            game.grid === originalGrid &&
            game.history.length === originalHistoryLength;

        if (level !== null && options.delay !== false) {
            await waitForAI(level);
        }

        if (!stateUnchanged()) {
            return {
                success: false,
                message: "Game state changed"
            };
        }

        const random = options.random || Math.random;

        if (random() >= difficulty.accuracy) {

            return {
                ...game.skipTurn(),

                ai: {
                    reason: "mistake",
                    skipped: true
                }
            };
        }

        let availableCells = game.board
            .map((cell, index) =>
                cell === null ? index : null
            )
            .filter(index => index !== null);

        while (availableCells.length > 0) {

            const decision = chooseAICell(
                game.board,
                "black",
                "red",
                difficulty.strategy,
                availableCells,
                difficulty.searchDepth
            );

            if (!decision) break;

            const playerId = await chooseAIPlayer(
                game,
                decision.cellIndex
            );

            if (!stateUnchanged()) {
                return {
                    success: false,
                    message: "Game state changed"
                };
            }

            if (!playerId) {

                availableCells = availableCells.filter(
                    index => index !== decision.cellIndex
                );

                continue;
            }

            if (
                game.board[decision.cellIndex] !== null ||
                game.usedPlayers.has(playerId)
            ) {
                return {
                    success: false,
                    message: "Game state changed"
                };
            }

            const result = await game.submitMove(
                decision.cellIndex,
                playerId
            );

            return {
                ...result,

                ai: {
                    cellIndex: decision.cellIndex,
                    playerId,
                    reason: decision.reason,
                    strategy: difficulty.strategy,
                    searchDepth: difficulty.searchDepth,
                    nodes: decision.nodes || 0,
                    pruned: decision.pruned || 0
                }
            };
        }

        return {
            ...game.skipTurn(),

            ai: {
                reason: "no_available_answer",
                skipped: true
            }
        };

    } finally {
        processingGames.delete(game);
    }
}
