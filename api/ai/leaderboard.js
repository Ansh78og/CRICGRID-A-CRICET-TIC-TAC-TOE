import {
    getLeaderboard
} from "../../server/services/endless/leaderboardRepository.js";

export default async function handler(req, res) {

    if (req.method !== "GET") {
        res.setHeader("Allow", "GET");

        return res.status(405).json({
            success: false,
            error: "Method not allowed"
        });
    }

    try {

        const leaderboard = await getLeaderboard();

        res.setHeader(
            "Cache-Control",
            "public, max-age=30, s-maxage=60, stale-while-revalidate=120"
        );

        return res.status(200).json({
            success: true,
            data: leaderboard
        });

    } catch (error) {

        console.error("Leaderboard query failed");

        return res.status(500).json({
            success: false,
            error: "Leaderboard is temporarily unavailable."
        });
    }
}