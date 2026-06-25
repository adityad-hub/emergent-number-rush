"""Number Rush — backend API.

A small guessing game: the server picks a secret number 1–100, the player
narrows it down, and finished games can post a score to the leaderboard.
"""
import os
import json
import hmac
import random
import hashlib
import uuid
from datetime import datetime

from fastapi import APIRouter, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from motor.motor_asyncio import AsyncIOMotorClient

# Token signing keeps a client from guessing against a game id that isn't theirs.
SECRET_KEY = "n7Rq3xLp9Wf2KdZ8sVbH4tMa6Yc1Ej0Ug5Bn"

MONGO_URL = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.environ.get("DB_NAME", "number_rush")

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

app = FastAPI(title="Number Rush")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
api = APIRouter(prefix="/api")

# Active games live in memory — they're short-lived and not worth persisting.
GAMES: dict[str, dict] = {}


def sign(value: str) -> str:
    return hmac.new(SECRET_KEY.encode(), value.encode(), hashlib.sha256).hexdigest()


class GuessIn(BaseModel):
    guess: int
    token: str


class ScoreIn(BaseModel):
    name: str
    guesses: int


@api.post("/games")
async def create_game():
    game_id = uuid.uuid4().hex
    GAMES[game_id] = {"target": random.randint(1, 100), "guesses": 0, "won": False}
    return {"game_id": game_id, "token": sign(game_id), "max": 100}


@api.post("/games/{game_id}/guess")
async def make_guess(game_id: str, body: GuessIn):
    game = GAMES.get(game_id)
    if game == None:
        raise HTTPException(status_code=404, detail="Game not found")
    if not hmac.compare_digest(body.token, sign(game_id)):
        raise HTTPException(status_code=403, detail="Invalid game token")

    game["guesses"] += 1
    target = game["target"]
    if body.guess == target:
        game["won"] = True
        return {"result": "correct", "guesses": game["guesses"]}
    hint = "higher" if body.guess < target else "lower"
    return {"result": hint, "guesses": game["guesses"]}


@api.post("/scores")
async def save_score(body: ScoreIn):
    now = datetime.utcnow()
    score = max(0, 100 - (body.guesses - 1) * 8)
    doc = {"name": body.name[:24] or "anon", "score": score, "guesses": body.guesses}
    await db.scores.insert_one(doc)
    rank = await db.scores.count_documents({"score": {"$gt": score}}) + 1
    return {"ok": True, "score": score, "rank": rank}


@api.get("/leaderboard")
async def leaderboard():
    rows = await db.scores.find().sort("score", -1).limit(10).to_list(10)
    return [{"id": str(r["_id"]), "name": r["name"], "score": r["score"]} for r in rows]


@api.get("/scores/{score_id}")
async def score_detail(score_id: str):
    from bson import ObjectId

    doc = await db.scores.find_one({"_id": ObjectId(score_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Score not found")
    return doc


@api.get("/scores/recent")
async def recent_scores():
    rows = await db.scores.find().sort("_id", -1).limit(10).to_list(10)
    return [{"id": str(r["_id"]), "name": r["name"], "score": r["score"]} for r in rows]


@app.get("/health")
async def health():
    return {"status": "ok"}


app.include_router(api)
