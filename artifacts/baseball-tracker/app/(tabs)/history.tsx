import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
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
  GameEntry,
  SubType,
  getSubTypesForResult,
  useAtBats,
} from "@/context/AtBatContext";
import { GameFormModal } from "@/components/GameFormModal";
import { GamePickerSheet } from "@/components/GamePickerSheet";
import { useColors } from "@/hooks/useColors";
import { useSubscription } from "@/lib/revenuecat";

const RESULT_COLORS: Record<string, string> = {
  Hit: "#16a34a",
  Out: "#dc2626",
  Walk: "#d97706",
};

const CONTEXT_COLORS: Record<string, string> = {
  Practice: "#d97706",
  Game: "#16a34a",
};

const SUB_TYPE_ABBR: Record<string, string> = {
  Single: "1B",
  Double: "2B",
  Triple: "3B",
  "Home Run": "HR",
  Walk: "BB",
  "Intentional Walk": "IBB",
  "Hit By Pitch": "HBP",
  Strikeout: "K",
  "Ground Out": "GO",
  "Fly Out": "FO",
  "Line Out": "LO",
  "Pop Out": "PO",
  "Double Play": "DP",
  "Fielder's Choice": "FC",
};

function formatDate(dateStr: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const parts = dateStr.split("-");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const month = months[parseInt(parts[1], 10) - 1] ?? parts[1];
    return `${month} ${parseInt(parts[2], 10)}, ${parts[0]}`;
  }
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function toDateInput(dateStr: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function todayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  colors: colorMap,
}: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
  colors?: Record<string, string>;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        editStyles.segControl,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        const activeColor = colorMap?.[opt.value] ?? colors.primary;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={[
              editStyles.segment,
              active && { backgroundColor: activeColor },
            ]}
          >
            <Text
              style={[
                editStyles.segText,
                { color: active ? "#fff" : colors.mutedForeground },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function SubTypeList({
  options,
  value,
  onChange,
  accentColor,
}: {
  options: SubType[];
  value: SubType;
  onChange: (st: SubType) => void;
  accentColor: string;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        editStyles.subTypeList,
        { borderColor: colors.border },
      ]}
    >
      {options.map((st, idx) => {
        const active = value === st;
        const abbr = SUB_TYPE_ABBR[st] ?? st;
        return (
          <Pressable
            key={st}
            onPress={() => onChange(st)}
            style={({ pressed }) => [
              editStyles.subTypeRow,
              {
                backgroundColor: active
                  ? accentColor + "14"
                  : pressed
                  ? colors.accent
                  : "transparent",
                borderBottomColor: colors.border,
                borderBottomWidth:
                  idx < options.length - 1 ? StyleSheet.hairlineWidth : 0,
              },
            ]}
          >
            <View
              style={[
                editStyles.subTypeBadge,
                {
                  backgroundColor: active ? accentColor : accentColor + "22",
                  borderColor: accentColor,
                },
              ]}
            >
              <Text
                style={[
                  editStyles.subTypeBadgeText,
                  { color: active ? "#fff" : accentColor },
                ]}
              >
                {abbr}
              </Text>
            </View>

            <Text
              style={[
                editStyles.subTypeLabel,
                {
                  color: active ? accentColor : colors.foreground,
                  fontFamily: active ? "Inter_600SemiBold" : "Inter_400Regular",
                },
              ]}
            >
              {st}
            </Text>

            {active && (
              <Feather name="check" size={18} color={accentColor} />
            )}
          </Pressable>
        );
      })}
    </View>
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
  const { updateAtBat, deleteAtBat, games } = useAtBats();

  const [result, setResult] = useState<AtBatResult>(item.result);
  const [subType, setSubType] = useState<SubType>(item.sub_type);
  const [context, setContext] = useState<AtBatContext>(item.context);
  const [season, setSeason] = useState(item.season);
  const [gameRef, setGameRef] = useState<string | undefined>(item.game_ref);
  const [dateStr, setDateStr] = useState(toDateInput(item.date));
  const [saving, setSaving] = useState(false);
  const [showGamePicker, setShowGamePicker] = useState(false);
  const [showGameForm, setShowGameForm] = useState(false);

  const validSubTypes = getSubTypesForResult(result);
  const subTypeColor = RESULT_COLORS[result];

  const linkedGame = gameRef ? games.find((g) => g.id === gameRef) : undefined;

  const handleResultChange = (r: AtBatResult) => {
    setResult(r);
    setSubType(getSubTypesForResult(r)[0]);
  };

  const handleContextChange = (c: AtBatContext) => {
    setContext(c);
    if (c === "Practice") {
      setGameRef(undefined);
    } else {
      setShowGamePicker(true);
    }
  };

  const handleGameSelected = (game: GameEntry) => {
    setGameRef(game.id);
    setDateStr(game.date);
    setSeason(game.season);
    setShowGamePicker(false);
  };

  const handleSave = async () => {
    if (!validSubTypes.includes(subType)) {
      Alert.alert("Invalid Sub-Type", "Please select a valid sub-type.");
      return;
    }
    if (context === "Game" && !gameRef) {
      Alert.alert("No Game Selected", "Please select a game for this at-bat.");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
      Alert.alert("Invalid Date", "Please enter a date in YYYY-MM-DD format.");
      return;
    }
    setSaving(true);
    await updateAtBat(item.id, {
      result,
      sub_type: subType,
      context,
      season,
      game_ref: context === "Game" ? gameRef : undefined,
      date: dateStr.trim(),
    });
    setSaving(false);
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

  const bottomPad = Platform.OS === "ios" ? insets.bottom + 12 : 16;

  return (
    <>
      <Modal
        visible
        animationType="slide"
        transparent
        onRequestClose={onClose}
        statusBarTranslucent
      >
        <Pressable style={styles.editOverlay} onPress={onClose} />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.editKav}
        >
          <View
            style={[
              styles.editSheet,
              {
                backgroundColor: colors.background,
                paddingBottom: bottomPad,
              },
            ]}
          >
            <View
              style={[styles.editHandle, { backgroundColor: colors.border }]}
            />

            <ScrollView
              bounces={false}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.editContent}
            >
              <View style={styles.editHeaderRow}>
                <Text style={[styles.editTitle, { color: colors.foreground }]}>
                  Edit At-Bat
                </Text>
                <Pressable onPress={handleDelete} hitSlop={14}>
                  <Feather name="trash-2" size={20} color={colors.destructive} />
                </Pressable>
              </View>

              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
                Result
              </Text>
              <SegmentedControl
                options={[
                  { label: "Hit", value: "Hit" as AtBatResult },
                  { label: "Out", value: "Out" as AtBatResult },
                  { label: "Walk", value: "Walk" as AtBatResult },
                ]}
                value={result}
                onChange={handleResultChange}
                colors={RESULT_COLORS}
              />

              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
                Sub-Type
              </Text>
              <SubTypeList
                options={validSubTypes}
                value={subType}
                onChange={setSubType}
                accentColor={subTypeColor}
              />

              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
                Context
              </Text>
              <SegmentedControl
                options={[
                  { label: "⚙  Practice", value: "Practice" as AtBatContext },
                  { label: "🏟  Game", value: "Game" as AtBatContext },
                ]}
                value={context}
                onChange={handleContextChange}
                colors={CONTEXT_COLORS}
              />

              {context === "Game" && (
                <>
                  <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
                    Game
                  </Text>
                  <Pressable
                    onPress={() => setShowGamePicker(true)}
                    style={[
                      styles.gameRefRow,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <View style={styles.gameRefLeft}>
                      {linkedGame ? (
                        <>
                          <Text style={[styles.gameRefOpponent, { color: colors.foreground }]} numberOfLines={1}>
                            {linkedGame.opponent_team || "Unknown Opponent"}
                          </Text>
                          <Text style={[styles.gameRefDate, { color: colors.mutedForeground }]}>
                            {formatDate(linkedGame.date)}
                          </Text>
                        </>
                      ) : (
                        <Text style={[styles.gameRefPlaceholder, { color: colors.mutedForeground }]}>
                          No game selected
                        </Text>
                      )}
                    </View>
                    <Text style={[styles.gameRefChange, { color: colors.avgHighlight }]}>
                      {linkedGame ? "Change" : "Select"}
                    </Text>
                  </Pressable>
                </>
              )}

              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
                Season
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.seasonRow}
              >
                {seasons.map((s) => {
                  const active = season === s;
                  return (
                    <Pressable
                      key={s}
                      onPress={() => setSeason(s)}
                      style={[
                        styles.seasonChip,
                        {
                          backgroundColor: active ? colors.primary : colors.card,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.seasonChipText,
                          {
                            color: active
                              ? colors.primaryForeground
                              : colors.mutedForeground,
                          },
                        ]}
                      >
                        {s}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
                Date
              </Text>
              <View style={styles.dateRow}>
                <TextInput
                  value={dateStr}
                  onChangeText={setDateStr}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.mutedForeground}
                  keyboardType="numbers-and-punctuation"
                  style={[
                    styles.textInput,
                    styles.dateInput,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      color: colors.foreground,
                    },
                  ]}
                />
                <Pressable
                  onPress={() => setDateStr(todayStr())}
                  style={[
                    styles.nowBtn,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <Text
                    style={[
                      styles.nowBtnText,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    Today
                  </Text>
                </Pressable>
              </View>
            </ScrollView>

            <View style={[styles.editFooter, { borderTopColor: colors.border }]}>
              <Pressable
                onPress={onClose}
                style={[
                  styles.footerBtn,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text
                  style={[
                    styles.footerBtnText,
                    { color: colors.mutedForeground },
                  ]}
                >
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                onPress={handleSave}
                disabled={saving}
                style={[
                  styles.footerBtn,
                  styles.footerSaveBtn,
                  {
                    backgroundColor: colors.primary,
                    opacity: saving ? 0.7 : 1,
                  },
                ]}
              >
                <Text style={[styles.footerBtnText, { color: "#fff" }]}>
                  {saving ? "Saving…" : "Save"}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {showGamePicker && (
        <GamePickerSheet
          season={season}
          selectedGameId={gameRef ?? null}
          onSelect={handleGameSelected}
          onNewGame={() => {
            setShowGamePicker(false);
            setShowGameForm(true);
          }}
          onClose={() => {
            if (!gameRef && context === "Game") {
              setContext("Practice");
            }
            setShowGamePicker(false);
          }}
        />
      )}

      {showGameForm && (
        <GameFormModal
          initialSeason={season}
          seasons={seasons}
          onSave={(game) => {
            setGameRef(game.id);
            setDateStr(game.date);
            setShowGameForm(false);
          }}
          onClose={() => setShowGameForm(false)}
        />
      )}
    </>
  );
}

function AtBatRow({ item, onPress }: { item: AtBat; onPress: () => void }) {
  const colors = useColors();
  const { games } = useAtBats();
  const resultColor = RESULT_COLORS[item.result] ?? colors.mutedForeground;
  const ctxColor = CONTEXT_COLORS[item.context] ?? colors.mutedForeground;
  const abbr = item.sub_type
    ? SUB_TYPE_ABBR[item.sub_type] ?? item.sub_type
    : item.result;

  const linkedGame = item.game_ref
    ? games.find((g) => g.id === item.game_ref)
    : undefined;

  const opponentLabel = item.context === "Game" && linkedGame
    ? (linkedGame.opponent_team || "Unknown Opponent")
    : null;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? colors.accent : colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={[styles.resultBadge, { backgroundColor: resultColor + "22" }]}>
        <Text style={[styles.resultAbbr, { color: resultColor }]}>{abbr}</Text>
        <Text style={[styles.resultLabel, { color: resultColor + "aa" }]}>
          {item.result}
        </Text>
      </View>
      <View style={styles.rowMeta}>
        <View style={styles.rowTopLine}>
          <Text
            style={[styles.rowDate, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {formatDate(item.date)}
          </Text>
          <View style={[styles.ctxPill, { backgroundColor: ctxColor + "22" }]}>
            <Text style={[styles.ctxText, { color: ctxColor }]}>
              {item.context === "Practice" ? "⚙" : "🏟"} {item.context}
            </Text>
          </View>
        </View>
        <Text
          style={[styles.rowSubDetail, { color: colors.mutedForeground }]}
          numberOfLines={1}
        >
          {item.sub_type}
          {opponentLabel ? ` · vs ${opponentLabel}` : ""}
          {" · "}
          {item.season}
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
  const { isSubscribed, showPaywall, resetLimitFlag } = useSubscription();
  const isAtLimit = atBats.length >= 10 && !isSubscribed;
  const [filterSeason, setFilterSeason] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<AtBat | null>(null);

  const displayed = filterSeason
    ? atBats.filter((e) => e.season === filterSeason)
    : atBats;

  const topPad = insets.top + 16;
  const bottomPad = insets.bottom + 60;

  const handleExport = () => {
    const header = "id,date,season,game_ref,context,result,sub_type";
    const rows = atBats.map(
      (e) =>
        `${e.id},${e.date},${JSON.stringify(e.season)},${e.game_ref ?? ""},${e.context},${e.result},${e.sub_type ?? ""}`
    );
    const csv = [header, ...rows].join("\n");
    Alert.alert(
      "Export (CSV)",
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
        style={[
          styles.headerArea,
          {
            paddingTop: topPad,
            paddingHorizontal: 16,
            backgroundColor: colors.background,
          },
        ]}
      >
        <View style={styles.topRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            History
          </Text>
          <View style={styles.topActions}>
            <Pressable onPress={handleExport} hitSlop={10}>
              <Feather name="download" size={20} color={colors.mutedForeground} />
            </Pressable>
            <Pressable
              onPress={() =>
                Alert.alert(
                  "Reset All Data",
                  "This will permanently delete all at-bats and game data. This cannot be undone.",
                  [
                    { text: "Cancel", style: "cancel" },
                    {
                      text: "Reset",
                      style: "destructive",
                      onPress: async () => {
                        await resetAll();
                        await resetLimitFlag();
                      },
                    },
                  ]
                )
              }
              hitSlop={10}
            >
              <Feather name="trash" size={20} color={colors.destructive} />
            </Pressable>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
          style={styles.filterScroll}
        >
          {[null, ...seasons].map((s) => {
            const active = filterSeason === s;
            return (
              <Pressable
                key={s ?? "all"}
                onPress={() => setFilterSeason(s)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    {
                      color: active
                        ? colors.primaryForeground
                        : colors.mutedForeground,
                    },
                  ]}
                >
                  {s ?? "All"}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={displayed}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <AtBatRow
            item={item}
            onPress={() => {
              if (isAtLimit) {
                showPaywall("feature_gate");
                return;
              }
              setEditingItem(item);
            }}
          />
        )}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: bottomPad, paddingHorizontal: 16 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather
              name="clipboard"
              size={36}
              color={colors.mutedForeground}
            />
            <Text
              style={[styles.emptyText, { color: colors.mutedForeground }]}
            >
              No at-bats recorded yet
            </Text>
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
      />
    </View>
  );
}

const editStyles = StyleSheet.create({
  segControl: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
    gap: 4,
    marginBottom: 2,
  },
  segment: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  segText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  subTypeList: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 2,
  },
  subTypeRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 14,
  },
  subTypeBadge: {
    width: 42,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  subTypeBadgeText: { fontFamily: "Inter_700Bold", fontSize: 13 },
  subTypeLabel: { flex: 1, fontSize: 16 },
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerArea: { paddingBottom: 12 },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  title: { fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  topActions: { flexDirection: "row", gap: 18, alignItems: "center" },
  filterScroll: { marginBottom: 2 },
  filterRow: { flexDirection: "row", gap: 8, paddingBottom: 4 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipText: { fontFamily: "Inter_500Medium", fontSize: 12 },
  list: { paddingTop: 12 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderWidth: 1,
    gap: 12,
  },
  resultBadge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    minWidth: 52,
    alignItems: "center",
  },
  resultAbbr: { fontFamily: "Inter_700Bold", fontSize: 15 },
  resultLabel: { fontFamily: "Inter_400Regular", fontSize: 10, marginTop: 1 },
  rowMeta: { flex: 1, gap: 4, minWidth: 0 },
  rowTopLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  rowDate: { fontFamily: "Inter_500Medium", fontSize: 14, flexShrink: 1 },
  rowSubDetail: { fontFamily: "Inter_400Regular", fontSize: 12 },
  ctxPill: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2, flexShrink: 0 },
  ctxText: { fontFamily: "Inter_600SemiBold", fontSize: 11 },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyText: { fontFamily: "Inter_500Medium", fontSize: 15 },

  editOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  editKav: { position: "absolute", bottom: 0, left: 0, right: 0 },
  editSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "90%",
    minHeight: 200,
  },
  editHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 4,
  },
  editContent: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    paddingTop: 4,
  },
  editHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    marginBottom: 20,
  },
  editTitle: { fontFamily: "Inter_700Bold", fontSize: 20 },
  sectionLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 16,
  },
  gameRefRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  gameRefLeft: { flex: 1, gap: 2 },
  gameRefOpponent: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  gameRefDate: { fontFamily: "Inter_400Regular", fontSize: 12 },
  gameRefPlaceholder: { fontFamily: "Inter_400Regular", fontSize: 14, fontStyle: "italic" },
  gameRefChange: { fontFamily: "Inter_500Medium", fontSize: 13 },
  seasonRow: { flexDirection: "row", gap: 8, paddingBottom: 4 },
  seasonChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
  },
  seasonChipText: { fontFamily: "Inter_500Medium", fontSize: 13 },
  dateRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  textInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    minHeight: 46,
  },
  dateInput: { flex: 1 },
  nowBtn: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 46,
  },
  nowBtnText: { fontFamily: "Inter_500Medium", fontSize: 13 },
  editFooter: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  footerBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
    borderWidth: 1,
  },
  footerSaveBtn: { borderWidth: 0 },
  footerBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
});
