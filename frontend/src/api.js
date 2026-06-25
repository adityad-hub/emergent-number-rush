const API_URL = import.meta.env.VITE_API_URL || "";

async function post(path, body) {
  const res = await fetch(`${API_URL}/api${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body || {}),
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

async function get(path) {
  const res = await fetch(`${API_URL}/api${path}`);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export const startGame = () => post("/games");
export const submitGuess = (gameId, guess, token) =>
  post(`/games/${gameId}/guess`, { guess, token });
export const saveScore = (name, guesses) => post("/scores", { name, guesses });
export const fetchLeaderboard = () => get("/leaderboard");
