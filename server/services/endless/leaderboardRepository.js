import supabaseAdmin from "../../config/supabaseAdmin.js";

export async function publishLeaderboard(campaignId, userId) {

    const { error } = await supabaseAdmin.rpc(
        "publish_ai_leaderboard",
        {
            p_campaign_id: campaignId,
            p_user_id: userId
        }
    );

    if (error) throw error;
}

export async function getLeaderboard() {

    const { data, error } = await supabaseAdmin
        .from("ai_leaderboard")
        .select(`
            player_name,
            highest_level,
            score,
            accuracy,
            matches_won,
            achieved_at
        `)
        .order("highest_level", { ascending: false })
        .order("score", { ascending: false })
        .order("accuracy", { ascending: false })
        .order("achieved_at", { ascending: true })
        .order("user_id", { ascending: true })
        .limit(100);

    if (error) throw error;

    return (data || []).map((entry, index) => ({
        rank: index + 1,
        playerName: entry.player_name,
        highestLevel: Number(entry.highest_level),
        score: Number(entry.score),
        accuracy: Number(entry.accuracy),
        matchesWon: Number(entry.matches_won)
    }));
}