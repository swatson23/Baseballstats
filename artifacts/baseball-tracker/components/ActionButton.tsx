import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import { Animated, Platform, Pressable, StyleSheet, Text, useWindowDimensions } from "react-native";
import { useColors } from "@/hooks/useColors";
import { AtBatResult } from "@/context/AtBatContext";

interface ActionButtonProps {
  result: AtBatResult;
  onPress: (result: AtBatResult) => void;
  disabled?: boolean;
}

const LABELS: Record<AtBatResult, string> = {
  Hit: "HIT",
  Out: "OUT",
  Walk: "WALK",
};

const SUBLABELS: Record<AtBatResult, string> = {
  Hit: "Single · Double · Triple · HR",
  Out: "K · GO · FO · LO · PO · DP · FC",
  Walk: "BB · IBB · HBP",
};

export function ActionButton({ result, onPress, disabled }: ActionButtonProps) {
  const colors = useColors();
  const { height: screenHeight } = useWindowDimensions();
  const scale = useRef(new Animated.Value(1)).current;

  const bgColor =
    result === "Hit"
      ? colors.hit
      : result === "Out"
      ? colors.out
      : colors.walk;

  // Adaptive vertical padding based on screen height
  const vertPad = screenHeight < 700 ? 22 : 28;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.94,
      useNativeDriver: true,
      speed: 40,
      bounciness: 0,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 6,
    }).start();
  };

  const handlePress = async () => {
    if (disabled) return;
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onPress(result);
  };

  return (
    <Animated.View style={[styles.wrapper, { transform: [{ scale }] }]}>
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={[
          styles.button,
          {
            backgroundColor: bgColor,
            opacity: disabled ? 0.5 : 1,
            paddingVertical: vertPad,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel={LABELS[result]}
      >
        <Text style={styles.label}>{LABELS[result]}</Text>
        <Text style={styles.sublabel}>{SUBLABELS[result]}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  button: {
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  label: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    letterSpacing: 1,
  },
  sublabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
    marginTop: 4,
    textAlign: "center",
    paddingHorizontal: 8,
  },
});
