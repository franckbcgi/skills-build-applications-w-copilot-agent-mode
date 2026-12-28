import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then(({ leaderboard: result }) => {
        if (active) setEntries(result);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'The request failed.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {loading ? <h2 className="h4">Leaderboard</h2> : (
        <CapabilityCard title="Leaderboard" description="Compare team point totals." />
      )}
      <section aria-label="Leaderboard results" className="mt-3">
        {loading ? <p role="status">Loading leaderboard...</p> : null}
        {error ? <p role="alert">Unable to load leaderboard: {error}</p> : null}
        {!loading && !error && entries.length === 0 ? <p>No leaderboard results yet.</p> : null}
        {!loading && !error && entries.length > 0 ? (
          <ol>
            {entries.map((entry) => (
              <li key={`${entry.rank}-${entry.teamName}`}>
                <strong>{entry.teamName}</strong>: {entry.totalPoints} points
              </li>
            ))}
          </ol>
        ) : null}
      </section>
    </>
  );
}
