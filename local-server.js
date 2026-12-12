import leaderboardHandler from "./api/ai/leaderboard.js";
import express from "express";
import "dotenv/config";
import campaignHandler from "./api/ai/campaign.js";

const app = express();

app.use(express.json({ limit: "32kb" }));

app.post("/api/ai/campaign", campaignHandler);
app.get("/api/ai/leaderboard", leaderboardHandler);

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "CRICGRID AI Backend Running"
    });
});

app.listen(3001, "127.0.0.1", () => {
    console.log("================================");
    console.log("CRICGRID AI BACKEND RUNNING");
    console.log("http://localhost:3001");
    console.log("================================");
});
