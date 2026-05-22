"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, RotateCcw, Info } from "lucide-react";
import { MetricWeights } from "@/lib/api";
import { METRIC_META, cn } from "@/lib/utils";

const DEFAULT_WEIGHTS: MetricWeights = {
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

interface Props {
  weights: MetricWeights;
  enabled: Record<string, boolean>;
  onChange: (weights: MetricWeights, enabled: Record<string, boolean>) => void;
}

function MetricRow({
  metricKey,
  weight,
  isEnabled,
  onToggle,
  onWeight,
}: {
  metricKey: string;
  weight: number;
  isEnabled: boolean;
  onToggle: () => void;
  onWeight: (v: number) => void;
}) {
  const [showInfo, setShowInfo] = useState(false);
  const meta = METRIC_META[metricKey];

  return (
    <div className={cn("rounded-lg p-3 transition-all border", isEnabled ? "border-rink-border glass" : "border-transparent bg-rink-mid/40 opacity-50")}>
      <div className="flex items-center gap-3">
        {/* Toggle */}
        <button
          onClick={onToggle}
          className={cn(
            "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
            isEnabled ? "bg-ice-500" : "bg-slate-700"
          )}
        >
          <span className={cn("pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transition-transform", isEnabled ? "translate-x-4" : "translate-x-0")} />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-medium text-slate-200">{meta?.label ?? metricKey}</span>
            <button onClick={() => setShowInfo(!showInfo)} className="text-slate-500 hover:text-ice-400 transition-colors">
              <Info size={12} />
            </button>
          </div>
          <AnimatePresence>
            {showInfo && (
              <motion.p
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="text-xs text-slate-400 mt-1 overflow-hidden"
              >
                {meta?.description}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <span className="text-xs text-ice-400 font-mono w-8 text-right">{weight.toFixed(1)}×</span>
      </div>

      {isEnabled && (
        <div className="mt-2 px-12">
          <input
            type="range"
            min={0}
            max={2}
            step={0.1}
            value={weight}
            onChange={(e) => onWeight(parseFloat(e.target.value))}
            className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #0a84ff ${(weight / 2) * 100}%, #1e2d42 ${(weight / 2) * 100}%)`,
            }}
          />
          <div className="flex justify-between text-xs text-slate-600 mt-0.5">
            <span>Off</span>
            <span>Default</span>
            <span>2×</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function MetricControls({ weights, enabled, onChange }: Props) {
  const [open, setOpen] = useState(true);

  const handleToggle = (key: string) => {
    const next = { ...enabled, [key]: !enabled[key] };
    const nextWeights = { ...weights, [key]: next[key] ? DEFAULT_WEIGHTS[key as keyof MetricWeights] : 0 };
    onChange(nextWeights as MetricWeights, next);
  };

  const handleWeight = (key: string, val: number) => {
    onChange({ ...weights, [key]: val } as MetricWeights, enabled);
  };

  const reset = () => {
    const allEnabled = Object.fromEntries(Object.keys(DEFAULT_WEIGHTS).map((k) => [k, true]));
    onChange({ ...DEFAULT_WEIGHTS }, allEnabled);
  };

  return (
    <div className="glass rounded-xl border border-rink-border">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
      >
        <div>
          <span className="font-semibold text-white">Metric Weights</span>
          <span className="ml-2 text-xs text-slate-500">Toggle & adjust each metric's impact</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); reset(); }}
            className="p-1.5 rounded-md text-slate-500 hover:text-white hover:bg-rink-light transition-all"
            title="Reset to defaults"
          >
            <RotateCcw size={14} />
          </button>
          <ChevronDown size={16} className={cn("text-slate-400 transition-transform", open && "rotate-180")} />
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 grid gap-2">
              {Object.keys(DEFAULT_WEIGHTS).map((key) => (
                <MetricRow
                  key={key}
                  metricKey={key}
                  weight={weights[key as keyof MetricWeights]}
                  isEnabled={enabled[key] ?? true}
                  onToggle={() => handleToggle(key)}
                  onWeight={(v) => handleWeight(key, v)}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
