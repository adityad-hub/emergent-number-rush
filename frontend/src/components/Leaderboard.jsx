export default function Leaderboard({ entries }) {
  return (
    <div className="leaderboard">
      <h2>Top Players</h2>
      {entries.length === 0 ? (
        <p className="muted">No scores yet — be the first!</p>
      ) : (
        <ol>
          {entries.map((row) => (
            <li key={row.id}>
              <span className="name">{row.name}</span>
              <span className="score">{row.score}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
