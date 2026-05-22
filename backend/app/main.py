from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import logging

from app.models import MetricWeights, TeamMetrics, PlayerMetrics, GoalieMetrics, PlayoffBracket
from app import data_service
from app.predictor import simulate_bracket

logging.basicConfig(level=logging.INFO)

app = FastAPI(title="Stanley Cup Predictor API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class BracketRequest(BaseModel):
    weights: Optional[MetricWeights] = None
    season: Optional[str] = "20252026"


# ── Health ─────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok"}


# ── Teams ──────────────────────────────────────────────────────────────────

@app.get("/teams", response_model=list[TeamMetrics])
def get_teams(season: str = "20252026"):
    teams = data_service.get_team_metrics(season)
    if not teams:
        raise HTTPException(502, "Failed to fetch team data from NHL API")
    return teams


@app.get("/teams/playoff", response_model=list[TeamMetrics])
def get_playoff_teams(season: str = "20252026"):
    teams = data_service.get_playoff_teams(season)
    if not teams:
        raise HTTPException(502, "Failed to fetch playoff team data")
    return teams


# ── Players ────────────────────────────────────────────────────────────────

@app.get("/players/skaters", response_model=list[PlayerMetrics])
def get_skaters(season: str = "20252026", limit: int = 100):
    players = data_service.get_skater_metrics(season)
    return players[:limit]


@app.get("/players/goalies", response_model=list[GoalieMetrics])
def get_goalies(season: str = "20252026"):
    return data_service.get_goalie_metrics(season)


# ── Bracket Prediction ─────────────────────────────────────────────────────

@app.post("/bracket/predict", response_model=PlayoffBracket)
def predict_bracket(req: BracketRequest):
    weights = req.weights or MetricWeights()
    season = req.season or "20252026"
    year = int(season[:4]) + 1

    playoff_teams = data_service.get_playoff_teams(season, weights)
    if len(playoff_teams) < 2:
        raise HTTPException(502, "Not enough playoff team data to simulate bracket")

    # Ensure exactly 16 (pad if needed)
    while len(playoff_teams) < 16:
        playoff_teams.append(playoff_teams[-1])
    playoff_teams = playoff_teams[:16]

    bracket = simulate_bracket(playoff_teams, weights, year=year)
    return bracket


@app.get("/bracket/predict", response_model=PlayoffBracket)
def predict_bracket_get(season: str = "20252026"):
    weights = MetricWeights()
    year = int(season[:4]) + 1
    playoff_teams = data_service.get_playoff_teams(season, weights)
    if len(playoff_teams) < 2:
        raise HTTPException(502, "Not enough playoff team data")
    while len(playoff_teams) < 16:
        playoff_teams.append(playoff_teams[-1])
    playoff_teams = playoff_teams[:16]
    return simulate_bracket(playoff_teams, weights, year=year)


# ── Historical ─────────────────────────────────────────────────────────────

@app.get("/historical/champions")
def historical_champions():
    return data_service.get_historical_champions()


# ── Metrics Reference ──────────────────────────────────────────────────────

@app.get("/metrics/weights/default", response_model=MetricWeights)
def default_weights():
    return MetricWeights()


@app.get("/metrics/benchmarks")
def champion_benchmarks():
    return data_service.CHAMPION_BENCHMARKS
