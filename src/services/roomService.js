import supabase from "../config/supabase.js";

import {
    ensureAuthentication
} from "./matchService.js";


// Common RPC helper

async function rpc(name, params = {}) {

    await ensureAuthentication();

    const { data, error } =
        await supabase.rpc(name, params);

    if (error) {
        throw new Error(error.message);
    }

    return data;
}


// Request rematch

export async function requestRematch(roomId) {

    return rpc("request_rematch", {
        p_room_id: roomId
    });
}


// Cancel rematch request

export async function cancelRematch(roomId) {

    return rpc("cancel_rematch", {
        p_room_id: roomId
    });
}


// Resign active match

export async function resignMatch(roomId) {

    return rpc("resign_match", {
        p_room_id: roomId
    });
}


// Leave room

export async function leaveRoom(roomId) {

    return rpc("leave_room", {
        p_room_id: roomId
    });
}


// Cancel waiting room

export async function cancelRoom(roomId) {

    return rpc("cancel_room", {
        p_room_id: roomId
    });
}


// Recover rooms belonging to current player

export async function getMyRooms() {

    return rpc("get_my_rooms");
}


// Recover complete room state

export async function reconnectToRoom(roomId) {

    await ensureAuthentication();

    const { data: room, error: roomError } =
        await supabase
            .from("rooms")
            .select("*")
            .eq("id", roomId)
            .single();

    if (roomError) {
        throw new Error(roomError.message);
    }

    const { data: players, error: playerError } =
        await supabase
            .from("room_players")
            .select("username, color, user_id")
            .eq("room_id", roomId);

    if (playerError) {
        throw new Error(playerError.message);
    }

    const { data: history, error: historyError } =
        await supabase
            .from("room_moves")
            .select("*")
            .eq("room_id", roomId)
            .order("created_at");

    if (historyError) {
        throw new Error(historyError.message);
    }

    return {
        room,
        players,
        history
    };
}