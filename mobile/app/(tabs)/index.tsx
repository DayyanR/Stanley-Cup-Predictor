import { useEffect, useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, ActivityIndicator,
  StyleSheet, Switch, Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { api, PlayoffBracket, PlayoffMatchup, MetricWeights } from "@/lib/api";

const W = Dimensions.get("window").width;

const DEFAULT_WEIGHTS: MetricWeights = {
  goals_for_pg: 1.0, goals_against_pg: 1.0, power_play_pct: 1.0,
  penalty_kill_pct: 1.0, save_pct: 1.0, corsi_for_pct: 1.0,
  fenwick_for_pct: 0.8, pdo: 0.6, top_line_scoring: 1.0,
  goalie_quality: 1.2, playoff_experience: 0.7,
};

const METRIC_LABELS: Record<keyof MetricWeights, string> = {
  goals_for_pg: "Goals For/G", goals_against_pg: "Goals Against/G",
  power_play_pct: "Power Play %", penalty_kill_pct: "Penalty Kill %",
  save_pct: "Save %", corsi_for_pct: "Corsi For %",
  fenwick_for_pct: "Fenwick For %", pdo: "PDO",
  top_line_scoring: "Top Line Scoring", goalie_quality: "Goalie Quality",
  playoff_experience: "Playoff Experience",
};

function SeriesCard({ matchup, onPress }: { matchup: PlayoffMatchup; onPress: () => void }) {
  const aWins = matchup.predicted_winner === matchup.team_a.abbrev;
  return (
    <TouchableOpacity style={styles.seriesCard} onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.teamRow, aWins && styles.winnerRow]}>
        <Text style={[styles.teamAbbrev, aWins ? styles.winnerText : styles.loserText]}>{matchup.team_a.abbrev}</Text>
        <Text style={[styles.probText, aWins && styles.winnerProb]}>{matchup.team_a_win_prob.toFixed(0)}%</Text>
      </View>
      <View style={styles.vsDivider}><Text style={styles.vsText}>VS</Text></View>
      <View style={[styles.teamRow, !aWins && styles.winnerRow]}>
        <Text style={[styles.teamAbbrev, !aWins ? styles.winnerText : styles.loserText]}>{matchup.team_b.abbrev}</Text>
        <Text style={[styles.probText, !aWins && styles.winnerProb]}>{matchup.team_b_win_prob.toFixed(0)}%</Text>
      </View>
      <View style={styles.seriesFooter}>
        <Text style={styles.seriesNote}>In {matchup.predicted_games}</Text>
      </View>
    </TouchableOpacity>
  );
}

