"""
Stanley Cup prediction engine.

Historical analysis shows the following metrics are most predictive
of playoff success, ranked by importance:
  1. Even-strength goaltending (SV% in playoffs)
  2. Goal differential per game
  3. Penalty kill percentage
  4. Power play percentage
  5. Corsi For % (possession proxy)
  6. Top-6 forward scoring depth
  7. Experience (prior playoff rounds)
"""
import numpy as np
from app.models import MetricWeights, TeamMetrics, PlayoffMatchup, BracketRound, PlayoffBracket


# Age-performance curves derived from historical NHL skater data.
# Peak performance at ~27, ~5% decline per year after 30.
def player_decline_factor(age: int) -> float:
    if age <= 27:
        return 1.0
    elif age <= 30:
        return 1.0 - (age - 27) * 0.01
    elif age <= 35:
        return 0.97 - (age - 30) * 0.04
    else:
        return 0.77 - (age - 35) * 0.06


def goalie_decline_factor(age: int) -> float:
    """Goalies peak slightly later (~29) and decline slower."""
    if age <= 29:
        return 1.0
    elif age <= 33:
        return 1.0 - (age - 29) * 0.008
    elif age <= 38:
        return 0.968 - (age - 33) * 0.025
    else:
        return 0.843 - (age - 38) * 0.05


def _normalize(values: list[float]) -> list[float]:
    arr = np.array(values, dtype=float)
    mn, mx = arr.min(), arr.max()
    if mx == mn:
        return [0.5] * len(values)
    return ((arr - mn) / (mx - mn)).tolist()


def score_teams(teams: list[TeamMetrics], weights: MetricWeights) -> list[TeamMetrics]:
    """
    Compute a composite prediction score for each team.
    Higher is better. Score is normalized 0–100.
    """
    w = weights

    raw_scores: list[float] = []
    for t in teams:
        corsi = t.corsi_for_pct or 50.0
        fenwick = t.fenwick_for_pct or 50.0
        pdo = (t.pdo or 100.0) / 100.0

        score = (
            t.goals_for_pg * w.goals_for_pg
            - t.goals_against_pg * w.goals_against_pg
            + t.power_play_pct * w.power_play_pct
            + t.penalty_kill_pct * w.penalty_kill_pct
            + t.save_pct * 100 * w.save_pct
            + (corsi - 50) * w.corsi_for_pct
            + (fenwick - 50) * w.fenwick_for_pct
            + (pdo - 1.0) * 10 * w.pdo
        )
        raw_scores.append(score)

    normalized = _normalize(raw_scores)
    for team, ns in zip(teams, normalized):
        team.prediction_score = round(ns * 100, 1)

    return teams


def cup_win_probabilities(teams: list[TeamMetrics]) -> list[TeamMetrics]:
    """Softmax over prediction scores to get win probabilities."""
    scores = np.array([t.prediction_score or 0.0 for t in teams])
    exp_scores = np.exp(scores / 20.0)
    probs = exp_scores / exp_scores.sum()
    for team, prob in zip(teams, probs):
        team.cup_win_probability = round(float(prob) * 100, 2)
    return teams


def predict_series(
    team_a: TeamMetrics,
    team_b: TeamMetrics,
    weights: MetricWeights,
) -> PlayoffMatchup:
    """
    Predict a single playoff series between two teams.
    Returns win probabilities and key deciding factors.
    """
    a_score = team_a.prediction_score or 50.0
    b_score = team_b.prediction_score or 50.0

    # Logistic probability
    diff = a_score - b_score
    prob_a = 1 / (1 + np.exp(-diff / 15))
    prob_b = 1 - prob_a

    winner = team_a if prob_a >= 0.5 else team_b

    # Estimated series length: closer matchups go longer
    certainty = abs(prob_a - 0.5)  # 0–0.5
    if certainty > 0.35:
        pred_games = 4
    elif certainty > 0.22:
        pred_games = 5
    elif certainty > 0.10:
        pred_games = 6
    else:
        pred_games = 7

    key_factors = _identify_key_factors(team_a, team_b, weights)

    return PlayoffMatchup(
        series_id=f"{team_a.abbrev}-vs-{team_b.abbrev}",
        round=0,  # set by caller
        team_a=team_a,
        team_b=team_b,
        predicted_winner=winner.abbrev,
        team_a_win_prob=round(float(prob_a) * 100, 1),
        team_b_win_prob=round(float(prob_b) * 100, 1),
        predicted_games=pred_games,
        key_factors=key_factors,
    )


