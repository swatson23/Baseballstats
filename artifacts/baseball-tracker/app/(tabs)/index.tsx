import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionButton } from "@/components/ActionButton";
import { SeasonPicker } from "@/components/SeasonPicker";
import { StatCard } from "@/components/StatCard";
import { AtBatResult, useAtBats } from "@/context/AtBatContext";
import { useColors } from "@/hooks/useColors";

function formatAvg(avg: number): string {
  if (avg === 0) return ".000";
  return avg.toFixed(3).replace("0.", ".");
}

export default function TrackerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addAtBat, getStats, currentSeason, setCurrentSeason, seasons, loading } =
    useAtBats();
  const [adding, setAdding] = useState(false);

  const stats = getStats(currentSeason);

  const handleAction = async (result: AtBatResult) => {
    if (adding) return;
    setAdding(true);
    await addAtBat(result);
    setAdding(false);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 80;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: bottomPad },
      ]}
      bounces={false}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          At Bat
        </Text>
        <SeasonPicker
          seasons={seasons}
          current={currentSeason}
          onChange={setCurrentSeason}
        />
      </View>

      <View style={styles.statsRow}>
        <StatCard label="Batting Avg" value={formatAvg(stats.avg)} highlight large />
      </View>

      <View style={styles.statsRow}>
        <StatCard label="Hits" value={stats.hits} />
        <View style={styles.statGap} />
        <StatCard label="At Bats" value={stats.atBats} />
        <View style={styles.statGap} />
        <StatCard label="On Base" value={stats.onBase} />
      </View>

      <View style={styles.buttonsSection}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          Tap to record
        </Text>
        <View style={styles.buttons}>
          <ActionButton result="Hit" onPress={handleAction} disabled={adding || loading} />
          <ActionButton result="Out" onPress={handleAction} disabled={adding || loading} />
        </View>
        <View style={[styles.buttons, { marginTop: 12 }]}>
          <ActionButton result="Walk" onPress={handleAction} disabled={adding || loading} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    gap: 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  statGap: {
    width: 0,
  },
  buttonsSection: {
    marginTop: 20,
  },
  sectionLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 12,
  },
  buttons: {
    flexDirection: "row",
    gap: 10,
  },
});
