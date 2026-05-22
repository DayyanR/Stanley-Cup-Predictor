from pydantic import BaseModel
from typing import Optional


class TeamMetrics(BaseModel):
    team_id: int
    team_name: str
    abbrev: str
    # Core
    games_played: int
    wins: int
    losses: int
    points: int
    goals_for_pg: float
    goals_against_pg: float
    # Special teams
    power_play_pct: float
    penalty_kill_pct: float
    # Goaltending
    save_pct: float
    goals_against_avg: float
    # Advanced (Corsi/Fenwick/PDO)
    corsi_for_pct: Optional[float] = None
    fenwick_for_pct: Optional[float] = None
    pdo: Optional[float] = None
    # Prediction score
    prediction_score: Optional[float] = None
    cup_win_probability: Optional[float] = None


class PlayerMetrics(BaseModel):
    player_id: int
    player_name: str
    team_id: int
    team_abbrev: str
    age: int
    position: str
    games_played: int
    goals: int
    assists: int
    points: int
    points_pg: float
    plus_minus: int
    toi_pg: float
    # Projected performance (after decline modeling)
    projected_points: Optional[float] = None
    decline_factor: Optional[float] = None


class GoalieMetrics(BaseModel):
    player_id: int
    player_name: str
    team_id: int
    team_abbrev: str
    age: int
    games_played: int
    wins: int
    save_pct: float
    goals_against_avg: float
    shutouts: int
    # Projected
    projected_save_pct: Optional[float] = None
    decline_factor: Optional[float] = None


class PlayoffMatchup(BaseModel):
    series_id: str
    round: int
    team_a: TeamMetrics
    team_b: TeamMetrics
    predicted_winner: str
    team_a_win_prob: float
    team_b_win_prob: float
    predicted_games: int
    key_factors: list[str]


class BracketRound(BaseModel):
    round_number: int
    round_name: str
    series: list[PlayoffMatchup]


class PlayoffBracket(BaseModel):
    year: int
    rounds: list[BracketRound]
    predicted_champion: str
    champion_probability: float


class MetricWeights(BaseModel):
    goals_for_pg: float = 1.0
    goals_against_pg: float = 1.0
    power_play_pct: float = 1.0
    penalty_kill_pct: float = 1.0
    save_pct: float = 1.0
    corsi_for_pct: float = 1.0
    fenwick_for_pct: float = 0.8
    pdo: float = 0.6
    top_line_scoring: float = 1.0
    goalie_quality: float = 1.2
    playoff_experience: float = 0.7
