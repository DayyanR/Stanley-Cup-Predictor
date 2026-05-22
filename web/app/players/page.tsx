"use client";
import { useEffect, useState } from "react";
import { api, PlayerMetrics, GoalieMetrics } from "@/lib/api";
import { RefreshCw, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

type Tab = "skaters" | "goalies";

function DeclineBadge({ factor }: { factor: number | null }) {
  if (!factor) return null;
  const pct = Math.round((1 - factor) * 100);
  if (pct <= 0) return <span className="text-xs text-emerald-400 flex items-center gap-0.5"><TrendingUp size={11} /> Peak</span>;
  return <span className="text-xs text-orange-400 flex items-center gap-0.5"><TrendingDown size={11} /> -{pct}%</span>;
}

function SkaterRow({ player, rank }: { player: PlayerMetrics; rank: number }) {
  return (
    <tr className="border-t border-rink-border hover:bg-rink-light/50 transition-colors">
      <td className="py-2.5 px-3 text-slate-500 text-sm font-mono">{rank}</td>
      <td className="py-2.5 px-3">
        <p className="text-sm font-medium text-white">{player.player_name}</p>
        <p className="text-xs text-slate-500">{player.team_abbrev} · {player.position}</p>
      </td>
      <td className="py-2.5 px-3 text-right text-sm text-slate-300 font-mono">{player.age}</td>
      <td className="py-2.5 px-3 text-right text-sm text-white font-mono font-bold">{player.points}</td>
      <td className="py-2.5 px-3 text-right text-sm text-slate-300 font-mono">{player.goals}</td>
      <td className="py-2.5 px-3 text-right text-sm text-slate-300 font-mono">{player.assists}</td>
      <td className="py-2.5 px-3 text-right text-sm text-ice-400 font-mono">{player.points_pg.toFixed(2)}</td>
      <td className="py-2.5 px-3 text-right text-sm font-mono">{player.plus_minus > 0 ? `+${player.plus_minus}` : player.plus_minus}</td>
      <td className="py-2.5 px-3 text-right">
        <DeclineBadge factor={player.decline_factor} />
      </td>
      <td className="py-2.5 px-3 text-right text-sm text-emerald-400 font-mono">{player.projected_points?.toFixed(0)}</td>
    </tr>
  );
}

function GoalieRow({ goalie, rank }: { goalie: GoalieMetrics; rank: number }) {
  return (
    <tr className="border-t border-rink-border hover:bg-rink-light/50 transition-colors">
      <td className="py-2.5 px-3 text-slate-500 text-sm font-mono">{rank}</td>
      <td className="py-2.5 px-3">
        <p className="text-sm font-medium text-white">{goalie.player_name}</p>
        <p className="text-xs text-slate-500">{goalie.team_abbrev}</p>
      </td>
      <td className="py-2.5 px-3 text-right text-sm text-slate-300 font-mono">{goalie.age}</td>
      <td className="py-2.5 px-3 text-right text-sm text-white font-mono font-bold">{goalie.save_pct.toFixed(3)}</td>
      <td className="py-2.5 px-3 text-right text-sm text-slate-300 font-mono">{goalie.goals_against_avg.toFixed(2)}</td>
      <td className="py-2.5 px-3 text-right text-sm text-slate-300 font-mono">{goalie.wins}</td>
      <td className="py-2.5 px-3 text-right text-sm text-slate-300 font-mono">{goalie.shutouts}</td>
      <td className="py-2.5 px-3 text-right">
        <DeclineBadge factor={goalie.decline_factor} />
      </td>
      <td className="py-2.5 px-3 text-right text-sm text-emerald-400 font-mono">{goalie.projected_save_pct?.toFixed(3)}</td>
    </tr>
  );
}

const ScatterTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div className="glass border border-rink-border rounded-lg px-3 py-2 text-xs">
      <p className="text-white font-bold">{d?.name}</p>
      <p className="text-slate-400">Age: {d?.age} · P/G: {d?.ppg?.toFixed(2)} · Proj: {d?.proj?.toFixed(0)}</p>
    </div>
  );
};

