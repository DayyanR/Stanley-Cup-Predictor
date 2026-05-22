"""NHL API client — wraps the public NHL web API."""
import httpx
from cachetools import TTLCache, cached
from typing import Any

BASE = "https://api-web.nhle.com/v1"
STATS = "https://api.nhle.com/stats/rest/en"

_cache: TTLCache = TTLCache(maxsize=256, ttl=300)


def _get(url: str, params: dict | None = None) -> Any:
    with httpx.Client(timeout=15) as client:
        r = client.get(url, params=params)
        r.raise_for_status()
        return r.json()


# ── Teams ──────────────────────────────────────────────────────────────────

def get_standings(season: str = "20252026") -> list[dict]:
    """Current standings for a season (e.g. '20252026')."""
    data = _get(f"{BASE}/standings/{season[:4]}-{season[4:]}-01-01")
    return data.get("standings", [])


def get_teams() -> list[dict]:
    data = _get(f"{STATS}/team")
    return data.get("data", [])


def get_team_stats(season: str = "20252026") -> list[dict]:
    data = _get(f"{STATS}/team/summary", {
        "cayenneExp": f"seasonId={season}",
        "limit": -1,
        "start": 0,
    })
    return data.get("data", [])


def get_team_advanced(season: str = "20252026") -> list[dict]:
    """Corsi / Fenwick / PDO via the stats API."""
    data = _get(f"{STATS}/team/faceoffpercentages", {
        "cayenneExp": f"seasonId={season}",
        "limit": -1,
    })
    return data.get("data", [])


# ── Playoffs ───────────────────────────────────────────────────────────────

def get_playoff_bracket(year: int) -> dict:
    data = _get(f"{BASE}/playoff-bracket/{year}")
    return data


def get_playoff_series(year: int) -> list[dict]:
    data = _get(f"{BASE}/playoff-bracket/{year}")
    return data.get("series", [])


def get_historical_champions() -> list[dict]:
    """Stanley Cup champions by season, from the NHL stats API."""
    data = _get(f"{STATS}/playoff/seriesresults", {
        "cayenneExp": "roundNumber=4",
        "limit": -1,
    })
    return data.get("data", [])


# ── Players ────────────────────────────────────────────────────────────────

def get_skater_stats(season: str = "20252026") -> list[dict]:
    data = _get(f"{STATS}/skater/summary", {
        "cayenneExp": f"seasonId={season} and gameTypeId=2",
        "limit": -1,
        "start": 0,
    })
    return data.get("data", [])


def get_goalie_stats(season: str = "20252026") -> list[dict]:
    data = _get(f"{STATS}/goalie/summary", {
        "cayenneExp": f"seasonId={season} and gameTypeId=2",
        "limit": -1,
        "start": 0,
    })
    return data.get("data", [])


def get_skater_career(player_id: int) -> list[dict]:
    data = _get(f"{STATS}/skater/summary", {
        "cayenneExp": f"playerId={player_id} and gameTypeId=2",
        "limit": -1,
    })
    return data.get("data", [])


def get_playoff_skater_stats(season: str = "20252026") -> list[dict]:
    data = _get(f"{STATS}/skater/summary", {
        "cayenneExp": f"seasonId={season} and gameTypeId=3",
        "limit": -1,
        "start": 0,
    })
    return data.get("data", [])
