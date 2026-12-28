import { CapabilityCard } from './CapabilityCard.js';
import { useApiResource } from '../hooks/useApiResource.js';

type Team = {
  _id?: string;
  name: string;
  mascot?: string;
  members?: string[];
};

export default function Teams() {
  const { data, loading, error } = useApiResource<{ teams: Team[] }>('/api/teams');
  const teams = data?.teams ?? [];

  return (
    <>
      {loading ? <h2 className="h4">Teams</h2> : (
        <CapabilityCard title="Teams" description="Manage teams and members." />
      )}
      <section aria-label="Team records" className="mt-3">
        {loading ? <p role="status">Loading teams...</p> : null}
        {error ? <p role="alert">Unable to load teams: {error}</p> : null}
        {!loading && !error && teams.length === 0 ? <p>No teams yet.</p> : null}
        {!loading && !error && teams.length > 0 ? (
          <ul>
            {teams.map((team, index) => (
              <li key={team._id ?? `${team.name}-${index}`}>
                <strong>{team.name}</strong>
                {team.mascot ? ` (${team.mascot})` : ''} — {team.members?.length ?? 0} members
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </>
  );
}
