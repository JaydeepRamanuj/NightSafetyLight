import React, { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import { C, F } from "../theme";

const native = Platform.OS !== "web";

const TINTS = {
  amber: { core: "#FFE3AE", mid: C.amber, edge: C.amberDeep },
  red: { core: "#FFC2B8", mid: C.red, edge: "#9E0F0F" },
};

// The one big lamp on a screen. Everything else stays quiet so a thumb finds it.
export default function Globe({ size, label, caption, tint = "amber", onPress, hint }) {
  const { core, mid, edge } = TINTS[tint];
  const breath = useRef(new Animated.Value(0.75)).current;
  const [down, setDown] = useState(false);
  const halo = size * 1.5;

  useEffect(() => {
    let loop;
    let gone = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((still) => {
        if (still || gone) return;
        const to = (toValue) =>
          Animated.timing(breath, { toValue, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: native });
        loop = Animated.loop(Animated.sequence([to(1), to(0.55)]));
        loop.start();
      });
    return () => {
      gone = true;
      loop?.stop();
    };
  }, [breath]);

  return (
    <View style={{ width: size, height: size, alignSelf: "center" }}>
      <Animated.View
        pointerEvents="none"
        style={{ position: "absolute", left: (size - halo) / 2, top: (size - halo) / 2, opacity: breath }}
      >
        <Svg width={halo} height={halo}>
          <Defs>
            <RadialGradient id={`halo-${tint}`} cx="50%" cy="50%" r="50%">
              <Stop offset="0.6" stopColor={mid} stopOpacity={0.42} />
              <Stop offset="1" stopColor={mid} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={halo / 2} cy={halo / 2} r={halo / 2} fill={`url(#halo-${tint})`} />
        </Svg>
      </Animated.View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={hint}
        onPress={onPress}
        onPressIn={() => setDown(true)}
        onPressOut={() => setDown(false)}
        style={[styles.globe, { borderRadius: size / 2, transform: [{ scale: down ? 0.96 : 1 }] }]}
      >
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id={`globe-${tint}`} cx="50%" cy="42%" r="60%" fx="42%" fy="28%">
              <Stop offset="0" stopColor={core} />
              <Stop offset="0.45" stopColor={mid} />
              <Stop offset="1" stopColor={edge} />
            </RadialGradient>
          </Defs>
          <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#globe-${tint})`} />
        </Svg>
        <Text style={[styles.label, { fontSize: size * 0.24, lineHeight: size * 0.29 }]}>{label}</Text>
        {caption ? <Text style={styles.caption}>{caption}</Text> : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  globe: { width: "100%", height: "100%", alignItems: "center", justifyContent: "center" },
  label: { fontFamily: F.sign, color: C.ink },
  caption: { fontFamily: F.strong, fontSize: 16, color: C.ink },
});
