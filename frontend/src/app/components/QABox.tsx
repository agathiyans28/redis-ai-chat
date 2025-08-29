"use client";

import { useState } from "react";
import api from "@/config/api";

export default function QABox() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const askQuestion = async () => {
    if (!question.trim()) return;
    setLoading(true);
    try {
      const response = await api.post(`/ask`, { question });
      setAnswer(response.data.answer || "No answer found.");
    } catch (err) {
      console.error("Q&A error", err);
      setAnswer("Error fetching answer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-lg font-bold mb-2">Ask Your Chat</h2>
      <div className="flex gap-2 mb-2">
        <input
          className="flex-1 border rounded p-2"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask something..."
        />
        <button
          className="bg-blue-500 text-white px-4 rounded hover:bg-blue-600"
          onClick={askQuestion}
          disabled={loading}
        >
          {loading ? "Asking..." : "Ask"}
        </button>
      </div>
      {answer && (
        <p className="bg-gray-100 p-2 rounded text-sm whitespace-pre-wrap">
          {answer}
        </p>
      )}
    </div>
  );
}
