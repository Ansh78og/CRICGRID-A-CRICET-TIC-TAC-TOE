import supabaseAdmin from "../../config/supabaseAdmin.js";

import {
    serializeCampaign
} from "./campaignSerializer.js";

export async function findActiveCampaign(userId) {

    const { data, error } = await supabaseAdmin
        .from("ai_campaigns")
        .select("*")
        .eq("user_id", userId)
        .eq("status", "active")
        .maybeSingle();

    if (error) throw error;

    return data;
}

export async function findCampaign(userId, campaignId) {

    const { data, error } = await supabaseAdmin
        .from("ai_campaigns")
        .select("*")
        .eq("user_id", userId)
        .eq("id", campaignId)
        .maybeSingle();

    if (error) throw error;

    if (!data) {
        throw Object.assign(
            new Error("Campaign not found"),
            { statusCode: 404 }
        );
    }

    return data;
}

export async function createCampaign(userId, campaign) {

    const state = serializeCampaign(campaign);

    const { data, error } = await supabaseAdmin
        .from("ai_campaigns")
        .insert({
            user_id: userId,
            current_level: state.progress.currentLevel,
            highest_level: state.progress.highestLevel,
            score: state.progress.score,
            status: "active",
            state
        })
        .select()
        .single();

    if (error) {

        if (error.code === "23505") {
            throw Object.assign(
                new Error("An active campaign already exists"),
                { statusCode: 409 }
            );
        }

        throw error;
    }

    return data;
}

export async function saveCampaign(row, campaign) {

    const state = serializeCampaign(campaign);
    const progress = state.progress;

    const { data, error } = await supabaseAdmin.rpc(
        "save_ai_campaign",
        {
            p_campaign_id: row.id,
            p_user_id: row.user_id,
            p_expected_version: row.version,
            p_state: state,
            p_current_level: progress.currentLevel,
            p_highest_level: progress.highestLevel,
            p_score: progress.score,
            p_status: progress.status,
            p_best_streak: progress.bestStreak
        }
    );

    if (error) {

        if (error.message.includes("CAMPAIGN_VERSION_CONFLICT")) {
            throw Object.assign(
                new Error("Campaign changed. Refresh and retry."),
                { statusCode: 409 }
            );
        }

        throw error;
    }

    return {
        campaignId: row.id,
        version: Number(data),
        state
    };
}
