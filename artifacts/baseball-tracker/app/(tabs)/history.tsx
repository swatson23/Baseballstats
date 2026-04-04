import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  AtBat,
  AtBatContext,
  AtBatResult,
  HitType,
  useAtBats,
} from "@/context/AtBatContext";
import { useColors } from "@/hooks/useColors";

const RESULT_COLORS: Record<string, string> = {
  Hit: "#16a34a",
  Out: "#dc2626",
  Walk: "#d97706",
};

const CONTEXT_COLORS: Record<string, string> = {
  Practice: "#d97706",
  Game: "#16a34a",
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function OptionChip<T extends string>({
  label,
  active,
  color,
  onPress,
}: {
  label: string;
  active: boolean;
  color?: string;
  onPress: () => void;
}) {
  const colors = useColors();
  const bg = active ? (color ?? colors.primary) : colors.card;
  const border = active ? (color ?? colors.primary) : colors.border;
  const textColor = active ? "#fff" : colors.mutedForeground;
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, { backgroundColor: bg, borderColor: border }]}
    >
      <Text style={[styles.chipText, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

function EditModal({
  item,
  seasons,
  onClose,
}: {
  item: AtBat;
  seasons: string[];
  onClose: () => void;
}) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { updateAtBat, deleteAtBat } = useAtBats();

  const [result, setResult] = useState<AtBatResult>(item.result);
  const [hitType, setHitType] = useState<HitType | undefined>(item.hit_type);
  const [context, setContext] = useState<AtBatContext>(item.context);
  const [season, setSeason] = useState(item.season);
  const [gameId, setGameId] = useState(item.game_id ?? "");

  const handleSave = async () => {
    if (result === "Hit" && !hitType) {
      Alert.alert("Missing Hit Type", "Please select a hit type.");
      return;
    }
    await updateAtBat(item.id, {
      result,
      hit_type: result === "Hit" ? hitType : undefined,
      context,
      season,
      game_id: gameId.trim() || undefined,
    });
    onClose();
  };

  const handleDelete = () => {
    Alert.alert("Delete", "Remove this at-bat permanently?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteAtBat(item.id);
          onClose();
        },
      },
    ]);
  };

  const bottomPad = Platform.OS === "web" ? 24 : insets.bottom + 12;

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.editOverlay} onPress={onClose} />
      <View
        style={[
          styles.editSheet,
          { backgroundColor: colors.background, paddingBottom: bottomPad },
        ]}
      >
        <View style={[styles.editHandle, { backgroundColor: colors.border }]} />

        <ScrollView
          style={styles.editScroll}
          contentContainerStyle={styles.editContent}
          bounces={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.editHeaderRow}>
            <Text style={[styles.editTitle, { color: colors.foreground }]}>
              Edit At-Bat
            </Text>
            <View style={styles.editHeaderActions}>
              <Pressable onPress={handleDelete} hitSlop={8} style={styles.editDeleteBtn}>
                <Feather name="trash-2" size={18} color={colors.destructive} />
              </Pressable>
            </View>
          </View>

          <Text style={[styles.editSectionLabel, { color: colors.mutedForeground }]}>
            Result
          </Text>
          <View style={styles.chipRow}>
            {(["Hit", "Out", "Walk"] as AtBatResult[]).map((r) => (
              <OptionChip
                key={r}
                label={r}
                active={result === r}
                color={RESULT_COLORS[r]}
                onPress={() => {
                  setResult(r);
                  if (r !== "Hit") setHitType(undefined);
                }}
              />
            ))}
          </View>

          {result === "Hit" && (
            <>
              <Text style={[styles.editSectionLabel, { color: colors.mutedForeground }]}>
                Hit Type
              </Text>
              <View style={styles.chipRow}>
                {(["Single", "Double", "Triple", "Home Run"] as HitType[]).map((ht) => (
                  <OptionChip
                    key={ht}
                    label={ht}
                    active={hitType === ht}
                    color={RESULT_COLORS["Hit"]}
                    onPress={() => setHitType(ht)}
                  />
                ))}
              </View>
            </>
          )}

          <Text style={[styles.editSectionLabel, { color: colors.mutedForeground }]}>
            Context
          </Text>
          <View style={styles.chipRow}>
            {(["Practice", "Game"] as AtBatContext[]).map((c) => (
              <OptionChip
                key={c}
                label={c === "Practice" ? "⚙ Practice" : "🏟 Game"}
                active={context === c}
                color={CONTEXT_COLORS[c]}
                onPress={() => setContext(c)}
              />
            ))}
          </View>

          <Text style={[styles.editSectionLabel, { color: colors.mutedForeground }]}>
            Season
          </Text>
          <View style={styles.chipRow}>
            {seasons.map((s) => (
              <OptionChip
                key={s}
                label={s}
                active={season === s}
                onPress={() => setSeason(s)}
              />
            ))}
          </View>

          <Text style={[styles.editSectionLabel, { color: colors.mutedForeground }]}>
            Game ID (optional)
          </Text>
          <TextInput
            value={gameId}
            onChangeText={setGameId}
            placeholder="e.g. game-abc123"
            placeholderTextColor={colors.mutedForeground}
            style={[
              styles.textInput,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.foreground,
              },
            ]}
          />

          <Text style={[styles.editMeta, { color: colors.mutedForeground }]}>
            Recorded: {formatDate(item.date)} at {formatTime(item.date)}
          </Text>
        </ScrollView>

        <View style={[styles.editFooter, { borderTopColor: colors.border }]}>
          <Pressable
            onPress={onClose}
            style={[styles.footerBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Text style={[styles.footerBtnText, { color: colors.mutedForeground }]}>
              Cancel
            </Text>
          </Pressable>
          <Pressable
            onPress={handleSave}
            style={[styles.footerBtn, styles.footerSaveBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.footerBtnText, { color: "#fff" }]}>Save</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function AtBatRow({
  item,
  onPress,
}: {
  item: AtBat;
  onPress: () => void;
}) {
  const colors = useColors();
  const resultColor = RESULT_COLORS[item.result] ?? colors.mutedForeground;
  const ctxColor = CONTEXT_COLORS[item.context] ?? colors.mutedForeground;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: pressed ? colors.accent : colors.card, borderColor: colors.border },
      ]}
    >
      <View style={[styles.resultBadge, { backgroundColor: resultColor + "22" }]}>
        <Text style={[styles.resultText, { color: resultColor }]}>{item.result}</Text>
        {item.hit_type && (
          <Text style={[styles.hitTypeText, { color: resultColor }]}>
            {item.hit_type === "Home Run" ? "HR" :
              item.hit_type === "Single" ? "1B" :
              item.hit_type === "Double" ? "2B" : "3B"}
          </Text>
        )}
      </View>
      <View style={styles.rowMeta}>
        <View style={styles.rowTopLine}>
          <Text style={[styles.rowDate, { color: colors.foreground }]}>
            {formatDate(item.date)}
          </Text>
          <View style={[styles.ctxPill, { backgroundColor: ctxColor + "22" }]}>
            <Text style={[styles.ctxText, { color: ctxColor }]}>
              {item.context === "Practice" ? "⚙" : "🏟"} {item.context}
            </Text>
          </View>
        </View>
        <Text style={[styles.rowTime, { color: colors.mutedForeground }]}>
          {formatTime(item.date)} · {item.season}
        </Text>
      </View>
      <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
    </Pressable>
  );
}

