import { redisClient } from "./redisClient";

async function seedChatStream() {
  try {
    await redisClient.connect();

    const messages = [
      "Hello from Redis Cloud!",
      "We will deploy the app on Friday.",
      "The Redis AI Challenge is exciting!",
      "Can we summarize the conversation?",
    ];

    for (const msg of messages) {
      const id = await redisClient.xAdd("chat_stream", "*", { message: msg });
      console.log(`Added message: "${msg}" with ID: ${id}`);
    }

    console.log("Seeding completed!");
  } catch (err) {
    console.error("Error seeding chat stream:", err);
  } finally {
    await redisClient.close();
  }
}

seedChatStream();
