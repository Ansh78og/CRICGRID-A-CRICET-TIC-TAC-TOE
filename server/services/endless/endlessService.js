// ============================================
// CRICGRID 2.0
// PHASE 33 — ENDLESS SERVICE
// ============================================

import {
    startEndlessCampaign,
    nextEndlessLevel
} from "./levelService.js";

import {
    getLevelStatus
} from "../../ai/levels/levelProgression.js";


export async function startCampaign() {

    return await startEndlessCampaign();
}


export async function processLevelResult(
    levelState,
    result
) {

    const status =
        getLevelStatus(
            levelState.level,
            result
        );

    if (
        status.status === "advance"
    ) {

        return {
            ...status,

            nextLevel:
                await nextEndlessLevel(
                    levelState
                )
        };
    }

    return status;
}