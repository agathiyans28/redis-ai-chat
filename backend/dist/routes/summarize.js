import { Router } from "express";
import axios from "axios";
const router = Router();
/**
 * POST /api/summarize
 * Input: { messages: string[] }
 * Output: { summary: string}
 */
router.post("/summarize", async (req, res) => {
    const { messages } = req.body;
    if (!messages || messages.length === 0) {
        return res.status(400).json({ error: "No messages provided" });
    }
    try {
        const prompt = `Summarize the following conversation into key bullet points: \n${messages.join("\n")}`;
        const response = await axios.post("https://api.openai.com/v1/chat/completions", {
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
        }, { headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` } });
        res.json({ summary: response.data.choices[0].messages.content });
    }
    catch (error) {
        console.error("Summarization error", error);
        res.status(500).json({ error: "Failed to summarize messages" });
    }
});
export default router;
