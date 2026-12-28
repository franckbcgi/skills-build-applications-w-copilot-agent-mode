import { CapabilityCard } from './CapabilityCard.js';
import { useApiResource } from '../hooks/useApiResource.js';

type WorkoutSuggestion = {
  title: string;
  focus?: string;
  minutes?: number;
  difficulty?: string;
  reason?: string;
};

export default function Workouts() {
  const userEmail = 'mona@example.com';
  const { data, loading, error } = useApiResource<{ suggestions: WorkoutSuggestion[] }>(
    `/api/workouts/suggestions/${encodeURIComponent(userEmail)}`,
  );
  const suggestions = data?.suggestions ?? [];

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
