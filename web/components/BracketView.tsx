"use client";
import { motion } from "framer-motion";
import { Trophy, Swords, ChevronRight } from "lucide-react";
import { PlayoffBracket, PlayoffMatchup } from "@/lib/api";
import { cn, teamLogoUrl } from "@/lib/utils";
import Image from "next/image";
import { useState } from "react";

function SeriesCard({ matchup, onClick }: { matchup: PlayoffMatchup; onClick: () => void }) {
  const aWins = matchup.predicted_winner === matchup.team_a.abbrev;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      onClick={onClick}
      className="glass ice-hover rounded-xl border border-rink-border cursor-pointer overflow-hidden w-52"
    >
      {/* Team A */}
      <div className={cn("flex items-center gap-2 px-3 py-2.5", aWins && "bg-ice-600/15 border-l-2 border-ice-400")}>
        <div className="w-7 h-7 relative flex-shrink-0">
          <Image
            src={teamLogoUrl(matchup.team_a.abbrev)}
            alt={matchup.team_a.abbrev}
            fill
            className="object-contain"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        </div>
        <span className={cn("text-sm font-semibold flex-1", aWins ? "text-white" : "text-slate-400")}>
          {matchup.team_a.abbrev}
        </span>
        <span className={cn("text-xs font-mono", aWins ? "text-ice-400" : "text-slate-500")}>
          {matchup.team_a_win_prob.toFixed(0)}%
        </span>
      </div>

      {/* Divider */}
      <div className="flex items-center gap-2 px-3 py-1">
        <div className="flex-1 h-px bg-rink-border" />
        <Swords size={10} className="text-slate-600" />
        <div className="flex-1 h-px bg-rink-border" />
      </div>

      {/* Team B */}
      <div className={cn("flex items-center gap-2 px-3 py-2.5", !aWins && "bg-ice-600/15 border-l-2 border-ice-400")}>
        <div className="w-7 h-7 relative flex-shrink-0">
          <Image
            src={teamLogoUrl(matchup.team_b.abbrev)}
            alt={matchup.team_b.abbrev}
            fill
            className="object-contain"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        </div>
        <span className={cn("text-sm font-semibold flex-1", !aWins ? "text-white" : "text-slate-400")}>
          {matchup.team_b.abbrev}
        </span>
        <span className={cn("text-xs font-mono", !aWins ? "text-ice-400" : "text-slate-500")}>
          {matchup.team_b_win_prob.toFixed(0)}%
        </span>
      </div>

      {/* Footer */}
      <div className="px-3 py-1.5 bg-rink-mid/60 flex justify-between items-center">
        <span className="text-xs text-slate-500">In {matchup.predicted_games}</span>
        <span className="text-xs text-ice-400 font-medium">{matchup.predicted_winner} wins</span>
      </div>
    </motion.div>
  );
}

