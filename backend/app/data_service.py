"""
Aggregates NHL API data into the internal models used by the predictor.
"""
import logging
from typing import Optional
from app import nhl_client
from app.models import TeamMetrics, PlayerMetrics, GoalieMetrics, MetricWeights
from app.predictor import player_decline_factor, goalie_decline_factor, score_teams, cup_win_probabilities

log = logging.getLogger(__name__)

# Current season
SEASON = "20252026"

# Known Stanley Cup champions (year: team_name) — used for historical analysis overlay
HISTORICAL_CHAMPIONS: dict[int, str] = {
    2024: "Florida Panthers",
    2023: "Vegas Golden Knights",
    2022: "Colorado Avalanche",
    2021: "Tampa Bay Lightning",
    2020: "Tampa Bay Lightning",
    2019: "St. Louis Blues",
    2018: "Washington Capitals",
    2017: "Pittsburgh Penguins",
    2016: "Pittsburgh Penguins",
    2015: "Chicago Blackhawks",
    2014: "Los Angeles Kings",
    2013: "Chicago Blackhawks",
    2012: "Los Angeles Kings",
    2011: "Boston Bruins",
    2010: "Chicago Blackhawks",
    2009: "Pittsburgh Penguins",
    2008: "Detroit Red Wings",
    2007: "Anaheim Ducks",
    2006: "Carolina Hurricanes",
    2004: "Tampa Bay Lightning",
    2003: "New Jersey Devils",
    2002: "Detroit Red Wings",
    2001: "Colorado Avalanche",
    2000: "New Jersey Devils",
    1999: "Dallas Stars",
    1998: "Detroit Red Wings",
    1997: "Detroit Red Wings",
    1996: "Colorado Avalanche",
    1995: "New Jersey Devils",
    1994: "New York Rangers",
    1993: "Montreal Canadiens",
    1992: "Pittsburgh Penguins",
    1991: "Pittsburgh Penguins",
    1990: "Edmonton Oilers",
    1989: "Calgary Flames",
    1988: "Edmonton Oilers",
    1987: "Edmonton Oilers",
    1986: "Montreal Canadiens",
    1985: "Edmonton Oilers",
    1984: "Edmonton Oilers",
    1983: "New York Islanders",
    1982: "New York Islanders",
    1981: "New York Islanders",
    1980: "New York Islanders",
}

# Historical champion metrics averages — derived from research across Cup winners.
# These serve as reference benchmarks shown in the UI.
CHAMPION_BENCHMARKS: dict[str, float] = {
    "goals_for_pg": 3.28,
    "goals_against_pg": 2.48,
    "power_play_pct": 21.4,
    "penalty_kill_pct": 82.1,
    "save_pct": 0.914,
    "goals_against_avg": 2.51,
    "corsi_for_pct": 51.8,
    "fenwick_for_pct": 51.6,
    "pdo": 100.8,
}


def _safe(val, default=0.0):
    return val if val is not None else default


def get_team_metrics(season: str = SEASON, weights: Optional[MetricWeights] = None) -> list[TeamMetrics]:
    if weights is None:
        weights = MetricWeights()

    try:
        raw = nhl_client.get_team_stats(season)
    except Exception as e:
        log.error("Failed to fetch team stats: %s", e)
        return []

    teams: list[TeamMetrics] = []
    for t in raw:
        try:
            tm = TeamMetrics(
                team_id=_safe(t.get("teamId"), 0),
                team_name=_safe(t.get("teamFullName"), "Unknown"),
                abbrev=_safe(t.get("teamAbbrevs") or t.get("teamAbbrev"), "???"),
                games_played=_safe(t.get("gamesPlayed"), 0),
                wins=_safe(t.get("wins"), 0),
                losses=_safe(t.get("losses"), 0),
                points=_safe(t.get("points"), 0),
                goals_for_pg=_safe(t.get("goalsForPerGame"), 0.0),
                goals_against_pg=_safe(t.get("goalsAgainstPerGame"), 0.0),
                power_play_pct=_safe(t.get("powerPlayPct"), 0.0),
                penalty_kill_pct=_safe(t.get("penaltyKillPct"), 0.0),
                save_pct=_safe(t.get("savePct") or t.get("savePctg"), 0.0),
                goals_against_avg=_safe(t.get("goalsAgainstAvg"), 0.0),
                corsi_for_pct=None,
                fenwick_for_pct=None,
                pdo=None,
            )
            teams.append(tm)
        except Exception as e:
            log.warning("Skipping team record: %s — %s", t, e)

    teams = score_teams(teams, weights)
    teams = cup_win_probabilities(teams)
    teams.sort(key=lambda t: t.prediction_score or 0, reverse=True)
    return teams


