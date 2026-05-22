import axios from "axios";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const client = axios.create({ baseURL: API_BASE });

export interface MetricWeights {
  goals_for_pg: number;
  goals_against_pg: number;
  power_play_pct: number;
  penalty_kill_pct: number;
  save_pct: number;
  corsi_for_pct: number;
  fenwick_for_pct: number;
  pdo: number;
  top_line_scoring: number;
  goalie_quality: number;
  playoff_experience: number;
}

export interface TeamMetrics {
  team_id: number;
  team_name: string;
  abbrev: string;
  games_played: number;
  wins: number;
  losses: number;
  points: number;
  goals_for_pg: number;
  goals_against_pg: number;
  power_play_pct: number;
  penalty_kill_pct: number;
  save_pct: number;
  goals_against_avg: number;
  corsi_for_pct: number | null;
  fenwick_for_pct: number | null;
  pdo: number | null;
  prediction_score: number | null;
  cup_win_probability: number | null;
}

export interface PlayerMetrics {
  player_id: number;
  player_name: string;
  team_id: number;
  team_abbrev: string;
  age: number;
  position: string;
  games_played: number;
  goals: number;
  assists: number;
  points: number;
  points_pg: number;
  plus_minus: number;
  toi_pg: number;
  projected_points: number | null;
  decline_factor: number | null;
}

export interface GoalieMetrics {
  player_id: number;
  player_name: string;
  team_id: number;
  team_abbrev: string;
  age: number;
  games_played: number;
  wins: number;
  save_pct: number;
  goals_against_avg: number;
  shutouts: number;
  projected_save_pct: number | null;
  decline_factor: number | null;
}

export interface PlayoffMatchup {
  series_id: string;
  round: number;
  team_a: TeamMetrics;
  team_b: TeamMetrics;
  predicted_winner: string;
  team_a_win_prob: number;
  team_b_win_prob: number;
  predicted_games: number;
  key_factors: string[];
}

export interface BracketRound {
  round_number: number;
  round_name: string;
  series: PlayoffMatchup[];
}

export interface PlayoffBracket {
  year: number;
  rounds: BracketRound[];
  predicted_champion: string;
  champion_probability: number;
}

export const api = {
  async getTeams(season = "20252026"): Promise<TeamMetrics[]> {
    const { data } = await client.get("/teams", { params: { season } });
    return data;
  },

  async getPlayoffTeams(season = "20252026"): Promise<TeamMetrics[]> {
    const { data } = await client.get("/teams/playoff", { params: { season } });
    return data;
  },

  async getSkaters(season = "20252026", limit = 150): Promise<PlayerMetrics[]> {
    const { data } = await client.get("/players/skaters", { params: { season, limit } });
    return data;
  },

  async getGoalies(season = "20252026"): Promise<GoalieMetrics[]> {
    const { data } = await client.get("/players/goalies", { params: { season } });
    return data;
  },

  async predictBracket(weights?: Partial<MetricWeights>, season = "20252026"): Promise<PlayoffBracket> {
    const { data } = await client.post("/bracket/predict", {
      weights: weights ?? null,
      season,
    });
    return data;
  },

  async getHistoricalChampions(): Promise<{ champions: Record<number, string>; benchmarks: Record<string, number> }> {
    const { data } = await client.get("/historical/champions");
    return data;
  },

  async getDefaultWeights(): Promise<MetricWeights> {
    const { data } = await client.get("/metrics/weights/default");
    return data;
  },

  async getChampionBenchmarks(): Promise<Record<string, number>> {
    const { data } = await client.get("/metrics/benchmarks");
    return data;
  },
};
