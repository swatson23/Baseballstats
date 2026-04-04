import { Feather } from "@expo/vector-icons";
import React from "react";
import { FlatList, Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SeasonStats, useAtBats } from "@/context/AtBatContext";
import { useColors } from "@/hooks/useColors";

function formatAvg(avg: number): string {
  if (avg === 0) return ".000";
  return avg.toFixed(3).replace("0.", ".");
}

function formatImprovement(diff: number, practiceAb: number, gameAb: number): {
  label: string;
  color: string;
  value: string;
} {
  if (practiceAb === 0 || gameAb === 0) {
    return { label: "Not enough data", color: "#64748b", value: "—" };
  }
  if (diff > 0.005) {
    return {
      label: "Improving in games",
      color: "#16a34a",
      value: "+" + formatAvg(diff),
    };
  }
  if (diff < -0.005) {
    return {
      label: "Needs improvement in games",
      color: "#dc2626",
      value: formatAvg(diff),
    };
  }
  return { label: "Performing equally", color: "#d97706", value: "≈" };
}

function MiniStatCol({
  label,
  value,
  sub,
  highlight,
}: {
  label: string;
  value: string | number;
  sub?: string;
  highlight?: boolean;
}) {
  const colors = useColors();
  return (
    <View style={styles.miniCol}>
      <Text
        style={[
          styles.miniValue,
          { color: highlight ? colors.avgHighlight : colors.foreground },
        ]}
      >
        {value}
      </Text>
      <Text style={[styles.miniLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      {sub !== undefined && (
        <Text style={[styles.miniSub, { color: colors.mutedForeground }]}>
          {sub}
        </Text>
      )}
    </View>
  );
}

function SeasonCard({ s }: { s: SeasonStats }) {
  const colors = useColors();
  const imp = formatImprovement(s.improvement, s.practiceAtBats, s.gameAtBats);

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
        <Text style={[styles.avgBig, { color: colors.avgHighlight }]}>
          {formatAvg(s.avg)}
        </Text>
      </View>

      <View style={styles.cardRow}>
        <MiniStatCol label="Hits" value={s.hits} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <MiniStatCol label="AB" value={s.atBats} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <MiniStatCol label="On Base" value={s.onBase} />
        {s.stolenBases > 0 && (
          <>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <MiniStatCol label="SB" value={s.stolenBases} highlight />
          </>
        )}
      </View>

      <View
        style={[styles.contextRow, { borderTopColor: colors.border }]}
      >
        <View
          style={[
            styles.contextBlock,
            { backgroundColor: colors.walk + "22" },
          ]}
        >
          <Text style={[styles.contextLabel, { color: colors.walk }]}>
            ⚙ Practice
          </Text>
          <Text style={[styles.contextAvg, { color: colors.foreground }]}>
            {formatAvg(s.practiceAvg)}
          </Text>
          <Text style={[styles.contextSub, { color: colors.mutedForeground }]}>
            {s.practiceHits}H / {s.practiceAtBats}AB
          </Text>
        </View>
        <View
          style={[
            styles.contextBlock,
            { backgroundColor: colors.hit + "22" },
          ]}
        >
          <Text style={[styles.contextLabel, { color: colors.hit }]}>
            🏟 Game
          </Text>
          <Text style={[styles.contextAvg, { color: colors.foreground }]}>
            {formatAvg(s.gameAvg)}
          </Text>
          <Text style={[styles.contextSub, { color: colors.mutedForeground }]}>
            {s.gameHits}H / {s.gameAtBats}AB
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.impRow,
          {
            backgroundColor: imp.color + "18",
            borderColor: imp.color + "44",
          },
        ]}
      >
        <Text style={[styles.impValue, { color: imp.color }]}>
          {imp.value}
        </Text>
        <Text style={[styles.impLabel, { color: imp.color }]}>
          {imp.label}
        </Text>
      </View>
    </View>
  );
}

