"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { CHAMPION_BENCHMARKS } from "@/lib/constants";
import { RefreshCw, Trophy } from "lucide-react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
} from "recharts";

const DYNASTIES: Record<string, string[]> = {
  "Edmonton Oilers (1984–1990)": ["Edmonton Oilers"],
  "New York Islanders (1980–1983)": ["New York Islanders"],
  "Pittsburgh Penguins (1991–1992, 2009, 2016–2017)": ["Pittsburgh Penguins"],
  "Detroit Red Wings (1997–1998, 2002, 2008)": ["Detroit Red Wings"],
  "Chicago Blackhawks (2010, 2013, 2015)": ["Chicago Blackhawks"],
  "Tampa Bay Lightning (2020–2021)": ["Tampa Bay Lightning"],
};

const RADAR_DATA = [
  { metric: "GF/G", value: (CHAMPION_BENCHMARKS.goals_for_pg / 4.5) * 100 },
  { metric: "PP%", value: (CHAMPION_BENCHMARKS.power_play_pct / 30) * 100 },
  { metric: "PK%", value: ((CHAMPION_BENCHMARKS.penalty_kill_pct - 70) / 30) * 100 },
  { metric: "SV%", value: ((CHAMPION_BENCHMARKS.save_pct - 0.88) / 0.06) * 100 },
  { metric: "Corsi", value: ((CHAMPION_BENCHMARKS.corsi_for_pct - 45) / 15) * 100 },
  { metric: "PDO", value: ((CHAMPION_BENCHMARKS.pdo - 98) / 6) * 100 },
];

const WIN_TOTALS: { name: string; wins: number; color: string }[] = [
  { name: "EDM", wins: 5, color: "#f97316" },
  { name: "NYI", wins: 4, color: "#3b82f6" },
  { name: "MTL", wins: 24, color: "#ef4444" },
  { name: "TOR", wins: 13, color: "#3b82f6" },
  { name: "DET", wins: 11, color: "#ef4444" },
  { name: "BOS", wins: 6, color: "#f59e0b" },
  { name: "CHI", wins: 6, color: "#ef4444" },
  { name: "PIT", wins: 5, color: "#f59e0b" },
  { name: "NYR", wins: 4, color: "#3b82f6" },
  { name: "NJD", wins: 3, color: "#10b981" },
].sort((a, b) => b.wins - a.wins);

const BenchmarkTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass border border-rink-border rounded-lg px-3 py-2 text-xs">
      <p className="text-white font-bold">{label}</p>
      <p className="text-ice-400">{payload[0]?.value} Cup wins</p>
    </div>
  );
};

export default function HistoricalPage() {
  const [champions, setChampions] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getHistoricalChampions()
      .then((d) => setChampions(d.champions))
      .finally(() => setLoading(false));
  }, []);

  const years = Object.keys(champions).map(Number).sort((a, b) => b - a);

  if (loading) return (
    <div className="flex items-center justify-center py-40">
      <RefreshCw size={28} className="animate-spin text-ice-400" />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-white mb-2">Historical Analysis</h1>
      <p className="text-slate-400 mb-8">
        45+ years of Stanley Cup champions. These metrics define what it takes to win.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Radar: champion DNA */}
        <div className="glass border border-rink-border rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-1">Champion DNA Profile</h2>
          <p className="text-xs text-slate-500 mb-4">Average metrics of all Cup winners, normalized vs. league baseline</p>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={RADAR_DATA} cx="50%" cy="50%" outerRadius="75%">
              <PolarGrid stroke="#1e2d42" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: "#94a3b8", fontSize: 12 }} />
              <Radar name="Champions" dataKey="value" stroke="#0a84ff" fill="#0a84ff" fillOpacity={0.25} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Bar: most wins by franchise */}
        <div className="glass border border-rink-border rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-1">All-Time Cup Wins by Franchise</h2>
          <p className="text-xs text-slate-500 mb-4">Historical champions since 1917</p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={WIN_TOTALS} layout="vertical" margin={{ left: 8, right: 16 }}>
              <XAxis type="number" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} width={30} />
              <Tooltip content={<BenchmarkTooltip />} />
              <Bar dataKey="wins" radius={[0, 4, 4, 0]}>
                {WIN_TOTALS.map((entry, i) => (
                  <Cell key={i} fill={entry.color} opacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Key benchmarks */}
      <div className="glass border border-rink-border rounded-2xl p-6 mb-8">
        <h2 className="font-semibold text-white mb-4">Stanley Cup Champion Benchmarks</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {Object.entries(CHAMPION_BENCHMARKS).map(([key, val]) => (
            <div key={key} className="bg-rink-mid rounded-xl p-3 text-center">
              <p className="text-xs text-slate-500 mb-1">{key.replace(/_/g, " ").toUpperCase()}</p>
              <p className="text-xl font-bold text-ice-400 font-mono">
                {key.includes("pct") ? `${val.toFixed(1)}%` : val.toFixed(key === "save_pct" ? 3 : key === "pdo" ? 1 : 2)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Year-by-year champions */}
      <div className="glass border border-rink-border rounded-2xl p-6">
        <h2 className="font-semibold text-white mb-4">Year-by-Year Champions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
          {years.map((year) => (
            <div key={year} className="flex items-center gap-2 bg-rink-mid rounded-lg px-3 py-2">
              <Trophy size={12} className="text-gold-400 shrink-0" />
              <div>
                <p className="text-xs text-slate-400 font-mono">{year}</p>
                <p className="text-xs font-medium text-white leading-tight">{champions[year]}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dynasty blocks */}
      <div className="mt-8">
        <h2 className="font-semibold text-white mb-4">Notable Dynasties</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(DYNASTIES).map(([title]) => (
            <div key={title} className="glass border border-gold-500/20 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <Trophy size={14} className="text-gold-400" />
                <span className="text-sm font-medium text-white">{title.split("(")[0].trim()}</span>
              </div>
              <p className="text-xs text-slate-400">{title.match(/\((.+)\)/)?.[1]}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
