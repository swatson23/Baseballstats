import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SeasonStats, useAtBats } from "@/context/AtBatContext";
import { useColors } from "@/hooks/useColors";

function formatAvg(avg: number): string {
  if (avg === 0) return ".000";
  return avg.toFixed(3).replace("0.", ".");
}

function SeasonCard({ s }: { s: SeasonStats }) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.seasonName, { color: colors.foreground }]}>
          {s.season}
        </Text>
        <Text style={[styles.avg, { color: colors.avgHighlight }]}>
          {formatAvg(s.avg)}
        </Text>
      </View>
      <View style={styles.cardStats}>
        <View style={styles.stat}>
          <Text style={[styles.statNum, { color: colors.foreground }]}>
            {s.hits}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
            H
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.stat}>
          <Text style={[styles.statNum, { color: colors.foreground }]}>
            {s.atBats}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
            AB
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.stat}>
          <Text style={[styles.statNum, { color: colors.foreground }]}>
            {s.onBase}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
            OB
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.stat}>
          <Text style={[styles.statNum, { color: colors.foreground }]}>
            {s.atBats + (s.onBase - s.hits)}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
            PA
          </Text>
        </View>
      </View>
    </View>
  );
}

export default function StatsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { allSeasonStats, getStats, atBats } = useAtBats();

  const lifetime = getStats();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 80;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={allSeasonStats}
        keyExtractor={(item) => item.season}
        renderItem={({ item }) => <SeasonCard s={item} />}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        contentContainerStyle={[
          styles.list,
          { paddingTop: topPad + 16, paddingBottom: bottomPad, paddingHorizontal: 16 },
        ]}
        ListHeaderComponent={
          <View>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Stats
            </Text>

            <View
              style={[
                styles.lifetimeCard,
                { backgroundColor: colors.primary },
              ]}
            >
              <Text style={[styles.lifetimeLabel, { color: "rgba(255,255,255,0.7)" }]}>
                Lifetime Batting Average
              </Text>
              <Text style={[styles.lifetimeAvg, { color: "#fff" }]}>
                {formatAvg(lifetime.avg)}
              </Text>
              <View style={styles.lifetimeRow}>
                <View style={styles.lifetimeStat}>
                  <Text style={styles.lifetimeStatNum}>{lifetime.hits}</Text>
                  <Text style={styles.lifetimeStatLabel}>Hits</Text>
                </View>
                <View style={styles.lifetimeStat}>
                  <Text style={styles.lifetimeStatNum}>{lifetime.atBats}</Text>
                  <Text style={styles.lifetimeStatLabel}>At Bats</Text>
                </View>
                <View style={styles.lifetimeStat}>
                  <Text style={styles.lifetimeStatNum}>{lifetime.onBase}</Text>
                  <Text style={styles.lifetimeStatLabel}>On Base</Text>
                </View>
                <View style={styles.lifetimeStat}>
                  <Text style={styles.lifetimeStatNum}>{atBats.length}</Text>
                  <Text style={styles.lifetimeStatLabel}>Plate App.</Text>
                </View>
              </View>
            </View>

            {allSeasonStats.length > 0 && (
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
                By Season
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="bar-chart-2" size={36} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No stats yet — start tracking!
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: {},
  title: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
    marginBottom: 20,
  },
  lifetimeCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  lifetimeLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  lifetimeAvg: {
    fontFamily: "Inter_700Bold",
    fontSize: 52,
    letterSpacing: -2,
    marginBottom: 16,
  },
  lifetimeRow: {
    flexDirection: "row",
    gap: 0,
  },
  lifetimeStat: {
    flex: 1,
    alignItems: "center",
  },
  lifetimeStatNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: "#fff",
    letterSpacing: -0.5,
  },
  lifetimeStatLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: "rgba(255,255,255,0.65)",
    marginTop: 2,
  },
  sectionLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 12,
  },
  card: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  seasonName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
  avg: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    letterSpacing: -0.5,
  },
  cardStats: {
    flexDirection: "row",
    alignItems: "center",
  },
  stat: {
    flex: 1,
    alignItems: "center",
  },
  statNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
  },
  statLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 32,
    marginHorizontal: 4,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
    gap: 12,
  },
  emptyText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
  },
});
