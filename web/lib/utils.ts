import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function fmtPct(n: number, decimals = 1) {
  return `${n.toFixed(decimals)}%`;
}

export function fmtDecimal(n: number, decimals = 3) {
  return n.toFixed(decimals);
}

export function probabilityColor(prob: number): string {
  if (prob >= 65) return "text-emerald-400";
  if (prob >= 50) return "text-ice-400";
  if (prob >= 35) return "text-yellow-400";
  return "text-red-400";
}

export function teamLogoUrl(abbrev: string): string {
  return `https://assets.nhle.com/logos/nhl/svg/${abbrev}_light.svg`;
}

// Metric display names and descriptions
export const METRIC_META: Record<string, { label: string; description: string; unit: string }> = {
  goals_for_pg: {
    label: "Goals For/Game",
    description: "Average goals scored per game. Cup winners average 3.28 GF/G.",
    unit: "",
  },
  goals_against_pg: {
    label: "Goals Against/Game",
    description: "Average goals allowed per game (lower is better). Cup winners average 2.48 GA/G.",
    unit: "",
  },
  power_play_pct: {
    label: "Power Play %",
    description: "Goals scored per power play opportunity. Averages 21.4% for Cup winners.",
    unit: "%",
  },
  penalty_kill_pct: {
    label: "Penalty Kill %",
    description: "Percentage of opponent power plays killed. Cup winners average 82.1%.",
    unit: "%",
  },
  save_pct: {
    label: "Save %",
    description: "Goalie save percentage — single strongest predictor of playoff success. Cup winners average .914.",
    unit: "",
  },
  corsi_for_pct: {
    label: "Corsi For %",
    description: "Shot attempt share at even strength. Teams above 51% control play. Cup winners average 51.8%.",
    unit: "%",
  },
  fenwick_for_pct: {
    label: "Fenwick For %",
    description: "Unblocked shot attempt share. Correlates with sustained offensive pressure.",
    unit: "%",
  },
  pdo: {
    label: "PDO",
    description: "SV% + SH% × 1000. Teams near 100 are sustainable; above 102 may regress.",
    unit: "",
  },
  top_line_scoring: {
    label: "Top Line Scoring",
    description: "Production weight for top-6 forwards. Elite scorers are disproportionately impactful in playoffs.",
    unit: "",
  },
  goalie_quality: {
    label: "Goalie Quality",
    description: "Amplifies goalie metrics. The most important position in playoff hockey.",
    unit: "",
  },
  playoff_experience: {
    label: "Playoff Experience",
    description: "Prior playoff rounds played. Experience reduces pressure mistakes in close games.",
    unit: "",
  },
};
