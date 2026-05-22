"use client";
import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Cell } from "recharts";
import { api, TeamMetrics } from "@/lib/api";
import { TeamCard } from "@/components/TeamCard";
import { CHAMPION_BENCHMARKS } from "@/lib/constants";
import { RefreshCw } from "lucide-react";

type SortKey = "prediction_score" | "goals_for_pg" | "save_pct" | "power_play_pct" | "penalty_kill_pct" | "cup_win_probability";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "prediction_score", label: "Prediction Score" },
  { key: "cup_win_probability", label: "Cup Win %" },
  { key: "goals_for_pg", label: "Goals For/G" },
  { key: "save_pct", label: "Save %" },
  { key: "power_play_pct", label: "PP%" },
  { key: "penalty_kill_pct", label: "PK%" },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass border border-rink-border rounded-lg px-3 py-2 text-sm">
      <p className="text-white font-bold">{label}</p>
      <p className="text-ice-400">{payload[0]?.value?.toFixed(1)}</p>
    </div>
  );
};

export default function TeamsPage() {
  const [teams, setTeams] = useState<TeamMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState<SortKey>("prediction_score");
  const [chartMetric, setChartMetric] = useState<keyof TeamMetrics>("save_pct");

  useEffect(() => {
    api.getTeams().then(setTeams).finally(() => setLoading(false));
  }, []);

  const sorted = [...teams].sort((a, b) => (b[sortKey] as number ?? 0) - (a[sortKey] as number ?? 0));
  const top16 = sorted.slice(0, 16);

  const chartData = sorted.slice(0, 20).map((t) => ({
    name: t.abbrev,
    value: (t[chartMetric] as number) ?? 0,
    score: t.prediction_score ?? 0,
  }));

  if (loading) {
    return (
      <div className="flex items-center justify-center py-40">
        <RefreshCw size={28} className="animate-spin text-ice-400" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-white mb-2">Team Analytics</h1>
      <p className="text-slate-400 mb-8">All 32 NHL teams ranked by playoff prediction score. Green bars meet the historical champion benchmark.</p>

      {/* Chart */}
      <div className="glass border border-rink-border rounded-2xl p-6 mb-8">
        <div className="flex flex-wrap gap-2 mb-4">
          {(["save_pct", "goals_for_pg", "goals_against_pg", "power_play_pct", "penalty_kill_pct", "prediction_score"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setChartMetric(k)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${chartMetric === k ? "bg-ice-600 text-white" : "bg-rink-light text-slate-400 hover:text-white"}`}
            >
              {k.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
            </button>
          ))}
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={chartData} margin={{ top: 0, right: 8, left: -20, bottom: 0 }}>
            <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            {CHAMPION_BENCHMARKS[chartMetric as string] && (
              <ReferenceLine
                y={CHAMPION_BENCHMARKS[chartMetric as string]}
                stroke="#fbbf24"
                strokeDasharray="4 4"
                label={{ value: "Champion avg", fill: "#fbbf24", fontSize: 10, position: "insideTopRight" }}
              />
            )}
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={
                    CHAMPION_BENCHMARKS[chartMetric as string]
                      ? entry.value >= CHAMPION_BENCHMARKS[chartMetric as string] ? "#10b981" : "#0a84ff"
                      : "#0a84ff"
                  }
                  opacity={0.85}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p className="text-xs text-yellow-500/70 text-center mt-1">— Yellow dashed line = historical Stanley Cup champion average</p>
      </div>

      {/* Sort controls */}
      <div className="flex flex-wrap gap-2 mb-6">
        <span className="text-sm text-slate-500 self-center mr-1">Sort by:</span>
        {SORT_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            onClick={() => setSortKey(opt.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${sortKey === opt.key ? "bg-ice-600 text-white" : "bg-rink-light text-slate-400 hover:text-white"}`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Team cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {sorted.map((team, i) => (
          <TeamCard key={team.team_id} team={team} rank={i + 1} />
        ))}
      </div>
    </div>
  );
}
