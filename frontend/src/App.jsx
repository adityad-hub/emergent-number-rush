import { useEffect, useState } from "react";
import GuessForm from "./components/GuessForm.jsx";
import Leaderboard from "./components/Leaderboard.jsx";
import { startGame, submitGuess, saveScore, fetchLeaderboard } from "./api.js";
import { trackEvent } from "./analytics.js";

export default function App() {
  const [game, setGame] = useState(null);
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | playing | won
  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);
  const [scores, setScores] = useState([]);

  const loadLeaderboard = async () => {
    try {
      setScores(await fetchLeaderboard());
    } catch {
      // leaderboard is non-critical for play
    }
  };

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const newGame = async () => {
    const g = await startGame();
    setGame(g);
    setHistory([]);
    setStatus("playing");
    setSaved(false);
    setName("");
    trackEvent("game_start");
  };

  const onGuess = async (n) => {
    if (!game) return;
    const res = await submitGuess(game.game_id, n, game.token);
    setHistory((h) => [...h, { guess: n, result: res.result }]);
    if (res.result === "correct") {
      setStatus("won");
      trackEvent("game_win", { guesses: res.guesses });
    }
  };

  const onSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await saveScore(name.trim(), history.length);
    setSaved(true);
    trackEvent("score_saved");
    loadLeaderboard();
  };

  const last = history[history.length - 1];

  return (
    <div className="app">
      <header>
        <h1>Number Rush</h1>
        <p className="muted">I'm thinking of a number between 1 and 100.</p>
      </header>

      <main className="board">
        {status === "idle" && (
          <button className="btn btn-primary" onClick={newGame}>
            Start game
          </button>
        )}

        {status === "playing" && (
          <>
            <GuessForm onGuess={onGuess} disabled={false} />
            {last && (
              <p className="hint">
                {last.guess}: go <strong>{last.result}</strong>
              </p>
            )}
            <p className="muted">Guesses so far: {history.length}</p>
          </>
        )}

        {status === "won" && (
          <div className="win">
            <h2>Got it in {history.length} guesses!</h2>
            {!saved ? (
              <form className="save-form" onSubmit={onSave}>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  maxLength={24}
                />
                <button type="submit" className="btn btn-primary">
                  Save score
                </button>
              </form>
            ) : (
              <p className="muted">Score saved!</p>
            )}
            <button className="btn" onClick={newGame}>
              Play again
            </button>
          </div>
        )}
      </main>

      <Leaderboard entries={scores} />
    </div>
  );
}
