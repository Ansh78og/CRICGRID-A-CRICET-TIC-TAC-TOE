import supabaseAdmin from "../../config/supabaseAdmin.js";

import {
    buildCandidateRequest
} from "../../ai/engine/candidateSelector.js";

import {
    filterUnusedPlayers
} from "../../ai/engine/usedPlayerTracker.js";

import {
    selectRandomPlayer
} from "../../ai/engine/playerSelector.js";

export async function getAIPlayerCandidates(game, cellIndex) {
    const request = buildCandidateRequest(game, cellIndex);

    const { data, error } = await supabaseAdmin.rpc(
        request.rpc,
        request.params
    );

    if (error) {
        throw new Error(
            `AI candidate lookup failed: ${error.message}`
        );
    }

    return data || [];
}

export async function chooseAIPlayer(game, cellIndex) {
    const candidates = await getAIPlayerCandidates(
        game,
        cellIndex
    );

    const available = filterUnusedPlayers(
        candidates,
        game.usedPlayers
    );

    return selectRandomPlayer(available)?.player_id || null;
}
