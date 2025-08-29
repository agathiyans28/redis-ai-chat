"use client";

import { useEffect, useState } from "react";
import ChatBox from "./components/ChatBox";
import SummaryPanel from "./components/SummaryPanel";
import axios from "axios";
import QABox from "./components/QABox";
import AnalyticsPanel from "./components/AnalyticsPanel";

export default function HomePage() {
  const [messages, setMessages] = useState<string[]>([]);

  // Fetch chat history from backend
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await axios.get(
          `${
            process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000"
          }/api/chat-history`
        );
        setMessages(response.data.history || []);
      } catch (err) {
        console.error("Failed to fetch chat history", err);
      }
    };
    fetchHistory();
  }, []);

  return (
    <main className="flex flex-col md:flex-row p-4 gap-4">
      {/* Chat Section */}
      <div className="flex-1 bg-white rounded-2xl shadow p-4">
        <ChatBox messages={messages} setMessages={setMessages} />
      </div>

      {/* Side Panels */}
      <div className="w-full md:w-1/3 flex flex-col gap-4">
        <div className="bg-white rounded-2xl shadow p-4">
          <SummaryPanel messages={messages} />
        </div>
        <div className="bg-white rounded-2xl shadow p-4">
          <QABox />
        </div>
        <div className="bg-white rounded-2xl shadow p-4">
          <AnalyticsPanel />
        </div>
      </div>
    </main>
  );
}
