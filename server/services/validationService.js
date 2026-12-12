import supabase from "../config/supabase.js";

export async function validateAnswer(
    playerId,
    countryCode,
    teamCode,
    mode = "ipl"
) {

    const { data, error } = await supabase
        .rpc("validate_answer", {

            p_player_id: playerId,

            p_country: countryCode,

            p_team: teamCode,

            p_mode: mode

        });

    if (error) {
        throw new Error(error.message);
    }

    return data;
}