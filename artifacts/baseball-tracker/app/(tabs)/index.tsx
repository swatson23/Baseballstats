import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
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
  SubType,
  useAtBats,
} from "@/context/AtBatContext";
import { useColors } from "@/hooks/useColors";

function formatAvg(avg: number): string {
  if (avg === 0) return ".000";
  return avg.toFixed(3).replace("0.", ".");
}

const RESULT_META: Record<
  AtBatResult,
  { title: string; color: string; options: { label: string; abbr: string }[] }
> = {
  Hit: {
    title: "What kind of hit?",
    color: "#16a34a",
    options: [
      { label: "Single", abbr: "1B" },
      { label: "Double", abbr: "2B" },
      { label: "Triple", abbr: "3B" },
      { label: "Home Run", abbr: "HR" },
    ],
  },
  Walk: {
    title: "How did they get on?",
    color: "#d97706",
    options: [
      { label: "Walk", abbr: "BB" },
      { label: "Intentional Walk", abbr: "IBB" },
      { label: "Hit By Pitch", abbr: "HBP" },
    ],
  },
  Out: {
    title: "How were they out?",
    color: "#dc2626",
    options: [
      { label: "Strikeout", abbr: "K" },
      { label: "Ground Out", abbr: "GO" },
      { label: "Fly Out", abbr: "FO" },
      { label: "Line Out", abbr: "LO" },
      { label: "Pop Out", abbr: "PO" },
      { label: "Double Play", abbr: "DP" },
      { label: "Fielder's Choice", abbr: "FC" },
    ],
  },
};

function SubTypePicker({
  result,
  onSelect,
  onCancel,
}: {
  result: AtBatResult | null;
  onSelect: (st: SubType) => void;
  onCancel: () => void;
}) {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  if (!result) return null;
  const meta = RESULT_META[result];
  const bottomPad = Platform.OS === "ios" ? insets.bottom + 8 : 20;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onCancel}>
      <Pressable style={styles.pickerOverlay} onPress={onCancel} />
      <View
        style={[
          styles.pickerSheet,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            paddingBottom: bottomPad,
          },
        ]}
      >
        <View style={[styles.handle, { backgroundColor: colors.border }]} />

        {/* Colored header strip */}
        <View style={[styles.pickerHeader, { backgroundColor: meta.color + "22" }]}>
          <Text style={[styles.pickerTitle, { color: meta.color }]}>
            {meta.title}
          </Text>
        </View>

        {/* Option rows */}
        <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
          {meta.options.map(({ label, abbr }, idx) => (
            <Pressable
              key={label}
              onPress={async () => {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                onSelect(label as SubType);
              }}
              style={({ pressed }) => [
                styles.optionRow,
                {
                  backgroundColor: pressed
                    ? meta.color + "18"
                    : "transparent",
                  borderBottomColor: colors.border,
                  borderBottomWidth:
                    idx < meta.options.length - 1 ? StyleSheet.hairlineWidth : 0,
                },
              ]}
            >
              {/* Abbreviation badge */}
              <View
                style={[
                  styles.abbrBadge,
                  { backgroundColor: meta.color },
                ]}
              >
                <Text style={styles.abbrText}>{abbr}</Text>
              </View>

              {/* Label */}
              <Text style={[styles.optionLabel, { color: colors.foreground }]}>
                {label}
              </Text>

              {/* Arrow */}
              <Feather name="chevron-right" size={18} color={colors.border} />
            </Pressable>
          ))}
        </ScrollView>

        {/* Cancel */}
        <Pressable
          onPress={onCancel}
          style={[styles.cancelRow, { borderTopColor: colors.border }]}
        >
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
  return (
    <View
      style={[
        styles.segControl,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      {(["Practice", "Game"] as AtBatContext[]).map((opt) => {
        const active = value === opt;
        const activeColor = opt === "Game" ? colors.hit : colors.walk;
        return (
          <Pressable
            key={opt}
            onPress={() => onChange(opt)}
            style={[
              styles.segment,
              active && { backgroundColor: activeColor },
            ]}
          >
            <Text
              style={[
                styles.segText,
                { color: active ? "#fff" : colors.mutedForeground },
              ]}
            >
              {opt === "Practice" ? "⚙  Practice" : "🏟  Game"}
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
  const [pendingResult, setPendingResult] = useState<AtBatResult | null>(null);

  const stats = getStats(currentSeason);

  const topPad = insets.top + 16;
  const bottomPad = insets.bottom + 60;

  const handleAction = async (result: AtBatResult) => {
    if (adding) return;
    setPendingResult(result);
  };

  const handleSubType = async (st: SubType) => {
    if (!pendingResult) return;
    setPendingResult(null);
    setAdding(true);
    await addAtBat(pendingResult, st);
    setAdding(false);
  };

  const handleStolenBase = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await addStolenBase();
  };

  return (
    <>
      <SubTypePicker
        result={pendingResult}
        onSelect={handleSubType}
        onCancel={() => setPendingResult(null)}
      />
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPad, paddingBottom: bottomPad },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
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

        {/* Practice / Game toggle */}
        <ContextToggle value={currentContext} onChange={setCurrentContext} />

        {/* Stats */}
        <View style={styles.statsSection}>
          <View style={styles.statsRow}>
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
        </View>

        {/* Action buttons */}
        <View style={styles.buttonsSection}>
          <Text
            style={[styles.sectionLabel, { color: colors.mutedForeground }]}
          >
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
          <View style={[styles.buttons, { marginTop: 10 }]}>
            <ActionButton
              result="Walk"
              onPress={handleAction}
              disabled={adding || loading}
            />
          </View>
        </View>

        {/* Stolen bases (game mode only) */}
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
  content: { paddingHorizontal: 16 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  title: { fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },

  // Segmented control (Practice / Game)
  segControl: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  segment: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  segText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },

  statsSection: { marginTop: 16, gap: 10 },
  statsRow: { flexDirection: "row", gap: 10 },
  buttonsSection: { marginTop: 24 },
  sectionLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 12,
  },
  buttons: { flexDirection: "row", gap: 10 },
  sbSection: { marginTop: 28 },
  sbRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sbCount: {
    fontFamily: "Inter_700Bold",
    fontSize: 44,
    letterSpacing: -1,
    marginTop: 4,
  },
  sbButton: {
    borderRadius: 14,
    paddingHorizontal: 22,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  sbButtonText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: "#0f172a",
  },

  // Picker sheet
  pickerOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.65)" },
  pickerSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingTop: 12,
    maxHeight: "75%",
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 12,
  },
  pickerHeader: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginBottom: 4,
  },
  pickerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    letterSpacing: -0.3,
  },

  // Option rows
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    gap: 16,
  },
  abbrBadge: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  abbrText: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: "#fff",
    letterSpacing: -0.3,
  },
  optionLabel: {
    flex: 1,
    fontFamily: "Inter_500Medium",
    fontSize: 17,
  },

  // Cancel
  cancelRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 4,
  },
  cancelText: { fontFamily: "Inter_500Medium", fontSize: 16 },
});
