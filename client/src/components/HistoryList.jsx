import { useEffect, useState } from 'react';
import { API_URL } from '../config.js';

export default function HistoryList({ refreshKey }) {
  const [analyses, setAnalyses] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_URL}/api/analyses`, {
          signal: controller.signal,
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || 'Could not load history.');
          return;
        }
        setAnalyses(data.analyses);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError('Could not reach the server.');
      } finally {
        setLoading(false);
      }
    }

    load();

    return () => controller.abort();
  }, [refreshKey]);

  if (loading) return <p>Loading history…</p>;
  if (error) return <p style={{ color: 'orange' }}>History unavailable: {error}</p>;
  if (analyses.length === 0) return <p>No analyses yet.</p>;

  return (
    <section>
      <h2>Recent analyses</h2>
      <ul>
        {analyses.map((a) => (
          <li key={a._id}>
            {a.fileName} · {a.pages} pages · {a.language === 'hi' ? 'Hindi' : 'English'} ·{' '}
            {new Date(a.createdAt).toLocaleString('en-IN')}
          </li>
        ))}
      </ul>
    </section>
  );
}