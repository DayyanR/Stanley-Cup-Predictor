export const CHAMPION_BENCHMARKS: Record<string, number> = {
  goals_for_pg: 3.28,
  goals_against_pg: 2.48,
  power_play_pct: 21.4,
  penalty_kill_pct: 82.1,
  save_pct: 0.914,
  goals_against_avg: 2.51,
  corsi_for_pct: 51.8,
  fenwick_for_pct: 51.6,
  pdo: 100.8,
};

export const DEFAULT_WEIGHTS = {
  goals_for_pg: 1.0,
  goals_against_pg: 1.0,
  power_play_pct: 1.0,
  penalty_kill_pct: 1.0,
  save_pct: 1.0,
  corsi_for_pct: 1.0,
  fenwick_for_pct: 0.8,
  pdo: 0.6,
  top_line_scoring: 1.0,
  goalie_quality: 1.2,
  playoff_experience: 0.7,
};
