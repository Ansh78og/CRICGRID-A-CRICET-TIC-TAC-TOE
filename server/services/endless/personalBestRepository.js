import supabaseAdmin from "../../config/supabaseAdmin.js";

export async function getPersonalBest(userId) {

    const { data, error } = await supabaseAdmin
        .from("ai_personal_bests")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

    if (error) throw error;

    return {
        highestLevel: Number(data?.highest_level || 0),
        highestScore: Number(data?.highest_score || 0),
        bestStreak: Number(data?.best_streak || 0)
    };
}
