import { useEffect, useState } from "react";
import { View, Text, ScrollView, ActivityIndicator, StyleSheet } from "react-native";
import { api } from "@/lib/api";

const BENCHMARKS = [
  { label: "Goals For/G", value: "3.28", desc: "Elite offense" },
  { label: "Goals Against/G", value: "2.48", desc: "Elite defense" },
  { label: "PP%", value: "21.4%", desc: "Power play" },
  { label: "PK%", value: "82.1%", desc: "Penalty kill" },
  { label: "Save %", value: ".914", desc: "Goaltending" },
  { label: "Corsi For %", value: "51.8%", desc: "Possession" },
];

export default function HistoricalTab() {
  const [champions, setChampions] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getHistoricalChampions().then((d) => setChampions(d.champions)).finally(() => setLoading(false));
  }, []);

  const years = Object.keys(champions).map(Number).sort((a, b) => b - a);

  if (loading) return <View style={styles.center}><ActivityIndicator color="#0a84ff" size="large" /></View>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={styles.heading}>Champion DNA Benchmarks</Text>
      <Text style={styles.sub}>Average metrics across all Stanley Cup winners</Text>

      <View style={styles.benchGrid}>
        {BENCHMARKS.map((b) => (
          <View key={b.label} style={styles.benchCard}>
            <Text style={styles.benchLabel}>{b.label}</Text>
            <Text style={styles.benchValue}>{b.value}</Text>
            <Text style={styles.benchDesc}>{b.desc}</Text>
          </View>
        ))}
      </View>

      <Text style={[styles.heading, { marginTop: 24 }]}>Year-by-Year Champions</Text>
      <View style={styles.champGrid}>
        {years.map((year) => (
          <View key={year} style={styles.champCard}>
            <Text style={styles.champYear}>{year}</Text>
            <Text style={styles.champName}>{champions[year]}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0a0e1a" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0a0e1a" },
  heading: { color: "#fff", fontSize: 18, fontWeight: "800", marginBottom: 4 },
  sub: { color: "#64748b", fontSize: 13, marginBottom: 16 },
  benchGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  benchCard: { backgroundColor: "#111827", borderWidth: 1, borderColor: "#1e2d42", borderRadius: 12, padding: 12, flex: 1, minWidth: "45%", alignItems: "center" },
  benchLabel: { color: "#64748b", fontSize: 11, marginBottom: 4 },
  benchValue: { color: "#0a84ff", fontSize: 20, fontWeight: "800", fontFamily: "monospace" },
  benchDesc: { color: "#475569", fontSize: 10, marginTop: 2 },
  champGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
  champCard: { backgroundColor: "#111827", borderWidth: 1, borderColor: "#1e2d42", borderRadius: 10, padding: 10, width: "47%" },
  champYear: { color: "#475569", fontSize: 11, fontFamily: "monospace" },
  champName: { color: "#cbd5e1", fontSize: 13, fontWeight: "600", marginTop: 2 },
});
