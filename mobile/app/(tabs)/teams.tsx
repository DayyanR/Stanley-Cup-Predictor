import { useEffect, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, StyleSheet, TouchableOpacity } from "react-native";
import { api, TeamMetrics } from "@/lib/api";

const BENCHMARKS: Record<string, number> = {
  goals_for_pg: 3.28, save_pct: 0.914, power_play_pct: 21.4, penalty_kill_pct: 82.1,
};

function StatMini({ label, value, benchmark }: { label: string; value: number; benchmark?: number }) {
  const good = benchmark ? value >= benchmark : true;
  return (
    <View style={styles.statMini}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, good ? styles.green : styles.blue]}>
        {value.toFixed(label === "SV%" ? 3 : label.endsWith("%") ? 1 : 2)}
        {label.endsWith("%") ? "%" : ""}
      </Text>
    </View>
  );
}

function TeamRow({ team, rank }: { team: TeamMetrics; rank: number }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <TouchableOpacity style={styles.teamCard} onPress={() => setExpanded(!expanded)} activeOpacity={0.85}>
      <View style={styles.teamHeader}>
        <Text style={styles.rankText}>{rank}</Text>
        <View style={styles.teamInfo}>
          <Text style={styles.teamName}>{team.team_name}</Text>
          <Text style={styles.teamRecord}>{team.wins}W–{team.losses}L · {team.points} pts</Text>
        </View>
        <View style={styles.scoreWrap}>
          <Text style={styles.scoreNum}>{team.prediction_score?.toFixed(0)}</Text>
          <Text style={styles.scoreLabel}>score</Text>
        </View>
      </View>
      {expanded && (
        <View style={styles.statsGrid}>
          <StatMini label="GF/G" value={team.goals_for_pg} benchmark={BENCHMARKS.goals_for_pg} />
          <StatMini label="GA/G" value={team.goals_against_pg} />
          <StatMini label="SV%" value={team.save_pct} benchmark={BENCHMARKS.save_pct} />
          <StatMini label="PP%" value={team.power_play_pct} benchmark={BENCHMARKS.power_play_pct} />
          <StatMini label="PK%" value={team.penalty_kill_pct} benchmark={BENCHMARKS.penalty_kill_pct} />
          {team.cup_win_probability != null && (
            <View style={styles.statMini}>
              <Text style={styles.statLabel}>Cup %</Text>
              <Text style={[styles.statValue, styles.gold]}>{team.cup_win_probability.toFixed(1)}%</Text>
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function TeamsTab() {
  const [teams, setTeams] = useState<TeamMetrics[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getTeams().then(setTeams).finally(() => setLoading(false));
  }, []);

  if (loading) return <View style={styles.center}><ActivityIndicator color="#0a84ff" size="large" /></View>;

  return (
    <View style={styles.container}>
      <FlatList
        data={teams}
        keyExtractor={(t) => String(t.team_id)}
        renderItem={({ item, index }) => <TeamRow team={item} rank={index + 1} />}
        contentContainerStyle={{ padding: 12, paddingBottom: 40 }}
        ListHeaderComponent={
          <Text style={styles.hint}>Tap a team to expand stats · Green = meets champion benchmark</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0a0e1a" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0a0e1a" },
  hint: { color: "#475569", fontSize: 11, textAlign: "center", marginBottom: 12 },
  teamCard: { backgroundColor: "#111827", borderWidth: 1, borderColor: "#1e2d42", borderRadius: 14, padding: 14, marginBottom: 8 },
  teamHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  rankText: { color: "#334155", fontSize: 18, fontWeight: "800", width: 28, fontFamily: "monospace" },
  teamInfo: { flex: 1 },
  teamName: { color: "#fff", fontWeight: "700", fontSize: 15 },
  teamRecord: { color: "#64748b", fontSize: 12, marginTop: 1 },
  scoreWrap: { alignItems: "flex-end" },
  scoreNum: { color: "#0a84ff", fontSize: 22, fontWeight: "800", fontFamily: "monospace" },
  scoreLabel: { color: "#475569", fontSize: 10 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", marginTop: 12, gap: 4 },
  statMini: { backgroundColor: "#0d1525", borderRadius: 8, padding: 8, alignItems: "center", minWidth: 72, flex: 1 },
  statLabel: { color: "#64748b", fontSize: 10, marginBottom: 2 },
  statValue: { fontSize: 14, fontWeight: "700", fontFamily: "monospace" },
  green: { color: "#34d399" },
  blue: { color: "#0a84ff" },
  gold: { color: "#fbbf24" },
});
