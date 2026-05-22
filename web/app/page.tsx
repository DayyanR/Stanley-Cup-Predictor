"use client";
import { useEffect, useState, useCallback } from "react";
import { RefreshCw, AlertCircle } from "lucide-react";
import { MetricControls } from "@/components/MetricControls";
import { BracketView } from "@/components/BracketView";
import { api, MetricWeights, PlayoffBracket } from "@/lib/api";
import { DEFAULT_WEIGHTS } from "@/lib/constants";

const DEFAULT_ENABLED = Object.fromEntries(Object.keys(DEFAULT_WEIGHTS).map((k) => [k, true]));

export default function Home() {
  const [weights, setWeights] = useState<MetricWeights>(DEFAULT_WEIGHTS as MetricWeights);
  const [enabled, setEnabled] = useState<Record<string, boolean>>(DEFAULT_ENABLED);
  const [bracket, setBracket] = useState<PlayoffBracket | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBracket = useCallback(async (w: MetricWeights) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.predictBracket(w);
      setBracket(data);
    } catch (e: any) {
      setError(e?.response?.data?.detail || "Failed to connect to backend. Make sure the Python server is running on port 8000.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBracket(weights);
  }, []);  // initial load only

  const handleMetricChange = (w: MetricWeights, en: Record<string, boolean>) => {
    setWeights(w);
    setEnabled(en);
  };

  const handleRecalculate = () => fetchBracket(weights);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">
          2026 Stanley Cup <span className="text-ice-400">Bracket Predictor</span>
        </h1>
        <p className="text-slate-400 max-w-2xl">
          Powered by historical champion analysis across 45+ seasons. Toggle metrics below to see how each factor shifts the predicted outcome.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr] gap-6">
        {/* Sidebar: metric controls */}
        <div className="space-y-4">
          <MetricControls weights={weights} enabled={enabled} onChange={handleMetricChange} />
          <button
            onClick={handleRecalculate}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-ice-600 hover:bg-ice-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold transition-all"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            {loading ? "Calculating…" : "Recalculate Bracket"}
          </button>
        </div>

        {/* Main: bracket */}
        <div>
          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-start gap-3 mb-6">
              <AlertCircle size={18} className="text-red-400 shrink-0 mt-0.5" />
              <p className="text-sm text-red-300">{error}</p>
            </div>
          )}

          {loading && !bracket && (
            <div className="flex items-center justify-center py-32">
              <div className="text-center">
                <RefreshCw size={32} className="animate-spin text-ice-400 mx-auto mb-3" />
                <p className="text-slate-400">Analyzing playoff teams…</p>
              </div>
            </div>
          )}

          {bracket && <BracketView bracket={bracket} />}
        </div>
      </div>
    </div>
  );
}
