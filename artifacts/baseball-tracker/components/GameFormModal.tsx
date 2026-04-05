import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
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
import { GameEntry, useAtBats } from "@/context/AtBatContext";
import { useColors } from "@/hooks/useColors";

interface GameFormModalProps {
  initialDate?: string;
  initialOpponent?: string;
  initialSeason?: string;
  editingGame?: GameEntry;
  seasons: string[];
  onSave: (game: GameEntry) => void;
  onClose: () => void;
}

function todayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function GameFormModal({
  initialDate,
  initialOpponent = "",
  initialSeason,
  editingGame,
  seasons,
  onSave,
  onClose,
}: GameFormModalProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { createGame, updateGame } = useAtBats();

  const [date, setDate] = useState(
    editingGame?.date ?? initialDate ?? todayStr()
  );
  const [opponent, setOpponent] = useState(
    editingGame?.opponent_team ?? initialOpponent
  );
  const [season, setSeason] = useState(
    editingGame?.season ?? initialSeason ?? seasons[0] ?? "2026 Spring"
  );
  const [saving, setSaving] = useState(false);

  const bottomPad = Platform.OS === "ios" ? insets.bottom + 12 : 16;

  const handleSave = async () => {
    const trimmedDate = date.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) {
      Alert.alert("Invalid Date", "Please enter a date in YYYY-MM-DD format.");
      return;
    }
    setSaving(true);
    try {
      if (editingGame) {
        await updateGame(editingGame.id, {
          date: trimmedDate,
          opponent_team: opponent.trim(),
          season,
        });
        onSave({ ...editingGame, date: trimmedDate, opponent_team: opponent.trim(), season });
      } else {
        const game = await createGame(trimmedDate, opponent.trim(), season);
        onSave(game);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={styles.overlay} onPress={onClose} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.kav}
      >
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.background,
              paddingBottom: bottomPad,
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >
            <View style={styles.headerRow}>
              <Text style={[styles.title, { color: colors.foreground }]}>
                {editingGame ? "Edit Game" : "New Game"}
              </Text>
              <Pressable onPress={onClose} hitSlop={14}>
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </Pressable>
            </View>

            <Text style={[styles.label, { color: colors.mutedForeground }]}>Date</Text>
            <TextInput
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="numbers-and-punctuation"
              style={[
                styles.input,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
            />

            <Text style={[styles.label, { color: colors.mutedForeground }]}>Opponent Team</Text>
            <TextInput
              value={opponent}
              onChangeText={setOpponent}
              placeholder="e.g. Red Sox"
              placeholderTextColor={colors.mutedForeground}
              autoCorrect={false}
              style={[
                styles.input,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
            />

            <Text style={[styles.label, { color: colors.mutedForeground }]}>Season</Text>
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
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <Pressable
              onPress={onClose}
              style={[
                styles.footerBtn,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.footerBtnText, { color: colors.mutedForeground }]}>
                Cancel
              </Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              disabled={saving}
              style={[
                styles.footerBtn,
                styles.footerSaveBtn,
                { backgroundColor: colors.primary, opacity: saving ? 0.7 : 1 },
              ]}
            >
              <Text style={[styles.footerBtnText, { color: "#fff" }]}>
                {saving ? "Saving…" : editingGame ? "Update" : "Create Game"}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  kav: { position: "absolute", bottom: 0, left: 0, right: 0 },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "85%",
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 4,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 8,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    marginBottom: 20,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
  },
  label: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    minHeight: 46,
  },
  seasonRow: {
    flexDirection: "row",
    gap: 8,
    paddingBottom: 4,
  },
  seasonChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
  },
  seasonChipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  footer: {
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
