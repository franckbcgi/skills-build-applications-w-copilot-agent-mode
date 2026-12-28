import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = {
  _id?: string;
  name: string;
  mascot?: string;
  members?: string[];
};

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ teams: Team[] }>('/api/teams')
      .then(({ teams: result }) => {
        if (active) setTeams(result);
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