def get_playoff_teams(season: str = SEASON, weights: Optional[MetricWeights] = None) -> list[TeamMetrics]:
    """
    Returns the 16 playoff teams for the current season, seeded by conference.
    Falls back to top-16 by points if the bracket API is unavailable.
    """
    all_teams = get_team_metrics(season, weights)
    if not all_teams:
        return []

    # Try to get current bracket seeding
    try:
        bracket = nhl_client.get_playoff_bracket(int(season[:4]) + 1)
        seeded_ids: list[int] = []
        for series in bracket.get("series", []):
            for key in ("topSeedTeam", "bottomSeedTeam"):
                tid = series.get(key, {}).get("id")
                if tid and tid not in seeded_ids:
                    seeded_ids.append(tid)

        id_to_team = {t.team_id: t for t in all_teams}
        seeded = [id_to_team[tid] for tid in seeded_ids if tid in id_to_team]
        if len(seeded) >= 8:
            return seeded[:16]
    except Exception as e:
        log.warning("Bracket API unavailable, using points: %s", e)

    # Fallback: top 16 by standings points
    return all_teams[:16]


def get_skater_metrics(season: str = SEASON) -> list[PlayerMetrics]:
    try:
        raw = nhl_client.get_skater_stats(season)
    except Exception as e:
        log.error("Failed to fetch skater stats: %s", e)
        return []

    players: list[PlayerMetrics] = []
    for p in raw:
        age = _safe(p.get("playerAge") or p.get("age"), 25)
        gp = _safe(p.get("gamesPlayed"), 1)
        pts = _safe(p.get("points"), 0)
        pts_pg = pts / gp if gp > 0 else 0.0
        decline = player_decline_factor(int(age))

        pm = PlayerMetrics(
            player_id=_safe(p.get("playerId"), 0),
            player_name=_safe(p.get("skaterFullName") or p.get("playerName"), "Unknown"),
            team_id=_safe(p.get("teamId"), 0),
            team_abbrev=_safe(p.get("teamAbbrevs") or p.get("teamAbbrev"), "???"),
            age=int(age),
            position=_safe(p.get("positionCode"), "F"),
            games_played=int(gp),
            goals=_safe(p.get("goals"), 0),
            assists=_safe(p.get("assists"), 0),
            points=int(pts),
            points_pg=round(pts_pg, 3),
            plus_minus=_safe(p.get("plusMinus"), 0),
            toi_pg=_safe(p.get("timeOnIcePerGame") or p.get("avgToi"), 0.0),
            projected_points=round(pts_pg * decline * 82, 1),
            decline_factor=round(decline, 3),
        )
        players.append(pm)

    players.sort(key=lambda p: p.points, reverse=True)
    return players


def get_goalie_metrics(season: str = SEASON) -> list[GoalieMetrics]:
    try:
        raw = nhl_client.get_goalie_stats(season)
    except Exception as e:
        log.error("Failed to fetch goalie stats: %s", e)
        return []

    goalies: list[GoalieMetrics] = []
    for g in raw:
        age = _safe(g.get("playerAge") or g.get("age"), 27)
        decline = goalie_decline_factor(int(age))
        sv = _safe(g.get("savePct") or g.get("savePctg"), 0.0)

        gm = GoalieMetrics(
            player_id=_safe(g.get("playerId"), 0),
            player_name=_safe(g.get("goalieFullName") or g.get("playerName"), "Unknown"),
            team_id=_safe(g.get("teamId"), 0),
            team_abbrev=_safe(g.get("teamAbbrevs") or g.get("teamAbbrev"), "???"),
            age=int(age),
            games_played=_safe(g.get("gamesPlayed"), 0),
            wins=_safe(g.get("wins"), 0),
            save_pct=sv,
            goals_against_avg=_safe(g.get("goalsAgainstAverage") or g.get("goalsAgainstAvg"), 0.0),
            shutouts=_safe(g.get("shutouts"), 0),
            projected_save_pct=round(sv * decline, 4),
            decline_factor=round(decline, 3),
        )
        goalies.append(gm)

    goalies.sort(key=lambda g: g.save_pct, reverse=True)
    return goalies


def get_historical_champions() -> dict:
    return {
        "champions": HISTORICAL_CHAMPIONS,
        "benchmarks": CHAMPION_BENCHMARKS,
    }
