import { EndlessCampaign } from "./campaignController.js";
import { AIGame } from "../ai/aiGameService.js";

export function restoreCampaign(state) {

    if (!state || !state.progress) {
        throw new Error("Invalid saved campaign");
    }

    const campaign = new EndlessCampaign(
        state.playerName,
        state.personalBest
    );

    campaign.progress = structuredClone(state.progress);
    campaign.levelState = structuredClone(state.level);
    campaign.lastResult = state.lastResult;
    campaign.resultProcessed = state.resultProcessed;

    if (state.match) {

        const saved = state.match;

        const match = new AIGame(saved.level);

        match.game.mode = saved.mode;
        match.game.grid = structuredClone(saved.grid);
        match.game.board = structuredClone(saved.board);
        match.game.players = structuredClone(saved.players);
        match.game.currentPlayer = saved.currentPlayer;
        match.game.usedPlayers = new Set(saved.usedPlayers);
        match.game.status = saved.status;
        match.game.winner = saved.winner;
        match.game.winningCells = saved.winningCells;
        match.game.history = saved.history;

        match.turnDeadline = saved.turnDeadline;

        campaign.match = match;
    }

    return campaign;
}
