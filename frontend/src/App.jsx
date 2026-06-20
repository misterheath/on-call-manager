import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch teams from backend
    fetch('/api/teams')
      .then(res => res.json())
      .then(data => {
        setTeams(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching teams:', err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="app">
      <header className="header">
        <h1>📅 On-Call Manager</h1>
        <p>Manage rotations for Pocket, North, and West teams</p>
      </header>

      <main className="main">
        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="teams-grid">
            <div className="team-card">
              <h2>🎯 Pocket (East)</h2>
              <p>9 technicians</p>
              <button>View Schedule</button>
            </div>
            <div className="team-card">
              <h2>🎯 North</h2>
              <p>8 technicians</p>
              <button>View Schedule</button>
            </div>
            <div className="team-card">
              <h2>🎯 West</h2>
              <p>8 technicians</p>
              <button>View Schedule</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
