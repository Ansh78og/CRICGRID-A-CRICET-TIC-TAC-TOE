// ============================================
// CRICGRID 2.0
// PHASE 33 — AI GRID SERVICE
// ============================================

import supabaseAdmin from "../../config/supabaseAdmin.js";

import {
    validateGeneratedGrid,
    validateGridMode,
    getGridSignature
} from "../../ai/levels/randomGrid.js";


/**
 * Generate a fresh grid using the existing
 * CRICGRID backend grid generator.
 */
export async function generateAIGrid(mode) {

    if (!mode) {
        throw new Error(
            "AI grid requires a game mode"
        );
    }

    const {
        data,
        error
    } = await supabaseAdmin.rpc(
        "generate_grid",
        {
            p_mode: mode
        }
    );

    if (error) {
        throw new Error(
            `AI grid generation failed: ${error.message}`
        );
    }

    if (!validateGeneratedGrid(data)) {
        throw new Error(
            "Backend returned an invalid grid"
        );
    }

    if (!validateGridMode(data, mode)) {
        throw new Error(
            `Generated grid does not match mode: ${mode}`
        );
    }

    return {
        ...data,

        mode,

        signature:
            getGridSignature(data)
    };
}


/**
 * Generate a grid that is different from
 * the previous grid.
 */
export async function generateUniqueAIGrid(
    mode,
    previousSignature = null,
    maxAttempts = 10
) {

    for (
        let attempt = 1;
        attempt <= maxAttempts;
        attempt++
    ) {

        const grid =
            await generateAIGrid(mode);

        if (
            !previousSignature ||
            grid.signature !== previousSignature
        ) {
            return grid;
        }
    }

    throw new Error(
        "Unable to generate a different grid"
    );
}