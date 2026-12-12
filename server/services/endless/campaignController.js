import { AIGame } from "../ai/aiGameService.js";

import {
    createNextLevel
} from "../../ai/levels/endlessLevelGenerator.js";

import {
    createProgress,
    recordAnswer,
    recordSkip
} from "./progressService.js";

import {
    createPersonalBest,
    updatePersonalBest
} from "./personalBestService.js";

import {
    processMatchResult
} from "./resultService.js";

import {
    calculateMatchResult
} from "../../ai/levels/resultCalculator.js";

import {
    getGameOverSummary
} from "./gameOverService.js";

export class EndlessCampaign {

    constructor(playerName = "Player", personalBest = null) {

        this.playerName = playerName;

        this.progress = createProgress();

        this.personalBest =
            personalBest || createPersonalBest();

        this.levelState = null;
        this.match = null;
        this.lastResult = null;
        this.resultProcessed = false;
        this.busy = false;
    }

    async startLevel() {

        if (this.progress.status === "game_over") {
            throw new Error("Campaign is over");
        }

        if (this.busy) {
            throw new Error("Campaign operation in progress");
        }

        if (
            this.match &&
            !this.resultProcessed
        ) {
            throw new Error("Current match is not complete");
        }

        this.busy = true;

        try {

            const previousSignature =
                this.levelState?.grid?.signature || null;

            const levelState = await createNextLevel(
                this.progress.currentLevel,
                previousSignature
            );

            const match = new AIGame(
                this.progress.currentLevel
            );

            match.startWithGrid(
                levelState.grid,
                this.playerName
            );

            this.levelState = levelState;
            this.match = match;
            this.lastResult = null;
            this.resultProcessed = false;

            return this.getState();

        } finally {
            this.busy = false;
        }
    }

    async start() {

        if (this.match) {
            throw new Error("Campaign already started");
        }

        return this.startLevel();
    }

    async submitHumanMove(cellIndex, playerId) {

        if (!this.match || this.resultProcessed) {
            throw new Error("No active match");
        }

        if (this.busy) {
            throw new Error("Campaign operation in progress");
        }

        this.busy = true;

        try {

            const result = await this.match.submitPlayerMove(
                cellIndex,
                playerId
            );

            if (result.success) {

                if (typeof result.correct === "boolean") {

                    this.progress = recordAnswer(
                        this.progress,
                        result.correct
                    );

                } else if (result.expired) {

                    this.progress = recordSkip(
                        this.progress
                    );
                }
            }

            this.processResult();

            return {
                result,
                campaign: this.getState()
            };

        } finally {
            this.busy = false;
        }
    }

    skipHumanTurn() {

        if (!this.match || this.resultProcessed || this.busy) {
            throw new Error("No available human turn");
        }

        const result = this.match.skipHumanTurn();

        if (result.success) {
            this.progress = recordSkip(this.progress);
        }

        return result;
    }

    expireHumanTurn() {

        if (!this.match || this.resultProcessed || this.busy) {
            throw new Error("No available human turn");
        }

        const result = this.match.expireHumanTurn();

        if (result.success) {
            this.progress = recordSkip(this.progress);
        }

        return result;
    }

    async playAI(options = {}) {

        if (!this.match || this.resultProcessed) {
            throw new Error("No active match");
        }

        if (this.busy) {
            throw new Error("Campaign operation in progress");
        }

        this.busy = true;

        try {

            const result = await this.match.playAI(options);

            this.processResult();

            return {
                result,
                campaign: this.getState()
            };

        } finally {
            this.busy = false;
        }
    }

    processResult() {

        if (!this.match || this.resultProcessed) {
            return null;
        }

        const result = calculateMatchResult(
            this.match.getState()
        );

        if (result === "active") {
            return null;
        }

        this.progress = processMatchResult(
            this.progress,
            result
        );

        this.personalBest = updatePersonalBest(
            this.personalBest,
            this.progress
        );

        this.lastResult = result;
        this.resultProcessed = true;

        return result;
    }

    async nextLevel() {

        if (
            !this.resultProcessed ||
            !["win", "draw"].includes(this.lastResult)
        ) {
            throw new Error("Cannot advance campaign");
        }

        return this.startLevel();
    }

    getState() {
        return structuredClone({
            playerName: this.playerName,
            progress: this.progress,
            personalBest: this.personalBest,
            level: this.levelState,
            match: this.match?.getState() || null,
            lastResult: this.lastResult,
            resultProcessed: this.resultProcessed
        });
    }

    getSummary() {
        return getGameOverSummary(
            this.progress,
            this.personalBest
        );
    }
}