export default function HistoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { atBats, seasons, resetAll } = useAtBats();
  const [filterSeason, setFilterSeason] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<AtBat | null>(null);

  const displayed = filterSeason
    ? atBats.filter((e) => e.season === filterSeason)
    : atBats;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 80;

  const handleReset = () => {
    Alert.alert(
      "Reset All Data",
      "This will permanently delete all at-bats and game data. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Reset", style: "destructive", onPress: resetAll },
      ]
    );
  };

  const handleExport = () => {
    const header = "id,date,season,game_id,context,result,hit_type";
    const rows = atBats.map(
      (e) =>
        `${e.id},${e.date},${JSON.stringify(e.season)},${e.game_id ?? ""},${e.context},${e.result},${e.hit_type ?? ""}`
    );
    const csv = [header, ...rows].join("\n");
    Alert.alert(
      "Export Data (CSV)",
      csv.slice(0, 600) + (csv.length > 600 ? "\n..." : ""),
      [{ text: "OK" }]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {editingItem && (
        <EditModal
          item={editingItem}
          seasons={seasons}
          onClose={() => setEditingItem(null)}
        />
      )}

      <View
        style={[styles.headerArea, { paddingTop: topPad + 16, paddingHorizontal: 16 }]}
      >
        <View style={styles.topRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>History</Text>
          <View style={styles.topActions}>
            <Pressable onPress={handleExport} style={styles.iconBtn} hitSlop={8}>
              <Feather name="download" size={18} color={colors.mutedForeground} />
            </Pressable>
            <Pressable onPress={handleReset} style={styles.iconBtn} hitSlop={8}>
              <Feather name="trash" size={18} color={colors.destructive} />
            </Pressable>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterRow}
        >
          <Pressable
            onPress={() => setFilterSeason(null)}
            style={[
              styles.filterChip,
              {
                backgroundColor: filterSeason === null ? colors.primary : colors.card,
                borderColor: filterSeason === null ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.filterChipText,
                { color: filterSeason === null ? colors.primaryForeground : colors.mutedForeground },
              ]}
            >
              All
            </Text>
          </Pressable>
          {seasons.map((s) => (
            <Pressable
              key={s}
              onPress={() => setFilterSeason(s === filterSeason ? null : s)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: filterSeason === s ? colors.primary : colors.card,
                  borderColor: filterSeason === s ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  { color: filterSeason === s ? colors.primaryForeground : colors.mutedForeground },
                ]}
              >
                {s}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={displayed}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <AtBatRow item={item} onPress={() => setEditingItem(item)} />
        )}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: bottomPad, paddingHorizontal: 16 },
        ]}
        scrollEnabled={!!displayed.length}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="clipboard" size={36} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No at-bats recorded yet
            </Text>
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerArea: { paddingBottom: 12 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  title: { fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  topActions: { flexDirection: "row", gap: 12 },
  iconBtn: { padding: 4 },
  filterScroll: { marginBottom: 4 },
  filterRow: { flexDirection: "row", gap: 8 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  filterChipText: { fontFamily: "Inter_500Medium", fontSize: 12 },
  list: { paddingTop: 12 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    gap: 12,
  },
  resultBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, minWidth: 50, alignItems: "center" },
  resultText: { fontFamily: "Inter_700Bold", fontSize: 13 },
  hitTypeText: { fontFamily: "Inter_600SemiBold", fontSize: 11, marginTop: 1 },
  rowMeta: { flex: 1, gap: 3 },
  rowTopLine: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rowDate: { fontFamily: "Inter_500Medium", fontSize: 14 },
  rowTime: { fontFamily: "Inter_400Regular", fontSize: 12 },
  ctxPill: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  ctxText: { fontFamily: "Inter_600SemiBold", fontSize: 11 },
  empty: { alignItems: "center", justifyContent: "center", paddingTop: 80, gap: 12 },
  emptyText: { fontFamily: "Inter_500Medium", fontSize: 15 },

  editOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.65)" },
  editSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    maxHeight: "90%",
  },
  editHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: "center", marginTop: 12, marginBottom: 4 },
  editScroll: { flexGrow: 0 },
  editContent: { paddingHorizontal: 20, paddingBottom: 8 },
  editHeaderRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 12, marginBottom: 16 },
  editTitle: { fontFamily: "Inter_700Bold", fontSize: 20 },
  editHeaderActions: { flexDirection: "row", gap: 12 },
  editDeleteBtn: { padding: 4 },
  editSectionLabel: { fontFamily: "Inter_500Medium", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8, marginTop: 4 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  chipText: { fontFamily: "Inter_500Medium", fontSize: 13 },
  textInput: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, fontFamily: "Inter_400Regular", fontSize: 14, marginBottom: 12 },
  editMeta: { fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 4, marginBottom: 8 },
  editFooter: { flexDirection: "row", gap: 10, paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1 },
  footerBtn: { flex: 1, borderRadius: 12, paddingVertical: 14, alignItems: "center", borderWidth: 1 },
  footerSaveBtn: { borderWidth: 0 },
  footerBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
});
