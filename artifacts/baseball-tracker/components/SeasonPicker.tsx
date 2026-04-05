import React, { useState } from "react";
import {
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
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

interface SeasonPickerProps {
  seasons: string[];
  current: string;
  onChange: (s: string) => void;
}

export function SeasonPicker({ seasons, current, onChange }: SeasonPickerProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [newSeason, setNewSeason] = useState("");

  const bottomPad = Platform.OS === "ios"
    ? insets.bottom + 12
    : Platform.OS === "android"
    ? 16
    : 24;

  const handleSelect = (s: string) => {
    onChange(s);
    setOpen(false);
  };

  const handleAdd = () => {
    const trimmed = newSeason.trim();
    if (!trimmed) return;
    onChange(trimmed);
    setNewSeason("");
    setOpen(false);
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        hitSlop={8}
        style={[
          styles.trigger,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Feather name="calendar" size={14} color={colors.mutedForeground} />
        <Text style={[styles.triggerText, { color: colors.foreground }]}>
          {current}
        </Text>
        <Feather name="chevron-down" size={14} color={colors.mutedForeground} />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setOpen(false)} />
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
          <View
            style={[styles.handle, { backgroundColor: colors.border }]}
          />
          <Text style={[styles.sheetTitle, { color: colors.foreground }]}>
            Select Season
          </Text>
          <ScrollView
            style={styles.list}
            bounces={false}
            keyboardShouldPersistTaps="handled"
          >
            {seasons.map((s) => (
              <Pressable
                key={s}
                onPress={() => handleSelect(s)}
                style={[
                  styles.option,
                  s === current && { backgroundColor: colors.accent },
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    {
                      color:
                        s === current
                          ? colors.avgHighlight
                          : colors.foreground,
                    },
                  ]}
                >
                  {s}
                </Text>
                {s === current && (
                  <Feather name="check" size={16} color={colors.avgHighlight} />
                )}
              </Pressable>
            ))}
          </ScrollView>
          <View style={[styles.addRow, { borderTopColor: colors.border }]}>
            <TextInput
              value={newSeason}
              onChangeText={setNewSeason}
              placeholder="New season name..."
              placeholderTextColor={colors.mutedForeground}
              style={[
                styles.input,
                {
                  color: colors.foreground,
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
              returnKeyType="done"
              onSubmitEditing={handleAdd}
              autoCorrect={false}
            />
            <Pressable
              onPress={handleAdd}
              style={[styles.addBtn, { backgroundColor: colors.primary }]}
            >
              <Text
                style={[
                  styles.addBtnText,
                  { color: colors.primaryForeground },
                ]}
              >
                Add
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
  },
  triggerText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingTop: 12,
    maxHeight: "70%",
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 17,
    textAlign: "center",
    marginBottom: 12,
  },
  list: {
    maxHeight: 280,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 10,
    marginHorizontal: 8,
    marginBottom: 2,
  },
  optionText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
  },
  addRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    marginTop: 8,
  },
  input: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    minHeight: 46,
  },
  addBtn: {
    borderRadius: 10,
    paddingHorizontal: 18,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 46,
  },
  addBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
});
