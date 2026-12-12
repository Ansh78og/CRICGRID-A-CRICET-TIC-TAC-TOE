import {
    authenticateAIRequest
} from "../../services/ai/aiAuthService.js";

import {
    validateAIRequest
} from "../../services/ai/aiRequestService.js";

import {
    executeCampaignAction
} from "../../services/endless/campaignApiService.js";

export default async function handler(req, res) {

    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "POST") {

        res.setHeader("Allow", "POST");

        return res.status(405).json({
            error: "Method not allowed"
        });
    }

    try {

        const user = await authenticateAIRequest(req);

        const body = typeof req.body === "string"
            ? JSON.parse(req.body)
            : req.body;

        const request = validateAIRequest(body);

        const result = await executeCampaignAction(
            user.id,
            request
        );

        return res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {

        const status = error.statusCode ||
            (error instanceof SyntaxError ? 400 : 500);

        if (status === 500) {
            console.error("AI campaign operation failed");
        }

        return res.status(status).json({
            success: false,
            error: status === 500
                ? "Campaign operation failed"
                : error.message
        });
    }
}
