import { generateGrid } from "./gridService.js";
import { validateAnswer } from "./validationService.js";

import {
    checkWinner,
    checkDraw,
    getNextPlayer
} from "../utils/gameRules.js";

export class CricketGame {

    constructor() {

        this.mode = null;
        this.grid = null;

        this.board = Array(9).fill(null);

        this.currentPlayer = "red";

        this.players = {
            red: "Player 1",
            black: "Player 2"
        };

        this.usedPlayers = new Set();

        this.status = "waiting";

        this.winner = null;

        this.winningCells = [];

        this.history = [];

        this.processing = false;
    }

    // Start a new game

    async startGame(
        mode,
        player1 = "Player 1",
        player2 = "Player 2"
    ) {

        if (this.processing) {
            throw new Error("Game operation in progress");
        }

        this.processing = true;

        try {

            const grid = await generateGrid(mode);

            this.mode = mode;
            this.grid = grid;

            this.board = Array(9).fill(null);

            this.players = {
                red: player1,
                black: player2
            };

            this.currentPlayer = "red";

            this.usedPlayers.clear();

            this.status = "active";

            this.winner = null;

            this.winningCells = [];

            this.history = [];

            return this.getState();

        } finally {

            this.processing = false;
        }
    }

    // Submit a cricketer

    async submitMove(cellIndex, playerId) {

        if (this.processing) {
            return {
                success: false,
                message: "Please wait"
            };
        }

        if (this.status !== "active") {
            return {
                success: false,
                message: "Game is not active"
            };
        }

        if (
            !Number.isInteger(cellIndex) ||
            cellIndex < 0 ||
            cellIndex > 8
        ) {
            return {
                success: false,
                message: "Invalid cell"
            };
        }

        if (this.board[cellIndex] !== null) {
            return {
                success: false,
                message: "Square already occupied"
            };
        }

        if (this.usedPlayers.has(playerId)) {
            return {
                success: false,
                message: "Cricketer already used"
            };
        }

        this.processing = true;

        try {

            const rowIndex = Math.floor(cellIndex / 3);

            const columnIndex = cellIndex % 3;

            const country =
                this.grid.rows[rowIndex].criterion_value;

            const team =
                this.grid.columns[columnIndex].criterion_value;

            const owner = this.currentPlayer;

            const result = await validateAnswer(
                playerId,
                country,
                team,
                this.mode
            );

            // Incorrect answer: lose turn

            if (!result.correct) {

                this.history.push({
                    owner,
                    cellIndex,
                    playerId,
                    correct: false
                });

                this.currentPlayer =
                    getNextPlayer(owner);

                return {
                    success: true,
                    correct: false,
                    message: result.message,
                    state: this.getState()
                };
            }

            // Correct answer: claim square

            this.board[cellIndex] = {

                owner,

                playerId: result.player.id,

                name: result.player.name,

                image_url: result.player.image_url
            };

            this.usedPlayers.add(playerId);

            this.history.push({
                owner,
                cellIndex,
                playerId,
                correct: true
            });

            // Check winner

            const win = checkWinner(this.board);

            if (win) {

                this.status = "finished";

                this.winner = win.winner;

                this.winningCells = win.winningCells;

                return {
                    success: true,
                    correct: true,
                    message: "Game won!",
                    state: this.getState()
                };
            }

            // Check draw

            if (checkDraw(this.board)) {

                this.status = "draw";

                return {
                    success: true,
                    correct: true,
                    message: "Game drawn!",
                    state: this.getState()
                };
            }

            // Switch turns

            this.currentPlayer =
                getNextPlayer(owner);

            return {
                success: true,
                correct: true,
                message: "Square claimed!",
                state: this.getState()
            };

        } finally {

            this.processing = false;
        }
    }

    // Skip current turn

    skipTurn() {

        if (
            this.status !== "active" ||
            this.processing
        ) {
            return {
                success: false,
                message: "Cannot skip turn"
            };
        }

        this.history.push({
            owner: this.currentPlayer,
            skipped: true
        });

        this.currentPlayer =
            getNextPlayer(this.currentPlayer);

        return {
            success: true,
            state: this.getState()
        };
    }

    // Return current game state

    getState() {

        return structuredClone({

            mode: this.mode,

            grid: this.grid,

            board: this.board,

            currentPlayer: this.currentPlayer,

            players: this.players,

            usedPlayers: [...this.usedPlayers],

            status: this.status,

            winner: this.winner,

            winningCells: this.winningCells,

            history: this.history
        });
    }

    // Restart game with a new grid

    async restartGame() {

        return this.startGame(
            this.mode,
            this.players.red,
            this.players.black
        );
    }
}