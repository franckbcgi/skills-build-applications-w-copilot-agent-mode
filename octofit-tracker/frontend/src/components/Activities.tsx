import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = {
  _id?: string;
  type: string;
  minutes: number;
  points: number;
};

export default function Activities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ activities: Activity[] }>('/api/activities')
      .then(({ activities: result }) => {
        if (active) setActivities(result);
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
      {loading ? <h2 className="h4">Activities</h2> : (
        <CapabilityCard title="Activities" description="Track student activity minutes and points." />
      )}
      <section aria-label="Activity records" className="mt-3">
        {loading ? <p role="status">Loading activities...</p> : null}
        {error ? <p role="alert">Unable to load activities: {error}</p> : null}
        {!loading && !error && activities.length === 0 ? <p>No activities yet.</p> : null}
        {!loading && !error && activities.length > 0 ? (
          <ul>
            {activities.map((activity, index) => (
              <li key={activity._id ?? `${activity.type}-${index}`}>
                <strong>{activity.type}</strong>: {activity.minutes} minutes, {activity.points} points
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </>
  );
}
