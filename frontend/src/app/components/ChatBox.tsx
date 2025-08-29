"use client";

import { useEffect, useState } from "react";
import io from "socket.io-client";
import MessageInput from "./MessageInput";

const socket = io(
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000"
);

interface ChatBoxProps {
  messages: string[];
  setMessages: (msgs: string[]) => void;
}

export default function ChatBox({ messages, setMessages }: ChatBoxProps) {
  const [newMessage, setNewMessage] = useState("");

  useEffect(() => {
    socket.on("chat-message", (msg: string) => {
      setMessages([...messages, msg]);
    });
    return () => {
      socket.off("chat-message");
    };
  }, [messages]);

  const sendMessage = () => {
    if (newMessage.trim()) {
      socket.emit("chat-message", newMessage);
      setMessages([...messages, newMessage]);
      setNewMessage("");
    }
  };

  return (
    <div className="flex flex-col h-[500px]">
      <div className="flex-1 overflow-y-auto mb-4">
        {messages.map((msg, i) => (
          <div key={i} className="p-2 bg-gray-100 rounded mb-2">
            <p className="text-black">{msg}</p>
          </div>
        ))}
      </div>
      <MessageInput
        value={newMessage}
        onChange={setNewMessage}
        onSend={sendMessage}
      />
    </div>
  );
}
