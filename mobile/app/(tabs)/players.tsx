import { useEffect, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, StyleSheet, TextInput } from "react-native";
import { api } from "@/lib/api";

interface Skater {
  player_id: number; player_name: string; team_abbrev: string;
  age: number; position: string; points: number; goals: number;
  assists: number; points_pg: number; plus_minus: number;
  projected_points: number | null; decline_factor: number | null;
}

function DeclinePill({ factor }: { factor: number | null }) {
  if (!factor) return null;
  const pct = Math.round((1 - factor) * 100);
  if (pct <= 0) return <Text style={styles.peakPill}>Peak</Text>;
  return <Text style={styles.declinePill}>-{pct}% decline</Text>;
}

function PlayerRow({ player, rank }: { player: Skater; rank: number }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rankNum}>{rank}</Text>
      <View style={styles.info}>
        <Text style={styles.name}>{player.player_name}</Text>
        <View style={styles.meta}>
          <Text style={styles.metaText}>{player.team_abbrev} · {player.position} · Age {player.age}</Text>
          <DeclinePill factor={player.decline_factor} />
        </View>
      </View>
      <View style={styles.stats}>
        <Text style={styles.pts}>{player.points}</Text>
        <Text style={styles.ptsLabel}>pts</Text>
        {player.projected_points != null && (
          <Text style={styles.proj}>→{player.projected_points.toFixed(0)}</Text>
        )}
      </View>
    </View>
  );
}

export default function PlayersTab() {
  const [players, setPlayers] = useState<Skater[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.getSkaters(100).then(setPlayers).finally(() => setLoading(false));
  }, []);

  const filtered = players.filter(
    (p) => p.player_name.toLowerCase().includes(search.toLowerCase()) ||
           p.team_abbrev.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <View style={styles.center}><ActivityIndicator color="#0a84ff" size="large" /></View>;

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        value={search}
        onChangeText={setSearch}
        placeholder="Search player or team…"
        placeholderTextColor="#475569"
      />
      <FlatList
        data={filtered}
        keyExtractor={(p) => String(p.player_id)}
        renderItem={({ item, index }) => <PlayerRow player={item} rank={index + 1} />}
        contentContainerStyle={{ paddingBottom: 40 }}
        ListHeaderComponent={
          <View style={styles.tableHeader}>
            <Text style={styles.colLabel}>#</Text>
            <Text style={[styles.colLabel, { flex: 1 }]}>Player</Text>
            <Text style={styles.colLabel}>PTS → Proj</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0a0e1a" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0a0e1a" },
  search: { margin: 12, backgroundColor: "#111827", borderWidth: 1, borderColor: "#1e2d42", borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, color: "#fff", fontSize: 14 },
  tableHeader: { flexDirection: "row", paddingHorizontal: 12, paddingVertical: 6, borderBottomWidth: 1, borderColor: "#1e2d42" },
  colLabel: { color: "#475569", fontSize: 11, fontWeight: "700", textTransform: "uppercase" },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 12, borderBottomWidth: 1, borderColor: "#1e2d42" },
  rankNum: { color: "#334155", fontSize: 14, fontFamily: "monospace", width: 28 },
  info: { flex: 1 },
  name: { color: "#fff", fontSize: 14, fontWeight: "600" },
  meta: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 2 },
  metaText: { color: "#64748b", fontSize: 12 },
  peakPill: { backgroundColor: "#064e3b", color: "#34d399", fontSize: 10, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4, overflow: "hidden" },
  declinePill: { backgroundColor: "#431407", color: "#fb923c", fontSize: 10, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4, overflow: "hidden" },
  stats: { alignItems: "flex-end" },
  pts: { color: "#0a84ff", fontSize: 18, fontWeight: "800", fontFamily: "monospace" },
  ptsLabel: { color: "#475569", fontSize: 10 },
  proj: { color: "#34d399", fontSize: 11, fontFamily: "monospace" },
});
