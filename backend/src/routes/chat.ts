import { Router } from "express";
import { redisClient } from "../redisClient";
import { answerQuestion, analyzeMessages } from "../services/aiService";

const router = Router();

/**
 * GET /api/chat-history
 * Fetch messages from Redis Streams
 */
router.get("/chat-history", async (req, res) => {
  try {
    const messages = await redisClient.xRange("chat_stream", "-", "+", {
      COUNT: 50,
    });
    const history = messages.map((msg) => msg.message.message);
    res.json({ history });
  } catch (err) {
    console.error("Chat history error:", err);
    res.status(500).json({ error: "Failed to fetch chat history" });
  }
});

/**
 * POST /api/ask
 * { "question": "What did we decide about the launch?" }
 */
router.post("/ask", async (req, res) => {
  const { question } = req.body;
  if (!question) return res.status(400).json({ error: "Question is required" });

  try {
    const messages = await redisClient.xRange("chat_stream", "-", "+", {
      COUNT: 50,
    });
    const context = messages.map((m) => m.message.message).join("\n");
    const answer = await answerQuestion(context, question);
    res.json({ question, answer });
  } catch (err) {
    console.error("Ask error:", err);
    res.status(500).json({ error: "Failed to answer question" });
  }
});

/**
 * POST /api/analytics
 * Analyze sentiment & keywords
 */
router.post("/analytics", async (req, res) => {
  try {
    const messages = await redisClient.xRange("chat_stream", "-", "+", {
      COUNT: 50,
    });
    const conversation = messages.map((m) => m.message.message);
    const analysis = await analyzeMessages(conversation);
    res.json(analysis);
  } catch (err) {
    console.error("Analytics error:", err);
    res.status(500).json({ error: "Failed to analyze chat" });
  }
});

export default router;
