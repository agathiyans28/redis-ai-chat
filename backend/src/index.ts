import express from "express";
import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import summarizeRouter from "./routes/summarize";
import chatRouter from "./routes/chat";
import { createIndex, redisClient } from "./redisClient";
import { setupSocket } from "./socket";
import logger from "./middleware/logger";

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// Middleware
app.use(cors());
app.use(express.json());
// app.use(logger)
app.use("/api", summarizeRouter);
app.use("/api", chatRouter);


// Initialize WebSocket + Redis Streams
setupSocket(io);

// Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, async () => {
  await redisClient.connect();
  createIndex();
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