def _identify_key_factors(
    a: TeamMetrics, b: TeamMetrics, weights: MetricWeights
) -> list[str]:
    factors: list[tuple[float, str]] = []

    gf_diff = abs(a.goals_for_pg - b.goals_for_pg)
    if gf_diff > 0.15:
        leader = a.team_name if a.goals_for_pg > b.goals_for_pg else b.team_name
        factors.append((gf_diff * weights.goals_for_pg, f"{leader} leads in goals/game"))

    ga_diff = abs(a.goals_against_pg - b.goals_against_pg)
    if ga_diff > 0.15:
        leader = a.team_name if a.goals_against_pg < b.goals_against_pg else b.team_name
        factors.append((ga_diff * weights.goals_against_pg, f"{leader} has better defensive structure"))

    sv_diff = abs(a.save_pct - b.save_pct)
    if sv_diff > 0.005:
        leader = a.team_name if a.save_pct > b.save_pct else b.team_name
        factors.append((sv_diff * 100 * weights.save_pct, f"{leader} has superior goaltending"))

    pp_diff = abs(a.power_play_pct - b.power_play_pct)
    if pp_diff > 1.5:
        leader = a.team_name if a.power_play_pct > b.power_play_pct else b.team_name
        factors.append((pp_diff * weights.power_play_pct, f"{leader} power play is a major advantage"))

    pk_diff = abs(a.penalty_kill_pct - b.penalty_kill_pct)
    if pk_diff > 1.5:
        leader = a.team_name if a.penalty_kill_pct > b.penalty_kill_pct else b.team_name
        factors.append((pk_diff * weights.penalty_kill_pct, f"{leader} penalty kill is elite"))

    if a.corsi_for_pct and b.corsi_for_pct:
        corsi_diff = abs(a.corsi_for_pct - b.corsi_for_pct)
        if corsi_diff > 2.0:
            leader = a.team_name if a.corsi_for_pct > b.corsi_for_pct else b.team_name
            factors.append((corsi_diff * weights.corsi_for_pct, f"{leader} dominates shot share (Corsi)"))

    factors.sort(key=lambda x: x[0], reverse=True)
    return [f for _, f in factors[:4]]


def simulate_bracket(
    playoff_teams: list[TeamMetrics],
    weights: MetricWeights,
    year: int = 2026,
) -> PlayoffBracket:
    """
    Simulate the full playoff bracket.
    Expects exactly 16 teams, seeded 1–8 per conference (East first, West second).
    """
    round_names = {1: "First Round", 2: "Second Round", 3: "Conference Finals", 4: "Stanley Cup Final"}

    east = playoff_teams[:8]
    west = playoff_teams[8:]

    all_rounds: list[BracketRound] = []

    def run_conference_rounds(conference_teams: list[TeamMetrics], conf: str) -> TeamMetrics:
        current = conference_teams[:]
        for rnd in range(1, 4):
            series_list: list[PlayoffMatchup] = []
            next_round: list[TeamMetrics] = []
            for i in range(0, len(current), 2):
                if i + 1 >= len(current):
                    next_round.append(current[i])
                    continue
                matchup = predict_series(current[i], current[i + 1], weights)
                matchup.round = rnd
                series_list.append(matchup)
                winner = current[i] if matchup.predicted_winner == current[i].abbrev else current[i + 1]
                next_round.append(winner)

            # Add round to all_rounds (merge later)
            if rnd <= len(all_rounds):
                all_rounds[rnd - 1].series.extend(series_list)
            else:
                all_rounds.append(BracketRound(
                    round_number=rnd,
                    round_name=round_names[rnd],
                    series=series_list,
                ))

            current = next_round
            if len(current) == 1:
                break

        return current[0]

    east_champ = run_conference_rounds(east, "East")
    west_champ = run_conference_rounds(west, "West")

    final = predict_series(east_champ, west_champ, weights)
    final.round = 4
    all_rounds.append(BracketRound(
        round_number=4,
        round_name="Stanley Cup Final",
        series=[final],
    ))

    champion_team = east_champ if final.predicted_winner == east_champ.abbrev else west_champ
    champ_prob = champion_team.cup_win_probability or 0.0

    return PlayoffBracket(
        year=year,
        rounds=all_rounds,
        predicted_champion=champion_team.team_name,
        champion_probability=champ_prob,
    )
