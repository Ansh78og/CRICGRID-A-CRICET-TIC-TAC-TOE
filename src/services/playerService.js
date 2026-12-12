import supabase from "../config/supabase.js";

export async function searchPlayers(query) {

    if (typeof query !== "string") {
        return [];
    }

    const search = query.trim();

    if (search.length < 2) {
        return [];
    }

    const { data, error } = await supabase
        .rpc("search_players", {
            search_query: search
        });

    if (error) {
        throw new Error(error.message);
    }

    return data;
}

export async function getPlayerById(playerId) {

    const { data, error } = await supabase
        .from("players")
        .select(`
            id,
            name,
            slug,
            aliases,
            image_url,
            role,
            international_status
        `)
        .eq("id", playerId)
        .single();

    if (error) {
        throw new Error(error.message);
    }

    return data;
}