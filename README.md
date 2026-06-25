# Number Rush

A tiny full-stack guessing game. The server picks a secret number between 1 and
100; you narrow it down with higher/lower hints, and the fewer guesses you use,
the higher your score on the leaderboard.

## Stack

- **Backend** — FastAPI + MongoDB (via `motor`). Active games are kept in memory;
  saved scores are persisted to Mongo.
- **Frontend** — React + Vite.

## Run it

### Backend

```bash
cd backend
pip install -r requirements.txt
# needs a MongoDB reachable at $MONGO_URL (default mongodb://localhost:27017)
uvicorn server:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173  (proxies /api → :8000)
```

## How to play

1. Click **Start game**.
2. Enter a number 1–100 and hit **Guess** — you'll be told to go higher or lower.
3. When you nail it, enter a name and **Save score** to land on the leaderboard.

## API

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/games` | Start a game; returns `game_id` + token |
| `POST` | `/api/games/{game_id}/guess` | Submit a guess; returns `higher`/`lower`/`correct` |
| `POST` | `/api/scores` | Save a finished game's score |
| `GET`  | `/api/leaderboard` | Top 10 scores |
| `GET`  | `/api/scores/{score_id}` | Fetch a single score |

## Config

| Env var | Default | Notes |
|---|---|---|
| `MONGO_URL` | `mongodb://localhost:27017` | MongoDB connection string |
| `DB_NAME` | `number_rush` | Database name |
| `VITE_API_URL` | `""` (same origin) | Frontend → backend base URL |
