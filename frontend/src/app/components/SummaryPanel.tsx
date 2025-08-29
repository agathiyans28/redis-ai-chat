'use client';

import { useState } from 'react';
import axios from 'axios';

interface SummaryPanelProps {
  messages: string[];
}

export default function SummaryPanel({ messages }: SummaryPanelProps) {
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);

  const summarize = async () => {
    setLoading(true);
    try {
      const response = await axios.post(
        `http://localhost:5000/api/summarize`,
        { messages }
      );
      setSummary(response.data.summary);
    } catch (err) {
      console.error('Summarize error', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-lg font-bold mb-2">Summary</h2>
      <button
        onClick={summarize}
        className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
        disabled={loading}
      >
        {loading ? 'Summarizing...' : 'Generate Summary'}
      </button>
      <p className="mt-4 whitespace-pre-wrap">{summary}</p>
    </div>
  );
}
