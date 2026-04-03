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
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

interface SeasonPickerProps {
  seasons: string[];
  current: string;
  onChange: (s: string) => void;
}

export function SeasonPicker({ seasons, current, onChange }: SeasonPickerProps) {
  const colors = useColors();
  const [open, setOpen] = useState(false);
  const [newSeason, setNewSeason] = useState("");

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
        <Pressable
          style={styles.overlay}
          onPress={() => setOpen(false)}
        />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              paddingBottom: Platform.OS === "web" ? 24 : 40,
            },
          ]}
        >
          <View style={styles.handle} />
          <Text style={[styles.sheetTitle, { color: colors.foreground }]}>
            Select Season
          </Text>
          <ScrollView style={styles.list} bounces={false}>
            {seasons.map((s) => (
              <Pressable
                key={s}
                onPress={() => handleSelect(s)}
                style={[
                  styles.option,
                  s === current && {
                    backgroundColor: colors.accent,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    {
                      color:
                        s === current ? colors.avgHighlight : colors.foreground,
                    },
                  ]}
                >
                  {s}
                </Text>
                {s === current && (
                  <Feather
                    name="check"
                    size={16}
                    color={colors.avgHighlight}
                  />
                )}
              </Pressable>
            ))}
          </ScrollView>
          <View
            style={[styles.addRow, { borderTopColor: colors.border }]}
          >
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
            />
            <Pressable
              onPress={handleAdd}
              style={[styles.addBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.addBtnText, { color: colors.primaryForeground }]}>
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
    paddingVertical: 8,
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
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingTop: 12,
    maxHeight: 480,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#475569",
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 12,
  },
  list: {
    maxHeight: 260,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 8,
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
    paddingTop: 12,
    borderTopWidth: 1,
    marginTop: 8,
  },
  input: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
  },
  addBtn: {
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  addBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
});