function SeriesModal({ matchup, onClose }: { matchup: PlayoffMatchup; onClose: () => void }) {
  return (
    <TouchableOpacity style={styles.modalOverlay} onPress={onClose} activeOpacity={1}>
      <TouchableOpacity style={styles.modalCard} activeOpacity={1} onPress={() => {}}>
        <Text style={styles.modalTitle}>{matchup.team_a.abbrev} vs {matchup.team_b.abbrev}</Text>

        <View style={styles.probBar}>
          <View style={[styles.probFill, { width: `${matchup.team_a_win_prob}%` as any }]} />
        </View>
        <View style={styles.probLabels}>
          <Text style={styles.probLabel}>{matchup.team_a.abbrev} {matchup.team_a_win_prob.toFixed(0)}%</Text>
          <Text style={styles.probLabel}>{matchup.team_b.abbrev} {matchup.team_b_win_prob.toFixed(0)}%</Text>
        </View>

        <Text style={styles.sectionLabel}>Key Factors</Text>
        {matchup.key_factors.map((f, i) => (
          <Text key={i} style={styles.factorText}>• {f}</Text>
        ))}

        <Text style={styles.seriesNote}>Predicted series length: {matchup.predicted_games} games</Text>

        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
          <Text style={styles.closeBtnText}>Close</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

export default function BracketTab() {
  const [bracket, setBracket] = useState<PlayoffBracket | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [weights, setWeights] = useState<MetricWeights>({ ...DEFAULT_WEIGHTS });
  const [enabled, setEnabled] = useState<Record<string, boolean>>(
    Object.fromEntries(Object.keys(DEFAULT_WEIGHTS).map((k) => [k, true]))
  );
  const [showControls, setShowControls] = useState(false);
  const [selectedMatchup, setSelectedMatchup] = useState<PlayoffMatchup | null>(null);

  const fetch = async (w: MetricWeights) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.predictBracket(w);
      setBracket(data);
    } catch {
      setError("Cannot connect to backend. Make sure the Python server is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(weights); }, []);

  const toggleMetric = (key: string) => {
    const next = { ...enabled, [key]: !enabled[key] };
    const nextW = { ...weights, [key as keyof MetricWeights]: next[key] ? DEFAULT_WEIGHTS[key as keyof MetricWeights] : 0 };
    setEnabled(next);
    setWeights(nextW as MetricWeights);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {bracket && (
          <LinearGradient colors={["#1a1200", "#0a0e1a"]} style={styles.championBanner}>
            <Text style={styles.trophyIcon}>🏆</Text>
            <View>
              <Text style={styles.championLabel}>2026 Predicted Champion</Text>
              <Text style={styles.championName}>{bracket.predicted_champion}</Text>
              <Text style={styles.championProb}>{bracket.champion_probability.toFixed(1)}% probability</Text>
            </View>
          </LinearGradient>
        )}

        {error && <Text style={styles.errorText}>{error}</Text>}

        {/* Metric controls toggle */}
        <TouchableOpacity style={styles.controlsToggle} onPress={() => setShowControls(!showControls)}>
          <Text style={styles.controlsToggleText}>{showControls ? "Hide" : "Show"} Metric Controls</Text>
        </TouchableOpacity>

        {showControls && (
          <View style={styles.controlsPanel}>
            {(Object.keys(DEFAULT_WEIGHTS) as (keyof MetricWeights)[]).map((key) => (
              <View key={key} style={styles.metricRow}>
                <Switch
                  value={enabled[key]}
                  onValueChange={() => toggleMetric(key)}
                  trackColor={{ false: "#1e2d42", true: "#0a84ff" }}
                  thumbColor="#fff"
                />
                <Text style={styles.metricLabel}>{METRIC_LABELS[key]}</Text>
                <Text style={styles.metricWeight}>{weights[key].toFixed(1)}×</Text>
              </View>
            ))}
            <TouchableOpacity
              style={styles.recalcBtn}
              onPress={() => { setShowControls(false); fetch(weights); }}
            >
              <Text style={styles.recalcBtnText}>Recalculate Bracket</Text>
            </TouchableOpacity>
          </View>
        )}

        {loading && (
          <View style={styles.loadingWrap}>
            <ActivityIndicator color="#0a84ff" size="large" />
            <Text style={styles.loadingText}>Analyzing playoff teams…</Text>
          </View>
        )}

        {bracket && !loading && bracket.rounds.map((round) => (
          <View key={round.round_number} style={styles.roundSection}>
            <Text style={[styles.roundTitle, round.round_number === 4 && styles.finalTitle]}>
              {round.round_name}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.seriesRow}>
                {round.series.map((matchup) => (
                  <SeriesCard
                    key={matchup.series_id}
                    matchup={matchup}
                    onPress={() => setSelectedMatchup(matchup)}
                  />
                ))}
              </View>
            </ScrollView>
          </View>
        ))}
      </ScrollView>

      {selectedMatchup && (
        <SeriesModal matchup={selectedMatchup} onClose={() => setSelectedMatchup(null)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0a0e1a" },
  scroll: { padding: 16, paddingBottom: 40 },
  championBanner: { borderRadius: 16, padding: 20, flexDirection: "row", alignItems: "center", gap: 16, marginBottom: 16 },
  trophyIcon: { fontSize: 40 },
  championLabel: { color: "#d97706", fontSize: 12, fontWeight: "600" },
  championName: { color: "#fbbf24", fontSize: 24, fontWeight: "800" },
  championProb: { color: "#94a3b8", fontSize: 12, marginTop: 2 },
  errorText: { color: "#f87171", fontSize: 13, textAlign: "center", padding: 12, backgroundColor: "#450a0a", borderRadius: 10, marginBottom: 12 },
  controlsToggle: { backgroundColor: "#111827", borderWidth: 1, borderColor: "#1e2d42", borderRadius: 10, padding: 12, alignItems: "center", marginBottom: 12 },
  controlsToggleText: { color: "#0a84ff", fontWeight: "600" },
  controlsPanel: { backgroundColor: "#111827", borderWidth: 1, borderColor: "#1e2d42", borderRadius: 12, padding: 12, marginBottom: 16, gap: 8 },
  metricRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  metricLabel: { flex: 1, color: "#cbd5e1", fontSize: 13 },
  metricWeight: { color: "#0a84ff", fontFamily: "monospace", fontSize: 12 },
  recalcBtn: { backgroundColor: "#0a84ff", borderRadius: 10, padding: 12, alignItems: "center", marginTop: 8 },
  recalcBtnText: { color: "#fff", fontWeight: "700" },
  loadingWrap: { alignItems: "center", padding: 40, gap: 12 },
  loadingText: { color: "#64748b" },
  roundSection: { marginBottom: 20 },
  roundTitle: { color: "#94a3b8", fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 },
  finalTitle: { color: "#fbbf24" },
  seriesRow: { flexDirection: "row", gap: 10 },
  seriesCard: { backgroundColor: "#111827", borderWidth: 1, borderColor: "#1e2d42", borderRadius: 12, width: 160, overflow: "hidden" },
  teamRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingVertical: 10 },
  winnerRow: { backgroundColor: "rgba(10,132,255,0.12)", borderLeftWidth: 2, borderLeftColor: "#0a84ff" },
  teamAbbrev: { fontSize: 15, fontWeight: "700" },
  winnerText: { color: "#fff" },
  loserText: { color: "#64748b" },
  probText: { fontSize: 12, color: "#64748b", fontFamily: "monospace" },
  winnerProb: { color: "#0a84ff" },
  vsDivider: { alignItems: "center", paddingVertical: 3, borderTopWidth: 1, borderBottomWidth: 1, borderColor: "#1e2d42" },
  vsText: { color: "#334155", fontSize: 9, fontWeight: "600" },
  seriesFooter: { backgroundColor: "#0d1525", paddingVertical: 6, alignItems: "center" },
  seriesNote: { color: "#475569", fontSize: 11 },
  // Modal
  modalOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.75)", justifyContent: "center", alignItems: "center", zIndex: 100 },
  modalCard: { backgroundColor: "#111827", borderWidth: 1, borderColor: "#1e3a5f", borderRadius: 20, padding: 20, width: W - 40, maxHeight: "80%" },
  modalTitle: { color: "#fff", fontSize: 18, fontWeight: "800", marginBottom: 16 },
  probBar: { height: 10, borderRadius: 5, backgroundColor: "#1e2d42", overflow: "hidden", marginBottom: 6 },
  probFill: { height: 10, backgroundColor: "#0a84ff" },
  probLabels: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  probLabel: { color: "#94a3b8", fontSize: 12 },
  sectionLabel: { color: "#0a84ff", fontSize: 12, fontWeight: "700", textTransform: "uppercase", marginBottom: 8 },
  factorText: { color: "#cbd5e1", fontSize: 13, marginBottom: 4 },
  closeBtn: { backgroundColor: "#0a84ff", borderRadius: 10, padding: 12, alignItems: "center", marginTop: 16 },
  closeBtnText: { color: "#fff", fontWeight: "700" },
});
