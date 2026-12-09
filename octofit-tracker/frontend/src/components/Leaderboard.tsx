import { useEffect, useState } from 'react';
import { getJson } from '../api/client';
type Entry = { team?: string; teamName: string; totalPoints: number; rank: number };
export default function Leaderboard() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ leaderboard: Entry[] }>('/api/leaderboard')
      .then((data) => setEntries(data.leaderboard))
      .catch(() => setError('Unable to load leaderboard. Please try again.'));
  }, []);
  return (
    <section className="container py-4">
      <h1>Leaderboard</h1>
      {error && <div role="alert" className="alert alert-danger">{error}</div>}
      {!error && entries === null && <p role="status">Loading leaderboard...</p>}
      {entries?.length === 0 && <p>No leaderboard entries yet.</p>}
      {entries && entries.length > 0 && (
        <table className="table"><thead><tr><th>Rank</th><th>Team</th><th>Points</th></tr></thead>
          <tbody>{entries.map((entry) => (
            <tr key={entry.team ?? entry.teamName}><td>{entry.rank}</td><td>{entry.teamName}</td><td>{entry.totalPoints}</td></tr>
          ))}</tbody></table>
      )}
    </section>
  );
}
