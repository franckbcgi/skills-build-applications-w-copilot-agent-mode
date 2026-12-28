import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = {
  title: string;
  focus?: string;
  minutes?: number;
  difficulty?: string;
  reason?: string;
};

export default function Workouts() {
  const userEmail = 'mona@example.com';
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ suggestions: WorkoutSuggestion[] }>(
      `/api/workouts/suggestions/${encodeURIComponent(userEmail)}`,
    )
      .then(({ suggestions: result }) => {
        if (active) setSuggestions(result);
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
      {loading ? <h2 className="h4">Workout suggestions</h2> : (
        <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." />
      )}
      <section aria-label="Workout suggestions" className="mt-3">
        {loading ? <p role="status">Loading workout suggestions...</p> : null}
        {error ? <p role="alert">Unable to load workout suggestions: {error}</p> : null}
        {!loading && !error && suggestions.length === 0 ? <p>No workout suggestions yet.</p> : null}
        {!loading && !error && suggestions.length > 0 ? (
          <ul>
            {suggestions.map((suggestion, index) => (
              <li key={`${suggestion.title}-${index}`}>
                <strong>{suggestion.title}</strong>
                {suggestion.focus ? ` — ${suggestion.focus}` : ''}
                {suggestion.minutes ? `, ${suggestion.minutes} minutes` : ''}
                {suggestion.difficulty ? ` (${suggestion.difficulty})` : ''}
                {suggestion.reason ? <p>{suggestion.reason}</p> : null}
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </>
  );
}