function SeriesDetailModal({ matchup, onClose }: { matchup: PlayoffMatchup; onClose: () => void }) {
  const aWins = matchup.predicted_winner === matchup.team_a.abbrev;
  const winner = aWins ? matchup.team_a : matchup.team_b;
  const loser = aWins ? matchup.team_b : matchup.team_a;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="glass border border-ice-600/40 rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-bold text-lg text-white mb-4">
          {matchup.team_a.abbrev} vs {matchup.team_b.abbrev}
        </h3>

        {/* Win probability bar */}
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-1">
            <span className={aWins ? "text-ice-400 font-bold" : "text-slate-400"}>{matchup.team_a.abbrev} {matchup.team_a_win_prob.toFixed(0)}%</span>
            <span className={!aWins ? "text-ice-400 font-bold" : "text-slate-400"}>{matchup.team_b.abbrev} {matchup.team_b_win_prob.toFixed(0)}%</span>
          </div>
          <div className="h-3 rounded-full bg-rink-border overflow-hidden flex">
            <div className="bg-ice-500 h-full transition-all" style={{ width: `${matchup.team_a_win_prob}%` }} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          {[matchup.team_a, matchup.team_b].map((team, i) => (
            <div key={i} className="rounded-lg bg-rink-mid p-3">
              <p className="text-xs text-slate-500 mb-2 font-medium">{team.team_name}</p>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between"><span className="text-slate-400">Score</span><span className="text-white font-mono">{team.prediction_score?.toFixed(1)}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">GF/G</span><span className="text-white font-mono">{team.goals_for_pg.toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">SV%</span><span className="text-white font-mono">{team.save_pct.toFixed(3)}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">PP%</span><span className="text-white font-mono">{team.power_play_pct.toFixed(1)}%</span></div>
                <div className="flex justify-between"><span className="text-slate-400">PK%</span><span className="text-white font-mono">{team.penalty_kill_pct.toFixed(1)}%</span></div>
              </div>
            </div>
          ))}
        </div>

        {matchup.key_factors.length > 0 && (
          <div className="rounded-lg bg-ice-600/10 border border-ice-600/20 p-3 mb-4">
            <p className="text-xs font-semibold text-ice-400 mb-2">Key Deciding Factors</p>
            <ul className="space-y-1">
              {matchup.key_factors.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                  <ChevronRight size={12} className="text-ice-400 mt-0.5 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex justify-between items-center">
          <span className="text-sm text-slate-400">Predicted series length: <span className="text-white font-bold">{matchup.predicted_games} games</span></span>
          <button onClick={onClose} className="px-3 py-1.5 rounded-md bg-ice-600 text-white text-sm font-medium hover:bg-ice-500 transition-colors">
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
}

interface Props {
  bracket: PlayoffBracket;
}

export function BracketView({ bracket }: Props) {
  const [selected, setSelected] = useState<PlayoffMatchup | null>(null);

  const rounds = bracket.rounds.slice(0, 3); // Conference rounds
  const final = bracket.rounds.find((r) => r.round_number === 4);

  return (
    <div className="space-y-8">
      {/* Champion banner */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-gold-500/40 bg-gradient-to-r from-gold-600/10 via-gold-500/5 to-gold-600/10 p-6 flex items-center gap-4"
      >
        <Trophy size={40} className="text-gold-400 shrink-0" />
        <div>
          <p className="text-sm text-gold-400/80 font-medium">2026 Predicted Stanley Cup Champion</p>
          <p className="text-3xl font-bold text-gold-400">{bracket.predicted_champion}</p>
          <p className="text-sm text-slate-400 mt-0.5">
            {bracket.champion_probability.toFixed(1)}% win probability
          </p>
        </div>
      </motion.div>

      {/* Round-by-round bracket */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-8 min-w-max">
          {rounds.map((round) => (
            <div key={round.round_number} className="flex flex-col">
              <h3 className="text-sm font-semibold text-slate-400 mb-4 text-center uppercase tracking-wider">
                {round.round_name}
              </h3>
              <div className="flex flex-col gap-6 justify-around flex-1">
                {round.series.map((matchup) => (
                  <SeriesCard key={matchup.series_id} matchup={matchup} onClick={() => setSelected(matchup)} />
                ))}
              </div>
            </div>
          ))}

          {/* Cup Final */}
          {final && final.series[0] && (
            <div className="flex flex-col">
              <h3 className="text-sm font-semibold text-gold-400 mb-4 text-center uppercase tracking-wider">
                Stanley Cup Final
              </h3>
              <div className="flex flex-col justify-center flex-1">
                <SeriesCard matchup={final.series[0]} onClick={() => setSelected(final.series[0])} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Series detail modal */}
      {selected && <SeriesDetailModal matchup={selected} onClose={() => setSelected(null)} />}

      <p className="text-xs text-slate-600 text-center">Click any series card for full breakdown · Adjust metric weights to see how predictions change</p>
    </div>
  );
}