export default function StatsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { allSeasonStats, getStats, atBats, games } = useAtBats();

  const lifetime = getStats();
  const lifetimeImp = formatImprovement(
    lifetime.improvement,
    lifetime.practiceAtBats,
    lifetime.gameAtBats
  );
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 80;
  const totalSB = games.reduce((s, g) => s + g.stolen_bases, 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={allSeasonStats}
        keyExtractor={(item) => item.season}
        renderItem={({ item }) => <SeasonCard s={item} />}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        contentContainerStyle={[
          styles.list,
          {
            paddingTop: topPad + 16,
            paddingBottom: bottomPad,
            paddingHorizontal: 16,
          },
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
              <Text
                style={[
                  styles.lifetimeLabel,
                  { color: "rgba(255,255,255,0.65)" },
                ]}
              >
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
                  <Text style={styles.lifetimeStatNum}>{totalSB}</Text>
                  <Text style={styles.lifetimeStatLabel}>SB Total</Text>
                </View>
              </View>

              <View
                style={[
                  styles.lifetimeImp,
                  { backgroundColor: "rgba(0,0,0,0.2)" },
                ]}
              >
                <Text
                  style={[styles.lifetimeImpValue, { color: lifetimeImp.color === "#64748b" ? "rgba(255,255,255,0.5)" : "#fff" }]}
                >
                  {lifetimeImp.value}
                </Text>
                <Text style={{ color: "rgba(255,255,255,0.75)", fontFamily: "Inter_500Medium", fontSize: 13 }}>
                  {lifetimeImp.label}
                </Text>
              </View>

              <View style={[styles.lifetimeContextRow]}>
                <View style={styles.lifetimeContextBlock}>
                  <Text style={{ color: "rgba(255,255,255,0.65)", fontFamily: "Inter_500Medium", fontSize: 11, marginBottom: 2 }}>
                    ⚙ PRACTICE
                  </Text>
                  <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 20 }}>
                    {formatAvg(lifetime.practiceAvg)}
                  </Text>
                  <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular", fontSize: 12 }}>
                    {lifetime.practiceHits}H / {lifetime.practiceAtBats}AB
                  </Text>
                </View>
                <View
                  style={[
                    styles.contextDivider,
                    { backgroundColor: "rgba(255,255,255,0.2)" },
                  ]}
                />
                <View style={styles.lifetimeContextBlock}>
                  <Text style={{ color: "rgba(255,255,255,0.65)", fontFamily: "Inter_500Medium", fontSize: 11, marginBottom: 2 }}>
                    🏟 GAME
                  </Text>
                  <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 20 }}>
                    {formatAvg(lifetime.gameAvg)}
                  </Text>
                  <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular", fontSize: 12 }}>
                    {lifetime.gameHits}H / {lifetime.gameAtBats}AB
                  </Text>
                </View>
              </View>
            </View>

            {allSeasonStats.length > 0 && (
              <Text
                style={[
                  styles.sectionLabel,
                  { color: colors.mutedForeground },
                ]}
              >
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
    borderRadius: 18,
    padding: 20,
    marginBottom: 24,
  },
  lifetimeLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  lifetimeAvg: {
    fontFamily: "Inter_700Bold",
    fontSize: 52,
    letterSpacing: -2,
    marginBottom: 14,
  },
  lifetimeRow: {
    flexDirection: "row",
    marginBottom: 14,
  },
  lifetimeStat: { flex: 1, alignItems: "center" },
  lifetimeStatNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: "#fff",
    letterSpacing: -0.5,
  },
  lifetimeStatLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: "rgba(255,255,255,0.55)",
    marginTop: 2,
  },
  lifetimeImp: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 14,
  },
  lifetimeImpValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  lifetimeContextRow: {
    flexDirection: "row",
    gap: 0,
  },
  lifetimeContextBlock: {
    flex: 1,
    alignItems: "center",
  },
  contextDivider: {
    width: 1,
    alignSelf: "stretch",
    marginHorizontal: 4,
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
    borderWidth: 1,
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
  },
  seasonName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
  avgBig: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    letterSpacing: -0.5,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  miniCol: { flex: 1, alignItems: "center" },
  miniValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
  },
  miniLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    marginTop: 2,
  },
  miniSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 10,
  },
  divider: {
    width: 1,
    height: 30,
    marginHorizontal: 4,
  },
  contextRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderTopWidth: 1,
    paddingTop: 12,
  },
  contextBlock: {
    flex: 1,
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
  },
  contextLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    marginBottom: 4,
  },
  contextAvg: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    letterSpacing: -0.5,
  },
  contextSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    marginTop: 2,
  },
  impRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 12,
    marginBottom: 12,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
  },
  impValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
  },
  impLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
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
