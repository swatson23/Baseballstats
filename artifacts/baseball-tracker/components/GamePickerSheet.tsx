import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GameEntry, useAtBats } from "@/context/AtBatContext";
import { useColors } from "@/hooks/useColors";

interface GamePickerSheetProps {
  season: string;
  selectedGameId: string | null;
  onSelect: (game: GameEntry) => void;
  onNewGame: () => void;
  onClose: () => void;
}

function formatDate(dateStr: string): string {
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = months[parseInt(parts[1], 10) - 1] ?? parts[1];
  return `${month} ${parseInt(parts[2], 10)}, ${parts[0]}`;
}

export function GamePickerSheet({
  season,
  selectedGameId,
  onSelect,
  onNewGame,
  onClose,
}: GamePickerSheetProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { games, getGameStats } = useAtBats();

  const seasonGames = games
    .filter((g) => g.season === season)
    .sort((a, b) => b.date.localeCompare(a.date));

  const bottomPad = Platform.OS === "ios" ? insets.bottom + 12 : 20;

  function fmtAvg(n: number) {
    if (n === 0) return ".000";
    return n.toFixed(3).replace("0.", ".");
  }

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={styles.overlay} onPress={onClose} />
      <View
        style={[
          styles.sheet,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            paddingBottom: bottomPad,
          },
        ]}
      >
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <Text style={[styles.title, { color: colors.foreground }]}>Select Game</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{season}</Text>

        <Pressable
          onPress={onNewGame}
          style={({ pressed }) => [
            styles.newGameBtn,
            {
              backgroundColor: pressed ? colors.primary + "cc" : colors.primary,
            },
          ]}
        >
          <Feather name="plus" size={18} color="#fff" />
          <Text style={styles.newGameText}>+ New Game</Text>
        </Pressable>

        <FlatList
          data={seasonGames}
          keyExtractor={(g) => g.id}
          style={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No games this season
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const stats = getGameStats(item.id);
            const selected = item.id === selectedGameId;
            return (
              <Pressable
                onPress={() => onSelect(item)}
                style={({ pressed }) => [
                  styles.row,
                  {
                    backgroundColor: selected
                      ? colors.avgHighlight + "18"
                      : pressed
                      ? colors.accent
                      : "transparent",
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <View style={styles.rowContent}>
                  <View style={styles.rowLeft}>
                    <Text
                      style={[styles.opponent, { color: colors.foreground }]}
                      numberOfLines={1}
                    >
                      {item.opponent_team || "Unknown Opponent"}
                    </Text>
                    <Text style={[styles.rowDate, { color: colors.mutedForeground }]}>
                      {formatDate(item.date)}
                    </Text>
                    <Text style={[styles.rowStats, { color: colors.mutedForeground }]}>
                      AVG {fmtAvg(stats.avg)} · {stats.atBats} AB · {stats.stolenBases} SB
                    </Text>
                  </View>
                  {selected && (
                    <Feather name="check-circle" size={20} color={colors.avgHighlight} />
                  )}
                </View>
              </Pressable>
            );
          }}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingTop: 12,
    maxHeight: "80%",
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 14,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    textAlign: "center",
    marginBottom: 2,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    textAlign: "center",
    marginBottom: 16,
  },
  newGameBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 12,
  },
  newGameText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
  list: {
    maxHeight: 380,
  },
  row: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  rowContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowLeft: {
    flex: 1,
    gap: 2,
  },
  opponent: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
  rowDate: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  rowStats: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 2,
  },
  empty: {
    paddingVertical: 32,
    alignItems: "center",
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
  },
});
