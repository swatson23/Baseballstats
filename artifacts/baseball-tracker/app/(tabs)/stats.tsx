import { Feather } from "@expo/vector-icons";
import React from "react";
import { FlatList, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ContextSlice, SeasonStats, useAtBats } from "@/context/AtBatContext";
import { useColors } from "@/hooks/useColors";

function fmt(n: number): string {
  if (n === 0) return ".000";
  return n.toFixed(3).replace("0.", ".");
}

function fmtPlus(n: number): string {
  const s = fmt(Math.abs(n));
  return n >= 0 ? "+" + s : "−" + s;
}

function improvement(diff: number, pAb: number, gAb: number): {
  label: string;
  color: string;
  value: string;
} {
  if (pAb === 0 || gAb === 0) return { label: "Not enough data", color: "#64748b", value: "—" };
  if (diff > 0.005) return { label: "Improving in games", color: "#16a34a", value: fmtPlus(diff) };
  if (diff < -0.005) return { label: "Needs work in games", color: "#dc2626", value: fmtPlus(diff) };
  return { label: "Performing equally", color: "#d97706", value: "≈" };
}

function StatPill({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  const colors = useColors();
  return (
    <View style={styles.pill}>
      <Text style={[styles.pillValue, { color: accent ? colors.avgHighlight : colors.foreground }]}>
        {value}
      </Text>
      <Text style={[styles.pillLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

function Divider() {
  const colors = useColors();
  return <View style={[styles.divider, { backgroundColor: colors.border }]} />;
}

function ContextSection({
  label,
  slice,
  color,
  bg,
}: {
  label: string;
  slice: ContextSlice;
  color: string;
  bg: string;
}) {
  const colors = useColors();
  return (
    <View style={[styles.ctxSection, { backgroundColor: bg }]}>
      <Text style={[styles.ctxSectionLabel, { color }]}>{label}</Text>
      <View style={styles.ctxRow}>
        <View style={styles.ctxCol}>
          <Text style={[styles.ctxBig, { color: colors.foreground }]}>{fmt(slice.avg)}</Text>
          <Text style={[styles.ctxSub, { color: colors.mutedForeground }]}>AVG</Text>
        </View>
        <View style={styles.ctxCol}>
          <Text style={[styles.ctxBig, { color: colors.avgHighlight }]}>{fmt(slice.obp)}</Text>
          <Text style={[styles.ctxSub, { color: colors.mutedForeground }]}>OBP</Text>
        </View>
        <View style={styles.ctxCol}>
          <Text style={[styles.ctxBig, { color: "#f87171" }]}>{fmt(slice.slugging)}</Text>
          <Text style={[styles.ctxSub, { color: colors.mutedForeground }]}>SLG</Text>
        </View>
      </View>
      <View style={styles.ctxMiniRow}>
        <Text style={[styles.ctxMini, { color: colors.mutedForeground }]}>
          {slice.hits}H · {slice.walks}BB · {slice.outs}K · {slice.atBats}AB
        </Text>
        <Text style={[styles.ctxMini, { color: colors.mutedForeground }]}>
          1B:{slice.hitBreakdown.singles} 2B:{slice.hitBreakdown.doubles}{" "}
          3B:{slice.hitBreakdown.triples} HR:{slice.hitBreakdown.homeRuns}
        </Text>
      </View>
    </View>
  );
}

function SeasonCard({ s }: { s: SeasonStats }) {
  const colors = useColors();
  const imp = improvement(s.improvement, s.practice.atBats, s.game.atBats);

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.cardHeader}>
        <Text style={[styles.seasonName, { color: colors.foreground }]}>{s.season}</Text>
        <View style={styles.cardHeaderRight}>
          {s.stolenBases > 0 && (
            <View style={[styles.sbBadge, { backgroundColor: colors.avgHighlight + "22" }]}>
              <Text style={[styles.sbBadgeText, { color: colors.avgHighlight }]}>
                {s.stolenBases} SB
              </Text>
            </View>
          )}
          <Text style={[styles.avgBig, { color: colors.avgHighlight }]}>{fmt(s.avg)}</Text>
        </View>
      </View>

      <View style={styles.tripleRow}>
        <StatPill label="OBP" value={fmt(s.obp)} accent />
        <Divider />
        <StatPill label="SLG" value={fmt(s.slugging)} />
        <Divider />
        <StatPill label="Hits" value={s.hits} />
        <Divider />
        <StatPill label="AB" value={s.atBats} />
        <Divider />
        <StatPill label="BB" value={s.walks} />
        <Divider />
        <StatPill label="Outs" value={s.outs} />
      </View>

      <View style={[styles.breakdownRow, { borderTopColor: colors.border }]}>
        {[
          { label: "1B", val: s.hitBreakdown.singles, color: colors.foreground },
          { label: "2B", val: s.hitBreakdown.doubles, color: colors.avgHighlight },
          { label: "3B", val: s.hitBreakdown.triples, color: colors.walk },
          { label: "HR", val: s.hitBreakdown.homeRuns, color: "#f87171" },
        ].map((item) => (
          <View key={item.label} style={styles.breakdownItem}>
            <Text style={[styles.breakdownNum, { color: item.color }]}>{item.val}</Text>
            <Text style={[styles.breakdownLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.ctxContainer, { borderTopColor: colors.border }]}>
        <ContextSection
          label="⚙ Practice"
          slice={s.practice}
          color={colors.walk}
          bg={colors.walk + "18"}
        />
        <ContextSection
          label="🏟 Game"
          slice={s.game}
          color={colors.hit}
          bg={colors.hit + "18"}
        />
      </View>

      <View
        style={[
          styles.impRow,
          { backgroundColor: imp.color + "18", borderColor: imp.color + "44" },
        ]}
      >
        <Text style={[styles.impValue, { color: imp.color }]}>{imp.value}</Text>
        <Text style={[styles.impLabel, { color: imp.color }]}>{imp.label}</Text>
      </View>
    </View>
  );
}

export default function StatsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { allSeasonStats, getStats, games } = useAtBats();
  const lifetime = getStats();
  const lifetimeImp = improvement(lifetime.improvement, lifetime.practice.atBats, lifetime.game.atBats);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 80;
  const totalSB = games.reduce((s, g) => s + g.stolen_bases, 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={allSeasonStats}
        keyExtractor={(item) => item.season}
        renderItem={({ item }) => <SeasonCard s={item} />}
        ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
        contentContainerStyle={[
          styles.list,
          { paddingTop: topPad + 16, paddingBottom: bottomPad, paddingHorizontal: 16 },
        ]}
        ListHeaderComponent={
          <View>
            <Text style={[styles.title, { color: colors.foreground }]}>Stats</Text>

            <View style={[styles.lifetimeCard, { backgroundColor: colors.primary }]}>
              <Text style={[styles.lifetimeLabel, { color: "rgba(255,255,255,0.6)" }]}>
                Lifetime · All Time
              </Text>
              <Text style={[styles.lifetimeAvg, { color: "#fff" }]}>{fmt(lifetime.avg)}</Text>

              <View style={styles.lifetimePillRow}>
                {[
                  { label: "OBP", val: fmt(lifetime.obp) },
                  { label: "SLG", val: fmt(lifetime.slugging) },
                  { label: "Hits", val: lifetime.hits },
                  { label: "AB", val: lifetime.atBats },
                ].map((item) => (
                  <View key={item.label} style={styles.lifetimePill}>
                    <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 18 }}>
                      {item.val}
                    </Text>
                    <Text style={{ color: "rgba(255,255,255,0.55)", fontFamily: "Inter_500Medium", fontSize: 10 }}>
                      {item.label}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={[styles.lifetimePillRow, { marginBottom: 12 }]}>
                {[
                  { label: "BB", val: lifetime.walks },
                  { label: "Outs", val: lifetime.outs },
                  { label: "SB", val: totalSB },
                  { label: "On Base", val: lifetime.onBase },
                ].map((item) => (
                  <View key={item.label} style={styles.lifetimePill}>
                    <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 18 }}>
                      {item.val}
                    </Text>
                    <Text style={{ color: "rgba(255,255,255,0.55)", fontFamily: "Inter_500Medium", fontSize: 10 }}>
                      {item.label}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={[styles.lifetimeHitRow, { backgroundColor: "rgba(0,0,0,0.2)" }]}>
                {[
                  { label: "1B", val: lifetime.hitBreakdown.singles },
                  { label: "2B", val: lifetime.hitBreakdown.doubles },
                  { label: "3B", val: lifetime.hitBreakdown.triples },
                  { label: "HR", val: lifetime.hitBreakdown.homeRuns },
                ].map((item) => (
                  <View key={item.label} style={styles.lifetimePill}>
                    <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 16 }}>
                      {item.val}
                    </Text>
                    <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium", fontSize: 10 }}>
                      {item.label}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={[styles.lifetimeImp, { backgroundColor: "rgba(0,0,0,0.2)" }]}>
                <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 14 }}>
                  {lifetimeImp.value}
                </Text>
                <Text style={{ color: "rgba(255,255,255,0.7)", fontFamily: "Inter_500Medium", fontSize: 13 }}>
                  {lifetimeImp.label}
                </Text>
              </View>

              <View style={styles.lifetimeCtxRow}>
                <View style={styles.lifetimeCtxBlock}>
                  <Text style={{ color: "rgba(255,255,255,0.6)", fontFamily: "Inter_500Medium", fontSize: 11, marginBottom: 2 }}>
                    ⚙ PRACTICE
                  </Text>
                  <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 20 }}>
                    {fmt(lifetime.practice.avg)}
                  </Text>
                  <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular", fontSize: 12 }}>
                    OBP {fmt(lifetime.practice.obp)} · SLG {fmt(lifetime.practice.slugging)}
                  </Text>
                </View>
                <View style={[styles.lifetimeCtxDivider, { backgroundColor: "rgba(255,255,255,0.2)" }]} />
                <View style={styles.lifetimeCtxBlock}>
                  <Text style={{ color: "rgba(255,255,255,0.6)", fontFamily: "Inter_500Medium", fontSize: 11, marginBottom: 2 }}>
                    🏟 GAME
                  </Text>
                  <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 20 }}>
                    {fmt(lifetime.game.avg)}
                  </Text>
                  <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular", fontSize: 12 }}>
                    OBP {fmt(lifetime.game.obp)} · SLG {fmt(lifetime.game.slugging)}
                  </Text>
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
  title: { fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: -0.5, marginBottom: 20 },
  lifetimeCard: { borderRadius: 18, padding: 20, marginBottom: 24 },
  lifetimeLabel: { fontFamily: "Inter_500Medium", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 4 },
  lifetimeAvg: { fontFamily: "Inter_700Bold", fontSize: 52, letterSpacing: -2, marginBottom: 14 },
  lifetimePillRow: { flexDirection: "row", marginBottom: 8 },
  lifetimePill: { flex: 1, alignItems: "center" },
  lifetimeHitRow: { flexDirection: "row", paddingVertical: 10, borderRadius: 10, marginBottom: 12 },
  lifetimeImp: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 14 },
  lifetimeCtxRow: { flexDirection: "row" },
  lifetimeCtxBlock: { flex: 1, alignItems: "center" },
  lifetimeCtxDivider: { width: 1, alignSelf: "stretch", marginHorizontal: 4 },
  sectionLabel: { fontFamily: "Inter_500Medium", fontSize: 11, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 },
  card: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingTop: 14, paddingBottom: 10 },
  cardHeaderRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  seasonName: { fontFamily: "Inter_600SemiBold", fontSize: 16 },
  avgBig: { fontFamily: "Inter_700Bold", fontSize: 26, letterSpacing: -0.5 },
  sbBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  sbBadgeText: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
  tripleRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingBottom: 10 },
  pill: { flex: 1, alignItems: "center" },
  pillValue: { fontFamily: "Inter_700Bold", fontSize: 16 },
  pillLabel: { fontFamily: "Inter_500Medium", fontSize: 10, marginTop: 1, textTransform: "uppercase" },
  divider: { width: 1, height: 26, marginHorizontal: 2 },
  breakdownRow: { flexDirection: "row", borderTopWidth: 1, paddingVertical: 10, paddingHorizontal: 12 },
  breakdownItem: { flex: 1, alignItems: "center" },
  breakdownNum: { fontFamily: "Inter_700Bold", fontSize: 18 },
  breakdownLabel: { fontFamily: "Inter_500Medium", fontSize: 10, marginTop: 2, textTransform: "uppercase" },
  ctxContainer: { flexDirection: "row", gap: 0, borderTopWidth: 1 },
  ctxSection: { flex: 1, padding: 12 },
  ctxSectionLabel: { fontFamily: "Inter_600SemiBold", fontSize: 11, marginBottom: 8 },
  ctxRow: { flexDirection: "row", marginBottom: 6 },
  ctxCol: { flex: 1, alignItems: "center" },
  ctxBig: { fontFamily: "Inter_700Bold", fontSize: 18, letterSpacing: -0.3 },
  ctxSub: { fontFamily: "Inter_500Medium", fontSize: 10, marginTop: 1 },
  ctxMiniRow: { gap: 2 },
  ctxMini: { fontFamily: "Inter_400Regular", fontSize: 11 },
  impRow: { flexDirection: "row", alignItems: "center", gap: 8, margin: 12, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1 },
  impValue: { fontFamily: "Inter_700Bold", fontSize: 15 },
  impLabel: { fontFamily: "Inter_500Medium", fontSize: 13 },
  empty: { alignItems: "center", justifyContent: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontFamily: "Inter_500Medium", fontSize: 15 },
});
