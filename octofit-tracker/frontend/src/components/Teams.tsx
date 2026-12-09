import { useEffect, useState } from 'react';
import { getJson } from '../api/client';
type Member = string | { _id?: string; name?: string; email?: string };
type Team = { _id?: string; name: string; mascot?: string; members?: Member[] };
function memberLabel(member: Member) {
  return typeof member === 'string' ? member : member.name ?? member.email ?? member._id ?? 'Member';
}
export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch(() => setError('Unable to load teams. Please try again.'));
  }, []);
  return (
    <section className="container py-4">
      <h1>Teams</h1>
      {error && <div role="alert" className="alert alert-danger">{error}</div>}
      {!error && teams === null && <p role="status">Loading teams...</p>}
      {teams?.length === 0 && <p>No teams yet.</p>}
      <div className="row g-3">
        {teams?.map((team, index) => (
          <div key={team._id ?? index} className="col-md-6">
            <div className="card h-100"><div className="card-body">
              <h2 className="card-title h5">{team.name}</h2>
              {team.mascot && <p className="card-text">Mascot: {team.mascot}</p>}
              <p className="card-text">Members: {team.members?.length ? team.members.map(memberLabel).join(', ') : 'No members yet'}</p>
            </div></div>
          </div>
        ))}
      </div>
    </section>
  );
}
