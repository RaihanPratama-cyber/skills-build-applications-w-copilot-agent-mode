import { useEffect, useState } from 'react';
import { getJson } from '../api/client';
type Activity = { _id?: string; type: string; minutes: number; points: number };
export default function Activities() {
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => setActivities(data.activities))
      .catch(() => setError('Unable to load activities. Please try again.'));
  }, []);
  return (
    <section className="container py-4">
      <h1>Activities</h1>
      {error && <div role="alert" className="alert alert-danger">{error}</div>}
      {!error && activities === null && <p role="status">Loading activities...</p>}
      {activities?.length === 0 && <p>No activities yet.</p>}
      {activities && activities.length > 0 && (
        <ul className="list-group">
          {activities.map((activity, index) => (
            <li key={activity._id ?? index} className="list-group-item d-flex justify-content-between">
              <span>{activity.type}</span>
              <span>{activity.minutes} minutes, {activity.points} points</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
