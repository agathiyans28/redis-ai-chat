import { redisClient } from "./redisClient";
export function setupSocket(io) {
    io.on("connection", (socket) => {
        console.log(`User connected: ${socket.id}`);
        socket.on("chat-message", async (msg) => {
            console.log("Received message:", msg);
            await redisClient.xAdd("chat_stream", "*", { message: msg });
            io.emit("chat-message", msg);
        });
        socket.on("disconnect", () => {
            console.log(`User disconnected: ${socket.id}`);
        });
    });
}
