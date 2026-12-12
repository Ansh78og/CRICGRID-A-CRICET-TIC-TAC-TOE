// ============================================
// CRICGRID 2.0
// PHASE 33 — LEVEL SERVICE
// ============================================

import {
    createCampaignStart,
    createFollowingLevel
} from "../../ai/levels/endlessLevelGenerator.js";


export async function startEndlessCampaign() {

    return await createCampaignStart();
}


export async function nextEndlessLevel(
    previousState
) {

    return await createFollowingLevel(
        previousState
    );
}