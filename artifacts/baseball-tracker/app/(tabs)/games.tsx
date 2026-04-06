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
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GameEntry, GameStats, useAtBats } from "@/context/AtBatContext";
import { GameFormModal } from "@/components/GameFormModal";
import { useColors } from "@/hooks/useColors";
import { useSubscription } from "@/lib/revenuecat";

function fmt(n: number): string {
  return n === 0 ? ".000" : n.toFixed(3).replace("0.", ".");
}

function formatDate(dateStr: string): string {
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const month = months[parseInt(parts[1], 10) - 1] ?? parts[1];
  return `${month} ${parseInt(parts[2], 10)}, ${parts[0]}`;
}

function GameDetailSheet({
  game,
  stats,
  seasons,
  onClose,
  onDeleted,
  onUpdated,
}: {
  game: GameEntry;
  stats: GameStats;
  seasons: string[];
  onClose: () => void;
  onDeleted: () => void;
  onUpdated: (updated: GameEntry) => void;
}) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { deleteGame } = useAtBats();
  const [showEdit, setShowEdit] = useState(false);

  const bottomPad = Platform.OS === "ios" ? insets.bottom + 12 : 20;

  const handleDelete = () => {
    Alert.alert(
      "Delete Game",
      "This will permanently delete the game record. At-bats linked to this game will be moved to Practice context.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteGame(game.id);
            onDeleted();
          },
        },
      ]
    );
  };

  return (
    <Modal
      visible
      animationType="slide"
      transparent
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={detailStyles.overlay} onPress={onClose} />
      <View
        style={[
          detailStyles.sheet,
          {
            backgroundColor: colors.background,
            paddingBottom: bottomPad,
          },
        ]}
      >
        <View style={[detailStyles.handle, { backgroundColor: colors.border }]} />

        <ScrollView
          bounces={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={detailStyles.content}
        >
          <View style={detailStyles.headerRow}>
            <View style={detailStyles.headerLeft}>
              <Text style={[detailStyles.opponent, { color: colors.foreground }]}>
                {game.opponent_team || "Unknown Opponent"}
              </Text>
              <Text style={[detailStyles.date, { color: colors.mutedForeground }]}>
                {formatDate(game.date)}
              </Text>
              <View
                style={[
                  detailStyles.seasonChip,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[detailStyles.seasonChipText, { color: colors.mutedForeground }]}>
                  {game.season}
                </Text>
              </View>
            </View>
            <View style={detailStyles.headerActions}>
              <Pressable
                onPress={() => setShowEdit(true)}
                style={[detailStyles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Feather name="edit-2" size={16} color={colors.mutedForeground} />
              </Pressable>
              <Pressable
                onPress={handleDelete}
                style={[detailStyles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Feather name="trash-2" size={16} color={colors.destructive} />
              </Pressable>
            </View>
          </View>

          <View style={[detailStyles.statRow, { borderColor: colors.border }]}>
            {[
              { label: "AVG", value: fmt(stats.avg), color: colors.avgHighlight },
              { label: "OBP", value: fmt(stats.obp), color: colors.avgHighlight },
              { label: "SLG", value: fmt(stats.slugging), color: "#f87171" },
            ].map((item, i) => (
              <React.Fragment key={item.label}>
                {i > 0 && <View style={[detailStyles.divider, { backgroundColor: colors.border }]} />}
                <View style={detailStyles.statCell}>
                  <Text style={[detailStyles.statValue, { color: item.color }]}>{item.value}</Text>
                  <Text style={[detailStyles.statLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
                </View>
              </React.Fragment>
            ))}
          </View>

          <View style={[detailStyles.statRow, { borderColor: colors.border }]}>
            {(
              [
                { label: "Hits", value: stats.hits, color: undefined },
                { label: "AB", value: stats.atBats, color: undefined },
                { label: "Walks", value: stats.walks, color: undefined },
                { label: "Outs", value: stats.outs, color: undefined },
                { label: "SB", value: stats.stolenBases, color: colors.avgHighlight },
              ] as { label: string; value: number; color: string | undefined }[]
            ).map((item, i) => (
              <React.Fragment key={item.label}>
                {i > 0 && <View style={[detailStyles.divider, { backgroundColor: colors.border }]} />}
                <View style={detailStyles.statCell}>
                  <Text style={[detailStyles.statValue, { color: item.color ?? colors.foreground }]}>
                    {item.value}
                  </Text>
                  <Text style={[detailStyles.statLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
                </View>
              </React.Fragment>
            ))}
          </View>

          <Text style={[detailStyles.sectionTitle, { color: "#16a34a" }]}>Hit Breakdown</Text>
          <View style={detailStyles.breakGrid}>
            {[
              { label: "Single", value: stats.hitBreakdown.singles },
              { label: "Double", value: stats.hitBreakdown.doubles },
              { label: "Triple", value: stats.hitBreakdown.triples },
              { label: "Home Run", value: stats.hitBreakdown.homeRuns },
            ].map((item) => (
              <View
                key={item.label}
                style={[detailStyles.breakCell, { backgroundColor: "#16a34a14", borderColor: "#16a34a30" }]}
              >
                <Text style={[detailStyles.breakNum, { color: "#16a34a" }]}>{item.value}</Text>
                <Text style={[detailStyles.breakLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
              </View>
            ))}
          </View>

          <Text style={[detailStyles.sectionTitle, { color: "#d97706" }]}>Walk Breakdown</Text>
          <View style={detailStyles.breakGrid}>
            {[
              { label: "Walk", value: stats.walkBreakdown.walks },
              { label: "Int. Walk", value: stats.walkBreakdown.intentionalWalks },
              { label: "HBP", value: stats.walkBreakdown.hitByPitch },
            ].map((item) => (
              <View
                key={item.label}
                style={[detailStyles.breakCell, { backgroundColor: "#d9770614", borderColor: "#d9770630" }]}
              >
                <Text style={[detailStyles.breakNum, { color: "#d97706" }]}>{item.value}</Text>
                <Text style={[detailStyles.breakLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
              </View>
            ))}
          </View>

          <Text style={[detailStyles.sectionTitle, { color: "#dc2626" }]}>Out Breakdown</Text>
          <View style={detailStyles.breakGrid}>
            {[
              { label: "K", value: stats.outBreakdown.strikeouts },
              { label: "GO", value: stats.outBreakdown.groundOuts },
              { label: "FO", value: stats.outBreakdown.flyOuts },
              { label: "LO", value: stats.outBreakdown.lineOuts },
              { label: "PO", value: stats.outBreakdown.popOuts },
              { label: "DP", value: stats.outBreakdown.doublePlays },
              { label: "FC", value: stats.outBreakdown.fieldersChoices },
            ].map((item) => (
              <View
                key={item.label}
                style={[detailStyles.breakCell, { backgroundColor: "#dc262614", borderColor: "#dc262630" }]}
              >
                <Text style={[detailStyles.breakNum, { color: "#dc2626" }]}>{item.value}</Text>
                <Text style={[detailStyles.breakLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      {showEdit && (
        <GameFormModal
          editingGame={game}
          seasons={seasons}
          onSave={(updated) => {
            setShowEdit(false);
            onUpdated(updated);
          }}
          onClose={() => setShowEdit(false)}
        />
      )}
    </Modal>
  );
}

export default function GamesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isSubscribed, showPaywall } = useSubscription();
  const { atBats, games, seasons, getGameStats, createGame } = useAtBats();
  const isAtLimit = atBats.length >= 10 && !isSubscribed;
  const [selectedGame, setSelectedGame] = useState<GameEntry | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);

  const topPad = insets.top + 16;
  const bottomPad = insets.bottom + 60;

  const sortedGames = [...games].sort((a, b) => b.date.localeCompare(a.date));

  const seasonGroups: { season: string; games: GameEntry[] }[] = [];
  for (const game of sortedGames) {
    const existing = seasonGroups.find((g) => g.season === game.season);
    if (existing) {
      existing.games.push(game);
    } else {
      seasonGroups.push({ season: game.season, games: [game] });
    }
  }

  type ListItem =
    | { type: "header"; season: string; key: string }
    | { type: "game"; game: GameEntry; key: string };

  const listItems: ListItem[] = [];
  for (const group of seasonGroups) {
    listItems.push({ type: "header", season: group.season, key: "header-" + group.season });
    for (const game of group.games) {
      listItems.push({ type: "game", game, key: "game-" + game.id });
    }
  }

  const selectedGameStats = selectedGame ? getGameStats(selectedGame.id) : null;

  return (
    <View style={[listStyles.container, { backgroundColor: colors.background }]}>
      {selectedGame && selectedGameStats && (
        <GameDetailSheet
          game={selectedGame}
          stats={selectedGameStats}
          seasons={seasons}
          onClose={() => setSelectedGame(null)}
          onDeleted={() => setSelectedGame(null)}
          onUpdated={(updated) => setSelectedGame(updated)}
        />
      )}

      {showNewForm && (
        <GameFormModal
          seasons={seasons}
          onSave={() => setShowNewForm(false)}
          onClose={() => setShowNewForm(false)}
        />
      )}

      <FlatList
        data={listItems}
        keyExtractor={(item) => item.key}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          listStyles.list,
          { paddingTop: topPad, paddingBottom: bottomPad, paddingHorizontal: 16 },
        ]}
        ListHeaderComponent={
          <View style={listStyles.headerArea}>
            <Text style={[listStyles.title, { color: colors.foreground }]}>Games</Text>
            <Pressable
              onPress={() => {
                if (isAtLimit) { showPaywall("feature_gate"); return; }
                setShowNewForm(true);
              }}
              style={[listStyles.addBtn, { backgroundColor: colors.primary }]}
            >
              <Feather name="plus" size={18} color="#fff" />
            </Pressable>
          </View>
        }
        renderItem={({ item }) => {
          if (item.type === "header") {
            return (
              <Text style={[listStyles.seasonHeader, { color: colors.mutedForeground }]}>
                {item.season}
              </Text>
            );
          }
          const { game } = item;
          const stats = getGameStats(game.id);
          return (
            <Pressable
              onPress={() => setSelectedGame(game)}
              style={({ pressed }) => [
                listStyles.gameRow,
                {
                  backgroundColor: pressed ? colors.accent : colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={listStyles.gameRowContent}>
                <View style={listStyles.gameRowLeft}>
                  <Text style={[listStyles.opponentText, { color: colors.foreground }]} numberOfLines={1}>
                    {game.opponent_team || "Unknown Opponent"}
                  </Text>
                  <Text style={[listStyles.gameDateText, { color: colors.mutedForeground }]}>
                    {formatDate(game.date)}
                  </Text>
                  <Text style={[listStyles.gameStatsText, { color: colors.mutedForeground }]}>
                    AVG {fmt(stats.avg)} · {stats.atBats} AB · {stats.stolenBases} SB
                  </Text>
                </View>
                <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
              </View>
            </Pressable>
          );
        }}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        ListEmptyComponent={
          <View style={listStyles.empty}>
            <Feather name="shield" size={36} color={colors.mutedForeground} />
            <Text style={[listStyles.emptyText, { color: colors.mutedForeground }]}>
              No games yet — tap + to add one
            </Text>
          </View>
        }
      />
    </View>
  );
}

const detailStyles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  sheet: {
    position: "absolute",
    bottom: 0, left: 0, right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "92%",
  },
  handle: {
    width: 36, height: 4, borderRadius: 2,
    alignSelf: "center",
    marginTop: 12, marginBottom: 4,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  headerLeft: { flex: 1, gap: 4 },
  opponent: { fontFamily: "Inter_700Bold", fontSize: 22, letterSpacing: -0.3 },
  date: { fontFamily: "Inter_400Regular", fontSize: 14 },
  seasonChip: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 2,
  },
  seasonChipText: { fontFamily: "Inter_500Medium", fontSize: 12 },
  headerActions: { flexDirection: "row", gap: 8, marginLeft: 12 },
  actionBtn: {
    width: 36, height: 36, borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  statRow: {
    flexDirection: "row",
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 10,
  },
  statCell: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
  },
  statValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
  },
  statLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    marginTop: 2,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    marginVertical: 8,
  },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    marginTop: 16,
    marginBottom: 8,
  },
  breakGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  breakCell: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minWidth: 64,
    alignItems: "center",
  },
  breakNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
  },
  breakLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    marginTop: 2,
  },
});

const listStyles = StyleSheet.create({
  container: { flex: 1 },
  list: {},
  headerArea: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  title: { fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  addBtn: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: "center", justifyContent: "center",
  },
  seasonHeader: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: 12,
    marginBottom: 8,
  },
  gameRow: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  gameRowContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  gameRowLeft: { flex: 1, gap: 3 },
  opponentText: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  gameDateText: { fontFamily: "Inter_400Regular", fontSize: 12 },
  gameStatsText: { fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyText: { fontFamily: "Inter_500Medium", fontSize: 15, textAlign: "center" },
});
