import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionButton } from "@/components/ActionButton";
import { SeasonPicker } from "@/components/SeasonPicker";
import { StatCard } from "@/components/StatCard";
import {
  AtBatContext,
  AtBatResult,
  HitType,
  useAtBats,
} from "@/context/AtBatContext";
import { useColors } from "@/hooks/useColors";

function formatAvg(avg: number): string {
  if (avg === 0) return ".000";
  return avg.toFixed(3).replace("0.", ".");
}

const HIT_TYPES: { type: HitType; abbr: string; icon: string }[] = [
  { type: "Single", abbr: "1B", icon: "●" },
  { type: "Double", abbr: "2B", icon: "●●" },
  { type: "Triple", abbr: "3B", icon: "●●●" },
  { type: "Home Run", abbr: "HR", icon: "★" },
];

function HitTypePicker({
  visible,
  onSelect,
  onCancel,
}: {
  visible: boolean;
  onSelect: (ht: HitType) => void;
  onCancel: () => void;
}) {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onCancel}
    >
      <Pressable style={styles.pickerOverlay} onPress={onCancel} />
      <View
        style={[
          styles.pickerSheet,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            paddingBottom: Platform.OS === "web" ? 24 : insets.bottom + 24,
          },
        ]}
      >
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <Text style={[styles.pickerTitle, { color: colors.foreground }]}>
          What kind of hit?
        </Text>
        <View style={styles.hitTypeGrid}>
          {HIT_TYPES.map(({ type, abbr, icon }) => (
            <Pressable
              key={type}
              onPress={async () => {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                onSelect(type);
              }}
              style={({ pressed }) => [
                styles.hitTypeBtn,
                {
                  backgroundColor: pressed
                    ? colors.hit + "cc"
                    : colors.hit,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text style={styles.hitTypeAbbr}>{abbr}</Text>
              <Text style={styles.hitTypeName}>{type}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable onPress={onCancel} style={styles.cancelBtn}>
          <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>
            Cancel
          </Text>
        </Pressable>
      </View>
    </Modal>
  );
}

function ContextToggle({
  value,
  onChange,
}: {
  value: AtBatContext;
  onChange: (v: AtBatContext) => void;
}) {
  const colors = useColors();
  const options: AtBatContext[] = ["Practice", "Game"];
  return (
    <View
      style={[
        styles.toggleWrapper,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      {options.map((opt) => {
        const active = value === opt;
        return (
          <Pressable
            key={opt}
            onPress={() => onChange(opt)}
            style={[
              styles.toggleOption,
              active && {
                backgroundColor: opt === "Game" ? colors.hit : colors.walk,
              },
            ]}
          >
            <Text
              style={[
                styles.toggleText,
                { color: active ? "#fff" : colors.mutedForeground },
              ]}
            >
              {opt === "Practice" ? "⚙ Practice" : "🏟 Game"}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TrackerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    addAtBat,
    getStats,
    currentSeason,
    setCurrentSeason,
    seasons,
    loading,
    currentContext,
    setCurrentContext,
    addStolenBase,
    currentGameStolenBases,
  } = useAtBats();

  const [adding, setAdding] = useState(false);
  const [showHitPicker, setShowHitPicker] = useState(false);

  const stats = getStats(currentSeason);

  const handleAction = async (result: AtBatResult) => {
    if (adding) return;
    if (result === "Hit") {
      setShowHitPicker(true);
      return;
    }
    setAdding(true);
    await addAtBat(result);
    setAdding(false);
  };

  const handleHitType = async (ht: HitType) => {
    setShowHitPicker(false);
    setAdding(true);
    await addAtBat("Hit", ht);
    setAdding(false);
  };

  const handleStolenBase = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await addStolenBase();
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 80;

  return (
    <>
      <HitTypePicker
        visible={showHitPicker}
        onSelect={handleHitType}
        onCancel={() => setShowHitPicker(false)}
      />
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

        <ContextToggle value={currentContext} onChange={setCurrentContext} />

        <View style={[styles.statsRow, { marginTop: 14 }]}>
          <StatCard
            label="Batting Avg"
            value={formatAvg(stats.avg)}
            highlight
            large
          />
        </View>

        <View style={styles.statsRow}>
          <StatCard label="Hits" value={stats.hits} />
          <StatCard label="At Bats" value={stats.atBats} />
          <StatCard label="On Base" value={stats.onBase} />
        </View>

        <View style={styles.buttonsSection}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            Tap to record
          </Text>
          <View style={styles.buttons}>
            <ActionButton
              result="Hit"
              onPress={handleAction}
              disabled={adding || loading}
            />
            <ActionButton
              result="Out"
              onPress={handleAction}
              disabled={adding || loading}
            />
          </View>
          <View style={[styles.buttons, { marginTop: 12 }]}>
            <ActionButton
              result="Walk"
              onPress={handleAction}
              disabled={adding || loading}
            />
          </View>
        </View>

        {currentContext === "Game" && (
          <View style={styles.sbSection}>
            <View style={styles.sbRow}>
              <View>
                <Text
                  style={[
                    styles.sectionLabel,
                    { color: colors.mutedForeground },
                  ]}
                >
                  Stolen Bases · This Game
                </Text>
                <Text style={[styles.sbCount, { color: colors.foreground }]}>
                  {currentGameStolenBases}
                </Text>
              </View>
              <Pressable
                onPress={handleStolenBase}
                style={[
                  styles.sbButton,
                  { backgroundColor: colors.avgHighlight },
                ]}
              >
                <Text style={styles.sbButtonText}>+ Stolen Base</Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 0 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  title: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  toggleWrapper: {
    flexDirection: "row",
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  toggleOption: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  toggleText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  buttonsSection: { marginTop: 20 },
  sectionLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 12,
  },
  buttons: { flexDirection: "row", gap: 10 },
  sbSection: { marginTop: 24 },
  sbRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sbCount: {
    fontFamily: "Inter_700Bold",
    fontSize: 40,
    letterSpacing: -1,
  },
  sbButton: {
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  sbButtonText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: "#0f172a",
  },
  pickerOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  pickerSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  pickerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    textAlign: "center",
    marginBottom: 20,
    letterSpacing: -0.3,
  },
  hitTypeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 12,
  },
  hitTypeBtn: {
    flex: 1,
    minWidth: "45%",
    borderRadius: 16,
    paddingVertical: 22,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  hitTypeAbbr: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    color: "#fff",
    letterSpacing: -0.5,
  },
  hitTypeName: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
  },
  cancelBtn: {
    paddingVertical: 14,
    alignItems: "center",
  },
  cancelText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
  },
});
