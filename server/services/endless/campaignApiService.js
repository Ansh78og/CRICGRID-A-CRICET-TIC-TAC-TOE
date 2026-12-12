import { publishLeaderboard } from "./leaderboardRepository.js";
import { EndlessCampaign } from "./campaignController.js";

import {
    findActiveCampaign,
    findCampaign,
    createCampaign,
    saveCampaign
} from "./campaignRepository.js";

import {
    restoreCampaign
} from "./campaignRecovery.js";

import {
    getPersonalBest
} from "./personalBestRepository.js";

function response(row) {
    return {
        campaignId: row.id,
        version: Number(row.version),
        state: row.state
    };
}

function conflict(message) {
    return Object.assign(
        new Error(message),
        { statusCode: 409 }
    );
}

export async function executeCampaignAction(userId, request) {

    if (request.action === "personal_best") {
        return getPersonalBest(userId);
    }

    if (request.action === "resume") {

        const row = await findActiveCampaign(userId);

        return row ? response(row) : null;
    }

    if (request.action === "start") {

        const existing = await findActiveCampaign(userId);

        if (existing) {
            return response(existing);
        }

        const best = await getPersonalBest(userId);

        const campaign = new EndlessCampaign(
            request.playerName,
            best
        );

        await campaign.start();

        return response(
            await createCampaign(userId, campaign)
        );
    }

    const row = await findCampaign(
        userId,
        request.campaignId
    );

    if (request.action === "state") {
        if (row.status === "active" && row.state?.lastResult === "win" && row.state?.resultProcessed) {
            try {
                await publishLeaderboard(row.id, userId);
            } catch {
                // LEADERBOARD_RETRY
            }
        }

        return response(row);
    }

    if (row.status !== "active") {
        throw conflict("Campaign is not active");
    }

    if (Number(row.version) !== request.version) {
        throw conflict("Campaign changed. Refresh and retry.");
    }

    const campaign = restoreCampaign(row.state);

    let result;
    let aiFeedback = null;

    switch (request.action) {

        case "move":

            result = await campaign.submitHumanMove(
                request.cellIndex,
                request.playerId
            );

            if (!result.result.success) {
                throw conflict(result.result.message);
            }

            break;

        case "skip":

            result = campaign.skipHumanTurn();

            if (!result.success) {
                throw conflict(result.message);
            }

            break;

        case "expire":

            result = campaign.expireHumanTurn();

            if (!result.success) {
                throw conflict(result.message);
            }

            break;

        case "next":

            await campaign.nextLevel();

            break;

        case "abandon":

            campaign.progress.status = "abandoned";
            campaign.progress.finishedAt =
                new Date().toISOString();

            break;
    }

    if (
        campaign.progress.status === "active" &&
        !campaign.resultProcessed &&
        campaign.match?.game.status === "active" &&
        campaign.match.game.currentPlayer === "black"
    ) {

        const ai = await campaign.playAI({
            delay: false
        });

        aiFeedback = {
            correct: ai.result.correct ?? null,
            skipped: Boolean(ai.result.ai?.skipped),
            reason: ai.result.ai?.reason || null,
            cellIndex: ai.result.ai?.cellIndex ?? null,
            playerId: ai.result.ai?.playerId ?? null
        };

        if (!ai.result.success) {
            throw new Error("AI turn failed");
        }
    }

    // Allow time for the client to display the AI turn.
    if (
        aiFeedback &&
        campaign.match?.turnDeadline !== null &&
        campaign.match?.turnDeadline !== undefined &&
        campaign.match.game.currentPlayer === "red"
    ) {
        campaign.match.turnDeadline += 4000;
    }

    const saved = await saveCampaign(row, campaign);

    if (
        campaign.progress.status === "active" &&
        campaign.lastResult === "win" &&
        campaign.resultProcessed
    ) {
        try {
            await publishLeaderboard(row.id, userId);
        } catch (error) {
            console.error("Leaderboard publication failed");
        }
    }

    return {
        ...saved,
        aiFeedback
    };
}

