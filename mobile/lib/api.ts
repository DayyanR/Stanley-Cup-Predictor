import axios from "axios";

// Change this to your machine's local IP when running on a physical device
const API_BASE = "http://localhost:8000";

const client = axios.create({ baseURL: API_BASE, timeout: 10000 });

export interface TeamMetrics {
  team_id: number;
  team_name: string;
  abbrev: string;
  wins: number;
  losses: number;
  points: number;
  goals_for_pg: number;
  goals_against_pg: number;
  power_play_pct: number;
  penalty_kill_pct: number;
  save_pct: number;
  corsi_for_pct: number | null;
  prediction_score: number | null;
  cup_win_probability: number | null;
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

export interface PlayoffBracket {
  year: number;
  rounds: { round_number: number; round_name: string; series: PlayoffMatchup[] }[];
  predicted_champion: string;
  champion_probability: number;
}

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

export const api = {
  async getTeams(): Promise<TeamMetrics[]> {
    const { data } = await client.get("/teams");
    return data;
  },
  async predictBracket(weights?: Partial<MetricWeights>): Promise<PlayoffBracket> {
    const { data } = await client.post("/bracket/predict", { weights: weights ?? null, season: "20252026" });
    return data;
  },
  async getSkaters(limit = 50) {
    const { data } = await client.get("/players/skaters", { params: { limit } });
    return data;
  },
  async getHistoricalChampions() {
    const { data } = await client.get("/historical/champions");
    return data;
  },
};
