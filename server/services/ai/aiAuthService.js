import supabaseAdmin from "../../config/supabaseAdmin.js";

export async function authenticateAIRequest(req) {

    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
        throw Object.assign(
            new Error("Authentication required"),
            { statusCode: 401 }
        );
    }

    const token = authorization.slice(7).trim();

    if (!token) {
        throw Object.assign(
            new Error("Missing access token"),
            { statusCode: 401 }
        );
    }

    const { data, error } =
        await supabaseAdmin.auth.getUser(token);

    if (error || !data.user) {
        throw Object.assign(
            new Error("Invalid or expired session"),
            { statusCode: 401 }
        );
    }

    return data.user;
}
