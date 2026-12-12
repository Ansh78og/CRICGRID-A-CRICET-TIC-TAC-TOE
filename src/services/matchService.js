import supabase from "../config/supabase.js";

// Authenticate guest player

export async function ensureAuthentication() {

    const { data, error } = await supabase.auth.getSession();

    if (error) {
        throw new Error(error.message);
    }

    if (data.session) {
        return data.session.user;
    }

    const result = await supabase.auth.signInAnonymously();

    if (result.error) {
        throw new Error(result.error.message);
    }

    return result.data.user;
}


// Create multiplayer room

export async function createRoom(
    username,
    mode = "ipl",
    turnSeconds = 30
) {

    await ensureAuthentication();

    const { data, error } = await supabase
        .rpc("create_room", {
            p_username: username,
            p_mode: mode,
            p_turn_seconds: turnSeconds
        });

    if (error) {
        throw new Error(error.message);
    }

    return data;
}


// Join multiplayer room

export async function joinRoom(
    roomCode,
    username
) {

    await ensureAuthentication();

    const { data, error } = await supabase
        .rpc("join_room", {
            p_room_code: roomCode,
            p_username: username
        });

    if (error) {
        throw new Error(error.message);
    }

    return data;
}


// Fetch room information

export async function getRoom(roomId) {

    const { data, error } = await supabase
        .from("rooms")
        .select("*")
        .eq("id", roomId)
        .single();

    if (error) {
        throw new Error(error.message);
    }

    return data;
}


// Fetch room participants

export async function getRoomPlayers(roomId) {

    const { data, error } = await supabase
        .from("room_players")
        .select("username, color, joined_at")
        .eq("room_id", roomId)
        .order("joined_at");

    if (error) {
        throw new Error(error.message);
    }

    return data;
}
// Start an online multiplayer match

export async function startMatch(roomId) {

    await ensureAuthentication();

    const { data, error } = await supabase
        .rpc("start_match", {
            p_room_id: roomId
        });

    if (error) {
        throw new Error(error.message);
    }

    return data;
}

// Submit an online multiplayer move

export async function submitOnlineMove(
    roomId,
    cellIndex,
    playerId,
    turnStartedAt = null
) {

    await ensureAuthentication();

    const { data, error } = await supabase
        .rpc("submit_move", {

            p_room_id: roomId,

            p_cell_index: cellIndex,

            p_player_id: playerId,

            p_expected_turn_started_at:
                turnStartedAt

        });

    if (error) {
        throw new Error(error.message);
    }

    return data;
}

// Subscribe to live room updates

export function subscribeToRoom(
    roomId,
    onRoomUpdate,
    onPlayerUpdate,
    onMoveUpdate,
    onStatusChange
) {

    const channel = supabase
        .channel(`room-${roomId}`)

        // Listen for game board and turn updates

        .on(
            "postgres_changes",
            {
                event: "UPDATE",
                schema: "public",
                table: "rooms",
                filter: `id=eq.${roomId}`
            },
            payload => {

                if (onRoomUpdate) {
                    onRoomUpdate(payload.new);
                }

            }
        )

        // Listen for players joining the lobby

        .on(
            "postgres_changes",
            {
                event: "INSERT",
                schema: "public",
                table: "room_players",
                filter: `room_id=eq.${roomId}`
            },
            payload => {

                if (onPlayerUpdate) {
                    onPlayerUpdate(payload);
                }

            }
        )

        // Listen for submitted moves

        .on(
            "postgres_changes",
            {
                event: "INSERT",
                schema: "public",
                table: "room_moves",
                filter: `room_id=eq.${roomId}`
            },
            payload => {

                if (onMoveUpdate) {
                    onMoveUpdate(payload.new);
                }

            }
        )

        .subscribe(status => {

            console.log("Realtime status:", status);

            if (onStatusChange) {
                onStatusChange(status);
            }

        });

    return channel;
}


// Unsubscribe when leaving a room

export async function unsubscribeFromRoom(channel) {

    if (channel) {
        await supabase.removeChannel(channel);
    }

}