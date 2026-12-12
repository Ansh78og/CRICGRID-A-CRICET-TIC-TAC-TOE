import supabase from "../config/supabase.js";

export const GAME_MODES = [
    "ipl",
    "bbl",
    "international_all_time",
    
    "international_mixed"
];

export function isValidMode(mode) {
    return GAME_MODES.includes(mode);
}

export async function generateGrid(mode = "ipl") {

    if (!isValidMode(mode)) {
        throw new Error("Invalid game mode");
    }

    const { data, error } = await supabase
        .rpc("generate_grid", {
            p_mode: mode
        });

    if (error) {
        throw new Error(error.message);
    }

    if (
        !data ||
        data.rows?.length !== 3 ||
        data.columns?.length !== 3
    ) {
        throw new Error("Invalid grid received");
    }

    return data;
}

export async function getGameModes() {
    const { data, error } = await supabase
        .from("game_modes")
        .select("*")
        .neq("id", "international_retired")
        .order("sort_order");

    if (error) {
        throw new Error(error.message);
    }

    return data;
}