export default function PlayersPage() {
  const [tab, setTab] = useState<Tab>("skaters");
  const [skaters, setSkaters] = useState<PlayerMetrics[]>([]);
  const [goalies, setGoalies] = useState<GoalieMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    Promise.all([api.getSkaters(), api.getGoalies()])
      .then(([s, g]) => { setSkaters(s); setGoalies(g); })
      .finally(() => setLoading(false));
  }, []);

  const filteredSkaters = skaters.filter((p) =>
    p.player_name.toLowerCase().includes(search.toLowerCase()) ||
    p.team_abbrev.toLowerCase().includes(search.toLowerCase())
  );

  const filteredGoalies = goalies.filter((g) =>
    g.player_name.toLowerCase().includes(search.toLowerCase()) ||
    g.team_abbrev.toLowerCase().includes(search.toLowerCase())
  );

  const scatterData = skaters.slice(0, 80).map((p) => ({
    name: p.player_name,
    age: p.age,
    ppg: p.points_pg,
    proj: p.projected_points ?? 0,
    size: p.points,
  }));

  if (loading) return (
    <div className="flex items-center justify-center py-40">
      <RefreshCw size={28} className="animate-spin text-ice-400" />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-white mb-2">Player Analytics</h1>
      <p className="text-slate-400 mb-8">
        Performance projections use age-based decline curves — skaters peak at 27, goalies at 29.
      </p>

      {/* Scatter: age vs PPG */}
      <div className="glass border border-rink-border rounded-2xl p-6 mb-8">
        <h2 className="text-sm font-semibold text-slate-300 mb-4">Age vs. Points/Game — Top 80 Skaters</h2>
        <ResponsiveContainer width="100%" height={220}>
          <ScatterChart margin={{ top: 8, right: 16, bottom: 8, left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2d42" />
            <XAxis dataKey="age" name="Age" type="number" domain={[18, 42]} tick={{ fill: "#64748b", fontSize: 11 }} label={{ value: "Age", fill: "#64748b", fontSize: 11, position: "insideBottom", offset: -4 }} />
            <YAxis dataKey="ppg" name="P/G" tick={{ fill: "#64748b", fontSize: 11 }} />
            <ZAxis dataKey="size" range={[40, 300]} />
            <Tooltip content={<ScatterTooltip />} />
            <Scatter data={scatterData} fill="#0a84ff" opacity={0.7} />
          </ScatterChart>
        </ResponsiveContainer>
        <p className="text-xs text-slate-600 text-center mt-2">Bubble size = total points · Decline curve applied to projections</p>
      </div>

      {/* Tabs + search */}
      <div className="flex flex-wrap items-center gap-4 mb-4">
        <div className="flex gap-1 p-1 bg-rink-mid rounded-lg">
          {(["skaters", "goalies"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn("px-4 py-1.5 rounded-md text-sm font-medium transition-all capitalize", tab === t ? "bg-ice-600 text-white" : "text-slate-400 hover:text-white")}
            >
              {t}
            </button>
          ))}
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search player or team…"
          className="flex-1 max-w-xs px-3 py-1.5 rounded-lg bg-rink-light border border-rink-border text-sm text-white placeholder-slate-500 focus:outline-none focus:border-ice-500"
        />
        <span className="text-xs text-slate-500">
          {tab === "skaters" ? filteredSkaters.length : filteredGoalies.length} players
        </span>
      </div>

      {/* Table */}
      <div className="glass border border-rink-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          {tab === "skaters" ? (
            <table className="w-full">
              <thead>
                <tr className="text-xs text-slate-500 uppercase tracking-wider bg-rink-mid">
                  <th className="py-2.5 px-3 text-left">#</th>
                  <th className="py-2.5 px-3 text-left">Player</th>
                  <th className="py-2.5 px-3 text-right">Age</th>
                  <th className="py-2.5 px-3 text-right">PTS</th>
                  <th className="py-2.5 px-3 text-right">G</th>
                  <th className="py-2.5 px-3 text-right">A</th>
                  <th className="py-2.5 px-3 text-right">P/G</th>
                  <th className="py-2.5 px-3 text-right">+/-</th>
                  <th className="py-2.5 px-3 text-right">Decline</th>
                  <th className="py-2.5 px-3 text-right">Proj PTS</th>
                </tr>
              </thead>
              <tbody>
                {filteredSkaters.map((p, i) => <SkaterRow key={p.player_id} player={p} rank={i + 1} />)}
              </tbody>
            </table>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-xs text-slate-500 uppercase tracking-wider bg-rink-mid">
                  <th className="py-2.5 px-3 text-left">#</th>
                  <th className="py-2.5 px-3 text-left">Goalie</th>
                  <th className="py-2.5 px-3 text-right">Age</th>
                  <th className="py-2.5 px-3 text-right">SV%</th>
                  <th className="py-2.5 px-3 text-right">GAA</th>
                  <th className="py-2.5 px-3 text-right">W</th>
                  <th className="py-2.5 px-3 text-right">SO</th>
                  <th className="py-2.5 px-3 text-right">Decline</th>
                  <th className="py-2.5 px-3 text-right">Proj SV%</th>
                </tr>
              </thead>
              <tbody>
                {filteredGoalies.map((g, i) => <GoalieRow key={g.player_id} goalie={g} rank={i + 1} />)}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
