import React, { useEffect, useRef } from "react";
import { Animated, Easing, Platform, Pressable, StyleSheet, Text } from "react-native";
import * as Haptics from "expo-haptics";
import { C, F } from "../theme";

const HOLD_MS = 700;

// A stray thumb or a pocket must not switch the light off halfway across the
// road, so stopping takes a deliberate hold.
export default function HoldButton({ label = "Hold to stop", onHeld, style }) {
  const fill = useRef(new Animated.Value(0)).current;
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const move = (toValue, duration) =>
    Animated.timing(fill, { toValue, duration, easing: Easing.linear, useNativeDriver: Platform.OS !== "web" }).start();

  const finish = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onHeld();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityActions={[{ name: "activate" }]}
      onAccessibilityAction={finish}
      onPressIn={() => {
        move(1, HOLD_MS);
        timer.current = setTimeout(finish, HOLD_MS);
      }}
      onPressOut={() => {
        clearTimeout(timer.current);
        move(0, 150);
      }}
      style={[styles.button, style]}
    >
      <Animated.View style={[styles.fill, { transform: [{ scaleX: fill }] }]} />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 64,
    borderRadius: 32,
    overflow: "hidden",
    backgroundColor: C.asphalt,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  fill: { ...StyleSheet.absoluteFill, backgroundColor: C.amberDeep, transformOrigin: "left" },
  label: { fontFamily: F.strong, fontSize: 19, color: C.paint },
});
