import { Feather } from "@expo/vector-icons";
import React from "react";
import { FlatList, Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ContextSlice, OutBreakdown, SeasonStats, WalkBreakdown, useAtBats } from "@/context/AtBatContext";
import { useColors } from "@/hooks/useColors";

function fmt(n: number): string {
  return n === 0 ? ".000" : n.toFixed(3).replace("0.", ".");
}

function fmtPlus(n: number): string {
  const s = fmt(Math.abs(n));
  return n >= 0 ? "+" + s : "−" + s;
}

function impInfo(diff: number, pAb: number, gAb: number) {
  if (pAb === 0 || gAb === 0) return { label: "Not enough data", color: "#64748b", value: "—" };
  if (diff > 0.005) return { label: "Improving in games", color: "#16a34a", value: fmtPlus(diff) };
  if (diff < -0.005) return { label: "Needs work in games", color: "#dc2626", value: fmtPlus(diff) };
  return { label: "Performing equally", color: "#d97706", value: "≈" };
}

function MiniStat({ label, value, color }: { label: string; value: number; color?: string }) {
  const colors = useColors();
  return (
    <View style={styles.miniStat}>
      <Text style={[styles.miniStatNum, { color: color ?? colors.foreground }]}>{value}</Text>
      <Text style={[styles.miniStatLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

function BreakdownGrid({ title, color, items }: {
  title: string;
  color: string;
  items: { label: string; value: number }[];
}) {
  const colors = useColors();
  return (
    <View style={[styles.breakdownSection, { borderTopColor: colors.border }]}>
      <Text style={[styles.breakdownTitle, { color }]}>{title}</Text>
      <View style={styles.breakdownGrid}>
        {items.map((item) => (
          <View key={item.label} style={[styles.breakdownCell, { backgroundColor: color + "14", borderColor: color + "30" }]}>
            <Text style={[styles.breakdownCellNum, { color }]}>{item.value}</Text>
            <Text style={[styles.breakdownCellLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function ContextSection({ label, slice, color, bg }: {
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
      <Text style={[styles.ctxMini, { color: colors.mutedForeground }]}>
        {slice.hits}H · {slice.walks}BB · {slice.outs} Outs · {slice.atBats}AB
      </Text>
    </View>
  );
}

function SeasonCard({ s }: { s: SeasonStats }) {
  const colors = useColors();
  const imp = impInfo(s.improvement, s.practice.atBats, s.game.atBats);

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <Text style={[styles.seasonName, { color: colors.foreground }]}>{s.season}</Text>
        <View style={styles.cardHeaderRight}>
          {s.stolenBases > 0 && (
            <View style={[styles.sbBadge, { backgroundColor: colors.avgHighlight + "22" }]}>
              <Text style={[styles.sbBadgeText, { color: colors.avgHighlight }]}>{s.stolenBases} SB</Text>
            </View>
          )}
          <Text style={[styles.avgBig, { color: colors.avgHighlight }]}>{fmt(s.avg)}</Text>
        </View>
      </View>

      {/* Core stats row */}
      <View style={styles.coreRow}>
        {[
          { label: "OBP", val: fmt(s.obp), color: colors.avgHighlight },
          { label: "SLG", val: fmt(s.slugging), color: "#f87171" },
          { label: "Hits", val: s.hits, color: colors.foreground },
          { label: "AB", val: s.atBats, color: colors.foreground },
          { label: "BB", val: s.walks, color: colors.foreground },
          { label: "Outs", val: s.outs, color: colors.foreground },
        ].map((item, i) => (
          <React.Fragment key={item.label}>
            {i > 0 && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
            <View style={styles.pill}>
              <Text style={[styles.pillValue, { color: item.color }]}>{item.val}</Text>
              <Text style={[styles.pillLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
            </View>
          </React.Fragment>
        ))}
      </View>

      {/* Hit breakdown */}
      <BreakdownGrid
        title="Hit Breakdown"
        color="#16a34a"
        items={[
          { label: "Single", value: s.hitBreakdown.singles },
          { label: "Double", value: s.hitBreakdown.doubles },
          { label: "Triple", value: s.hitBreakdown.triples },
          { label: "Home Run", value: s.hitBreakdown.homeRuns },
        ]}
      />

      {/* Walk breakdown */}
      <BreakdownGrid
        title="Walk Breakdown"
        color="#d97706"
        items={[
          { label: "Walk", value: s.walkBreakdown.walks },
          { label: "Int. Walk", value: s.walkBreakdown.intentionalWalks },
          { label: "HBP", value: s.walkBreakdown.hitByPitch },
        ]}
      />

      {/* Out breakdown */}
      <BreakdownGrid
        title="Out Breakdown"
        color="#dc2626"
        items={[
          { label: "K", value: s.outBreakdown.strikeouts },
          { label: "GO", value: s.outBreakdown.groundOuts },
          { label: "FO", value: s.outBreakdown.flyOuts },
          { label: "LO", value: s.outBreakdown.lineOuts },
          { label: "PO", value: s.outBreakdown.popOuts },
          { label: "DP", value: s.outBreakdown.doublePlays },
          { label: "FC", value: s.outBreakdown.fieldersChoices },
        ]}
      />

      {/* Practice vs Game */}
      <View style={[styles.ctxContainer, { borderTopColor: colors.border }]}>
        <ContextSection label="⚙ Practice" slice={s.practice} color={colors.walk} bg={colors.walk + "18"} />
        <ContextSection label="🏟 Game" slice={s.game} color={colors.hit} bg={colors.hit + "18"} />
      </View>

      {/* Improvement */}
      <View style={[styles.impRow, { backgroundColor: imp.color + "18", borderColor: imp.color + "44" }]}>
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
  const lt = getStats();
  const ltImp = impInfo(lt.improvement, lt.practice.atBats, lt.game.atBats);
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

            {/* Lifetime card */}
            <View style={[styles.lifetimeCard, { backgroundColor: colors.primary }]}>
              <Text style={styles.ltLabel}>Lifetime · All Time</Text>
              <Text style={styles.ltAvg}>{fmt(lt.avg)}</Text>

              <View style={styles.ltPillRow}>
                {[
                  { label: "OBP", val: fmt(lt.obp) },
                  { label: "SLG", val: fmt(lt.slugging) },
                  { label: "Hits", val: lt.hits },
                  { label: "AB", val: lt.atBats },
                ].map((item) => (
                  <View key={item.label} style={styles.ltPill}>
                    <Text style={styles.ltPillNum}>{item.val}</Text>
                    <Text style={styles.ltPillLabel}>{item.label}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.ltPillRow}>
                {[
                  { label: "BB", val: lt.walks },
                  { label: "Outs", val: lt.outs },
                  { label: "SB", val: totalSB },
                  { label: "On Base", val: lt.onBase },
                ].map((item) => (
                  <View key={item.label} style={styles.ltPill}>
                    <Text style={styles.ltPillNum}>{item.val}</Text>
                    <Text style={styles.ltPillLabel}>{item.label}</Text>
                  </View>
                ))}
              </View>

              {/* Lifetime hit breakdown */}
              <View style={[styles.ltBreakRow, { backgroundColor: "rgba(0,0,0,0.18)" }]}>
                {[
                  { label: "1B", val: lt.hitBreakdown.singles },
                  { label: "2B", val: lt.hitBreakdown.doubles },
                  { label: "3B", val: lt.hitBreakdown.triples },
                  { label: "HR", val: lt.hitBreakdown.homeRuns },
                ].map((item) => (
                  <View key={item.label} style={styles.ltPill}>
                    <Text style={styles.ltPillNum}>{item.val}</Text>
                    <Text style={styles.ltPillLabel}>{item.label}</Text>
                  </View>
                ))}
              </View>

              {/* Lifetime walk breakdown */}
              <View style={[styles.ltBreakRow, { backgroundColor: "rgba(0,0,0,0.18)" }]}>
                {[
                  { label: "BB", val: lt.walkBreakdown.walks },
                  { label: "IBB", val: lt.walkBreakdown.intentionalWalks },
                  { label: "HBP", val: lt.walkBreakdown.hitByPitch },
                ].map((item) => (
                  <View key={item.label} style={styles.ltPill}>
                    <Text style={styles.ltPillNum}>{item.val}</Text>
                    <Text style={styles.ltPillLabel}>{item.label}</Text>
                  </View>
                ))}
              </View>

              {/* Lifetime out breakdown */}
              <View style={[styles.ltBreakRow, { backgroundColor: "rgba(0,0,0,0.18)" }]}>
                {[
                  { label: "K", val: lt.outBreakdown.strikeouts },
                  { label: "GO", val: lt.outBreakdown.groundOuts },
                  { label: "FO", val: lt.outBreakdown.flyOuts },
                  { label: "LO", val: lt.outBreakdown.lineOuts },
                  { label: "PO", val: lt.outBreakdown.popOuts },
                  { label: "DP", val: lt.outBreakdown.doublePlays },
                  { label: "FC", val: lt.outBreakdown.fieldersChoices },
                ].map((item) => (
                  <View key={item.label} style={styles.ltPill}>
                    <Text style={styles.ltPillNum}>{item.val}</Text>
                    <Text style={styles.ltPillLabel}>{item.label}</Text>
                  </View>
                ))}
              </View>

              {/* Improvement */}
              <View style={[styles.ltImpRow, { backgroundColor: "rgba(0,0,0,0.18)" }]}>
                <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 14 }}>{ltImp.value}</Text>
                <Text style={{ color: "rgba(255,255,255,0.75)", fontFamily: "Inter_500Medium", fontSize: 13 }}>{ltImp.label}</Text>
              </View>

              {/* Practice vs Game */}
              <View style={styles.ltCtxRow}>
                <View style={styles.ltCtxBlock}>
                  <Text style={styles.ltCtxTitle}>⚙ PRACTICE</Text>
                  <Text style={styles.ltCtxAvg}>{fmt(lt.practice.avg)}</Text>
                  <Text style={styles.ltCtxSub}>OBP {fmt(lt.practice.obp)} · SLG {fmt(lt.practice.slugging)}</Text>
                </View>
                <View style={[styles.ltCtxDiv, { backgroundColor: "rgba(255,255,255,0.2)" }]} />
                <View style={styles.ltCtxBlock}>
                  <Text style={styles.ltCtxTitle}>🏟 GAME</Text>
                  <Text style={styles.ltCtxAvg}>{fmt(lt.game.avg)}</Text>
                  <Text style={styles.ltCtxSub}>OBP {fmt(lt.game.obp)} · SLG {fmt(lt.game.slugging)}</Text>
                </View>
              </View>
            </View>

            {allSeasonStats.length > 0 && (
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>By Season</Text>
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
  sectionLabel: { fontFamily: "Inter_500Medium", fontSize: 11, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 },

  // Lifetime card
  lifetimeCard: { borderRadius: 18, padding: 20, marginBottom: 24 },
  ltLabel: { fontFamily: "Inter_500Medium", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.8, color: "rgba(255,255,255,0.55)", marginBottom: 4 },
  ltAvg: { fontFamily: "Inter_700Bold", fontSize: 52, letterSpacing: -2, color: "#fff", marginBottom: 14 },
  ltPillRow: { flexDirection: "row", marginBottom: 8 },
  ltPill: { flex: 1, alignItems: "center" },
  ltPillNum: { fontFamily: "Inter_700Bold", fontSize: 18, color: "#fff" },
  ltPillLabel: { fontFamily: "Inter_500Medium", fontSize: 10, color: "rgba(255,255,255,0.5)" },
  ltBreakRow: { flexDirection: "row", borderRadius: 10, paddingVertical: 10, marginBottom: 8 },
  ltImpRow: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 14 },
  ltCtxRow: { flexDirection: "row" },
  ltCtxBlock: { flex: 1, alignItems: "center" },
  ltCtxDiv: { width: 1, alignSelf: "stretch", marginHorizontal: 4 },
  ltCtxTitle: { fontFamily: "Inter_500Medium", fontSize: 11, color: "rgba(255,255,255,0.55)", marginBottom: 2 },
  ltCtxAvg: { fontFamily: "Inter_700Bold", fontSize: 20, color: "#fff" },
  ltCtxSub: { fontFamily: "Inter_400Regular", fontSize: 12, color: "rgba(255,255,255,0.45)" },

  // Season card
  card: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingTop: 14, paddingBottom: 10 },
  cardHeaderRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  seasonName: { fontFamily: "Inter_600SemiBold", fontSize: 16 },
  avgBig: { fontFamily: "Inter_700Bold", fontSize: 26, letterSpacing: -0.5 },
  sbBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  sbBadgeText: { fontFamily: "Inter_600SemiBold", fontSize: 12 },

  coreRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingBottom: 10 },
  pill: { flex: 1, alignItems: "center" },
  pillValue: { fontFamily: "Inter_700Bold", fontSize: 15 },
  pillLabel: { fontFamily: "Inter_500Medium", fontSize: 9, marginTop: 1, textTransform: "uppercase" },
  divider: { width: 1, height: 26, marginHorizontal: 1 },

  miniStat: { alignItems: "center" },
  miniStatNum: { fontFamily: "Inter_700Bold", fontSize: 15 },
  miniStatLabel: { fontFamily: "Inter_500Medium", fontSize: 9, textTransform: "uppercase" },

  breakdownSection: { borderTopWidth: 1, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 10 },
  breakdownTitle: { fontFamily: "Inter_600SemiBold", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 8 },
  breakdownGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  breakdownCell: { borderRadius: 8, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 6, alignItems: "center", minWidth: 48 },
  breakdownCellNum: { fontFamily: "Inter_700Bold", fontSize: 16 },
  breakdownCellLabel: { fontFamily: "Inter_500Medium", fontSize: 10, marginTop: 1 },

  ctxContainer: { flexDirection: "row", borderTopWidth: 1 },
  ctxSection: { flex: 1, padding: 12 },
  ctxSectionLabel: { fontFamily: "Inter_600SemiBold", fontSize: 11, marginBottom: 8 },
  ctxRow: { flexDirection: "row", marginBottom: 6 },
  ctxCol: { flex: 1, alignItems: "center" },
  ctxBig: { fontFamily: "Inter_700Bold", fontSize: 18, letterSpacing: -0.3 },
  ctxSub: { fontFamily: "Inter_500Medium", fontSize: 10, marginTop: 1 },
  ctxMini: { fontFamily: "Inter_400Regular", fontSize: 11 },

  impRow: { flexDirection: "row", alignItems: "center", gap: 8, margin: 12, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1 },
  impValue: { fontFamily: "Inter_700Bold", fontSize: 15 },
  impLabel: { fontFamily: "Inter_500Medium", fontSize: 13 },
  empty: { alignItems: "center", justifyContent: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontFamily: "Inter_500Medium", fontSize: 15 },
});
