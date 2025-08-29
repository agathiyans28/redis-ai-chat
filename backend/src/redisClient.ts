import { createClient } from "redis";

export const redisClient = createClient({
  username: "",
  password: "",
  socket: {
    host: "",
    port: 13273,
  },
});

redisClient.on("error", (err) => console.log("Redis connection error:", err));

export async function createIndex() {
  try {
    await redisClient.ft.create(
      "chatSummaries", // index name
      {
        vector: {
          type: "VECTOR",
          TYPE: "FLOAT32",
          ALGORITHM: "HNSW",
          DIM: 1536, // should match embedding dimension from getEmbedding()
          DISTANCE_METRIC: "COSINE",
        },
        summary: {
          type: "TEXT",
        },
      },
      {
        ON: "HASH",
        PREFIX: "summary:", // matches your keys like summary:timestamp
      }
    );
    console.log("✅ chatSummaries index created");
  } catch (err: any) {
    if (err.message.includes("Index already exists")) {
      console.log("ℹ️ chatSummaries index already exists");
    } else {
      throw err;
    }
  }
}
