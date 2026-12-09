import { useEffect, useState } from 'react';
import { getJson } from '../api/client';
type Workout = { _id?: string; title: string; focus?: string; minutes?: number; difficulty?: string; reason?: string };
export default function Workouts() {
  const [workouts, setWorkouts] = useState<Workout[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ suggestions: Workout[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => setWorkouts(data.suggestions))
      .catch(() => setError('Unable to load workout suggestions. Please try again.'));
  }, []);
  return (
    <section className="container py-4">
      <h1>Workout Suggestions</h1>
      {error && <div role="alert" className="alert alert-danger">{error}</div>}
      {!error && workouts === null && <p role="status">Loading workout suggestions...</p>}
      {workouts?.length === 0 && <p>No workout suggestions yet.</p>}
      <div className="row g-3">
        {workouts?.map((workout, index) => (
          <div key={workout._id ?? index} className="col-md-6">
            <div className="card h-100"><div className="card-body">
              <h2 className="card-title h5">{workout.title}</h2>
              {workout.focus && <p className="card-text">Focus: {workout.focus}</p>}
              {workout.minutes && <p className="card-text">{workout.minutes} minutes{workout.difficulty ? `, ${workout.difficulty}` : ''}</p>}
              {workout.reason && <p className="card-text">{workout.reason}</p>}
            </div></div>
          </div>
        ))}
      </div>
    </section>
  );
}
