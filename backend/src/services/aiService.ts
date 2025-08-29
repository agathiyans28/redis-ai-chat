import axios from "axios";

const AI_BASE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: AI_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 500000,
});

export async function getEmbedding(text: string): Promise<Float32Array> {
  const response = await api.post(`/embedding`, { text });
  return Float32Array.from(response.data.embedding);
}

export async function summarizeMessages(messages: string[]): Promise<string> {
  const response = await api.post(`/summarize`, { messages });
  return response.data.summary;
}

export async function answerQuestion(
  context: string,
  question: string
): Promise<string> {
  const response = await api.post(`/ask`, {
    context,
    question,
  });
  return response.data.answer;
}

export async function analyzeMessages(
  messages: string[]
): Promise<{ sentiment: string; keywords: string[] }> {
  const response = await api.post(`/analytics`, { messages });
  return response.data;
}
