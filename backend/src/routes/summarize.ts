import { Router } from "express";
import { redisClient } from "../redisClient";
import { getEmbedding, summarizeMessages } from "../services/aiService";

type Result = {
  total: number;
  documents: {
    id: string;
    value: {
      [x: string]: string;
    };
  }[];
};

const router = Router();
const VECTOR_FIELD = "vector";

function vectorToBuffer(vec: Float32Array): Buffer {
  return Buffer.from(new Float32Array(vec).buffer);
}

router.post("/summarize", async (req, res) => {
  const { messages } = req.body;
  if (!messages || messages.length === 0) {
    return res.status(400).json({ error: "No messages provided" });
  }

  const conversation = messages.join("\n");

  try {
    // Get embedding for the conversation
    const embedding = await getEmbedding(conversation);
    console.log("embedding", embedding)

    // Search Redis for a similar summary
    const rawSearchResults = await redisClient.ft.search(
      "chatSummaries",
      "*=>[KNN 1 @vector $vec]",
      {
        PARAMS: { vec: vectorToBuffer(embedding) },
        RETURN: ["summary"],
        SORTBY: "__vector_score",
        DIALECT: 2,
      }
    );
    console.log("rawSearchResults", rawSearchResults)

    if (
      !rawSearchResults ||
      typeof rawSearchResults !== "object" ||
      !("total" in rawSearchResults) ||
      !("documents" in rawSearchResults)
    ) {
      return res
        .status(500)
        .json({ error: "Unexpected search result from Redis" });
    }

    const searchResults = rawSearchResults as Result;

    if (
      searchResults &&
      searchResults.total > 0 &&
      searchResults.documents.length > 0
    ) {
      const score = parseFloat(searchResults.documents[0].value.__vector_score);
      if (!isNaN(score) && score < 0.1) {
        return res.json({
          summary: searchResults.documents[0].value.summary,
          cached: true,
        });
      }
    }

    // Generate new summary
    const summary = await summarizeMessages(messages);

    // Store in Redis
    const id = `summary:${Date.now()}`;
    await redisClient.hSet(id, {
      vector: vectorToBuffer(embedding),
      summary,
    });

    res.json({ summary, cached: false });
  } catch (err) {
    console.error("Semantic caching error:", err);
    res.status(500).json({ error: "Failed to summarize messages" });
  }
});

export default router;
