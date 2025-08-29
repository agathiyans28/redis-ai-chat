'use client';

import { useState } from 'react';
import axios from 'axios';

interface Analytics {
  sentiment: string;
  keywords: string[];
}

export default function AnalyticsPanel() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'}/api/analytics`
      );
      setAnalytics(response.data);
    } catch (err) {
      console.error('Analytics error', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-lg font-bold mb-2">Conversation Analytics</h2>
      <button
        className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600"
        onClick={fetchAnalytics}
        disabled={loading}
      >
        {loading ? 'Analyzing...' : 'Run Analysis'}
      </button>

      {analytics && (
        <div className="mt-4 text-sm">
          <p><strong>Sentiment:</strong> {analytics.sentiment}</p>
          <p><strong>Keywords:</strong> {analytics.keywords.join(', ')}</p>
        </div>
      )}
    </div>
  );
}
