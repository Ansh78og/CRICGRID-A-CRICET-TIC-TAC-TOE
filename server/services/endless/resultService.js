import {
    calculateLevelBonus
} from "./scoreService.js";

import {
    updateStreak
} from "./streakService.js";

import {
    finishCampaign
} from "../../ai/levels/gameOverLogic.js";

export function processMatchResult(progress, result) {

    if (progress.status !== "active") {
        throw new Error("Campaign is not active");
    }

    if (!["win", "loss", "draw"].includes(result)) {
        throw new Error("Invalid match result");
    }

    let next = {
        ...progress,
        matchesPlayed: progress.matchesPlayed + 1
    };

    if (result === "win") {

        next.matchesWon++;

        next.score += calculateLevelBonus(
            next.currentLevel
        );

        next.currentLevel++;

        next.highestLevel = Math.max(
            next.highestLevel,
            next.currentLevel
        );

        next = updateStreak(next, true);

    } else if (result === "loss") {

        next.matchesLost++;

        next = updateStreak(next, false);

        next = finishCampaign(next);

    } else {

        next.draws++;
        next = updateStreak(next, false);
    }

    return next;
}
