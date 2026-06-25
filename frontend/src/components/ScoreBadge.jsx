// Badge used on the old profile card. Kept around for the achievements screen
// we're planning to bring back.
export default function ScoreBadge({ score, label }) {
  return (
    <div className="score-badge">
      <TrophyIcon className="badge-icon" />
      <div className="badge-body">
        <span className="badge-score">{score}</span>
        <span className="badge-label">{label}</span>
      </div>
    </div>
  );
}
