import { CricketGame } from "../gameService.js";

import {
    makeAIMove
} from "./aiService.js";

import {
    calculateDifficulty
} from "../../ai/difficulty/difficultyEngine.js";

export class AIGame {

    constructor(level = 1) {
        this.game = new CricketGame();
        this.level = level;
        this.aiEnabled = true;
        this.difficulty = calculateDifficulty(level);
        this.turnDeadline = null;
        this.busy = false;
    }

    async startGame(mode, playerName = "Player") {

        if (this.busy) {
            throw new Error("Game operation in progress");
        }

        this.busy = true;

        try {

            await this.game.startGame(
                mode,
                playerName,
                "CRICGRID AI"
            );

            this.resetTimer();

            return this.getState();

        } finally {
            this.busy = false;
        }
    }

    startWithGrid(grid, playerName = "Player") {

        if (this.busy) {
            throw new Error("Game operation in progress");
        }

        if (
            !grid ||
            grid.rows?.length !== 3 ||
            grid.columns?.length !== 3
        ) {
            throw new Error("Invalid campaign grid");
        }

        this.game = new CricketGame();

        this.game.mode = grid.mode;
        this.game.grid = structuredClone(grid);
        this.game.players.red = playerName;
        this.game.players.black = "CRICGRID AI";
        this.game.status = "active";

        this.resetTimer();

        return this.getState();
    }

    resetTimer() {

        const seconds = this.difficulty.turnSeconds;

        this.turnDeadline =
            this.game.status === "active" &&
            this.game.currentPlayer === "red" &&
            seconds > 0
                ? Date.now() + seconds * 1000
                : null;
    }

    getRemainingSeconds() {

        if (this.turnDeadline === null) {
            return null;
        }

        return Math.max(
            0,
            Math.ceil(
                (this.turnDeadline - Date.now()) / 1000
            )
        );
    }

    async submitPlayerMove(cellIndex, playerId) {

        if (this.busy) {
            return {
                success: false,
                message: "Game operation in progress"
            };
        }

        if (this.game.currentPlayer !== "red") {
            return {
                success: false,
                message: "It is not the human turn"
            };
        }

        if (
            this.turnDeadline !== null &&
            Date.now() >= this.turnDeadline
        ) {
            return this.expireHumanTurn();
        }

        this.busy = true;

        try {

            const result = await this.game.submitMove(
                cellIndex,
                playerId
            );

            if (result.success) {
                this.resetTimer();
            }

            return result;

        } finally {
            this.busy = false;
        }
    }

    expireHumanTurn() {

        if (
            this.busy ||
            this.game.status !== "active" ||
            this.game.currentPlayer !== "red" ||
            this.turnDeadline === null ||
            Date.now() < this.turnDeadline
        ) {
            return {
                success: false,
                message: "Turn has not expired"
            };
        }

        const result = this.game.skipTurn();

        this.resetTimer();

        return {
            ...result,
            expired: true
        };
    }

    skipHumanTurn() {

        if (
            this.busy ||
            this.game.currentPlayer !== "red"
        ) {
            return {
                success: false,
                message: "Cannot skip turn"
            };
        }

        const result = this.game.skipTurn();

        this.resetTimer();

        return result;
    }

    async playAI(options = {}) {

        if (this.busy) {
            return {
                success: false,
                message: "Game operation in progress"
            };
        }

        this.busy = true;

        try {

            const result = await makeAIMove(
                this.game,
                this.level,
                options
            );

            this.resetTimer();

            return result;

        } finally {
            this.busy = false;
        }
    }

    getState() {
        return {
            ...this.game.getState(),
            level: this.level,
            difficulty: this.difficulty,
            turnDeadline: this.turnDeadline,
            remainingSeconds: this.getRemainingSeconds()
        };
    }

    async restart() {
        return this.startGame(
            this.game.mode,
            this.game.players.red
        );
    }
}
