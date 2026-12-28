import { CapabilityCard } from './CapabilityCard.js';
import { useApiResource } from '../hooks/useApiResource.js';

type LeaderboardEntry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

export default function Leaderboard() {
  const { data, loading, error } = useApiResource<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard');
  const entries = data?.leaderboard ?? [];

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
