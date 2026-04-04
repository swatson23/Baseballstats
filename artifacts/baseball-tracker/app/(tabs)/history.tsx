import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AtBat, useAtBats } from "@/context/AtBatContext";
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
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function AtBatRow({
  item,
  onDelete,
}: {
  item: AtBat;
  onDelete: (id: string) => void;
}) {
  const colors = useColors();
  const resultColor = RESULT_COLORS[item.result] ?? colors.mutedForeground;
  const ctxColor = CONTEXT_COLORS[item.context] ?? colors.mutedForeground;

  return (
    <View
      style={[
        styles.row,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View
        style={[
          styles.resultBadge,
          { backgroundColor: resultColor + "22" },
        ]}
      >
        <Text style={[styles.resultText, { color: resultColor }]}>
          {item.result}
        </Text>
      </View>
      <View style={styles.rowMeta}>
        <View style={styles.rowTopLine}>
          <Text style={[styles.rowDate, { color: colors.foreground }]}>
            {formatDate(item.date)}
          </Text>
          <View
            style={[
              styles.ctxPill,
              { backgroundColor: ctxColor + "22" },
            ]}
          >
            <Text style={[styles.ctxText, { color: ctxColor }]}>
              {item.context === "Practice" ? "⚙" : "🏟"} {item.context}
            </Text>
          </View>
        </View>
        <Text style={[styles.rowTime, { color: colors.mutedForeground }]}>
          {formatTime(item.date)} · {item.season}
        </Text>
      </View>
      <Pressable
        onPress={() => {
          Alert.alert("Delete", "Remove this at-bat?", [
            { text: "Cancel", style: "cancel" },
            {
              text: "Delete",
              style: "destructive",
              onPress: () => onDelete(item.id),
            },
          ]);
        }}
        hitSlop={12}
        style={styles.deleteBtn}
      >
        <Feather name="trash-2" size={16} color={colors.mutedForeground} />
      </Pressable>
    </View>
  );
}

export default function HistoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { atBats, deleteAtBat, seasons, resetAll } = useAtBats();
  const [filterSeason, setFilterSeason] = useState<string | null>(null);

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
    const header = "id,date,season,game_id,context,result";
    const rows = atBats.map(
      (e) =>
        `${e.id},${e.date},${JSON.stringify(e.season)},${e.game_id ?? ""},${e.context},${e.result}`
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
      <View
        style={[
          styles.headerArea,
          { paddingTop: topPad + 16, paddingHorizontal: 16 },
        ]}
      >
        <View style={styles.topRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            History
          </Text>
          <View style={styles.topActions}>
            <Pressable
              onPress={handleExport}
              style={styles.iconBtn}
              hitSlop={8}
            >
              <Feather
                name="download"
                size={18}
                color={colors.mutedForeground}
              />
            </Pressable>
            <Pressable
              onPress={handleReset}
              style={styles.iconBtn}
              hitSlop={8}
            >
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
                backgroundColor:
                  filterSeason === null ? colors.primary : colors.card,
                borderColor:
                  filterSeason === null ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.filterChipText,
                {
                  color:
                    filterSeason === null
                      ? colors.primaryForeground
                      : colors.mutedForeground,
                },
              ]}
            >
              All
            </Text>
          </Pressable>
          {seasons.map((s) => (
            <Pressable
              key={s}
              onPress={() =>
                setFilterSeason(s === filterSeason ? null : s)
              }
              style={[
                styles.filterChip,
                {
                  backgroundColor:
                    filterSeason === s ? colors.primary : colors.card,
                  borderColor:
                    filterSeason === s ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  {
                    color:
                      filterSeason === s
                        ? colors.primaryForeground
                        : colors.mutedForeground,
                  },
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
          <AtBatRow item={item} onDelete={deleteAtBat} />
        )}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: bottomPad, paddingHorizontal: 16 },
        ]}
        scrollEnabled={!!displayed.length}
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

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerArea: { paddingBottom: 12 },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  topActions: { flexDirection: "row", gap: 12 },
  iconBtn: { padding: 4 },
  filterScroll: { marginBottom: 4 },
  filterRow: { flexDirection: "row", gap: 8 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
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
  resultBadge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    minWidth: 55,
    alignItems: "center",
  },
  resultText: { fontFamily: "Inter_700Bold", fontSize: 13 },
  rowMeta: { flex: 1, gap: 3 },
  rowTopLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowDate: { fontFamily: "Inter_500Medium", fontSize: 14 },
  rowTime: { fontFamily: "Inter_400Regular", fontSize: 12 },
  ctxPill: {
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  ctxText: { fontFamily: "Inter_600SemiBold", fontSize: 11 },
  deleteBtn: { padding: 4 },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyText: { fontFamily: "Inter_500Medium", fontSize: 15 },
});
