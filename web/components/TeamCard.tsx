"use client";
import Image from "next/image";
import { TeamMetrics } from "@/lib/api";
import { teamLogoUrl, cn } from "@/lib/utils";
import { CHAMPION_BENCHMARKS } from "@/lib/constants";

function StatBar({ value, benchmark, label, format }: { value: number; benchmark: number; label: string; format?: (n: number) => string }) {
  const fmt = format ?? ((n) => n.toFixed(2));
  const pct = Math.min(100, (value / (benchmark * 1.3)) * 100);
  const isGood = value >= benchmark;

  return (
    <div className="space-y-0.5">
      <div className="flex justify-between text-xs">
        <span className="text-slate-400">{label}</span>
        <span className={cn("font-mono font-medium", isGood ? "text-emerald-400" : "text-slate-300")}>
          {fmt(value)}
          {isGood && <span className="text-emerald-600 ml-1">✓</span>}
        </span>
      </div>
      <div className="h-1 bg-rink-border rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all", isGood ? "bg-emerald-500" : "bg-ice-600")}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-slate-600">Champion avg: {fmt(benchmark)}</p>
    </div>
  );
}

export function TeamCard({ team, rank }: { team: TeamMetrics; rank: number }) {
  const isContender = (team.prediction_score ?? 0) >= 60;

  return (
    <div className={cn(
      "glass ice-hover rounded-xl border p-4 transition-all",
      isContender ? "border-ice-600/40" : "border-rink-border"
    )}>
      <div className="flex items-start gap-3 mb-4">
        <span className="text-2xl font-bold text-slate-600 font-mono w-6 text-center">{rank}</span>
        <div className="w-10 h-10 relative flex-shrink-0">
          <Image
            src={teamLogoUrl(team.abbrev)}
            alt={team.abbrev}
            fill
            className="object-contain"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-white leading-tight">{team.team_name}</p>
          <p className="text-xs text-slate-400">{team.wins}W–{team.losses}L · {team.points} pts</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-ice-400">{team.prediction_score?.toFixed(0)}</p>
          <p className="text-xs text-slate-500">score</p>
        </div>
      </div>

      <div className="space-y-2.5">
        <StatBar value={team.goals_for_pg} benchmark={CHAMPION_BENCHMARKS.goals_for_pg} label="Goals For/G" />
        <StatBar value={team.save_pct} benchmark={CHAMPION_BENCHMARKS.save_pct} label="Save %" format={(n) => n.toFixed(3)} />
        <StatBar value={team.power_play_pct} benchmark={CHAMPION_BENCHMARKS.power_play_pct} label="PP%" format={(n) => n.toFixed(1) + "%"} />
        <StatBar value={team.penalty_kill_pct} benchmark={CHAMPION_BENCHMARKS.penalty_kill_pct} label="PK%" format={(n) => n.toFixed(1) + "%"} />
      </div>

      {isContender && (
        <div className="mt-3 px-2 py-1 rounded-md bg-ice-600/15 border border-ice-600/20 text-center">
          <span className="text-xs text-ice-400 font-medium">Cup Contender · {team.cup_win_probability?.toFixed(1)}% win probability</span>
        </div>
      )}
    </div>
  );
}
