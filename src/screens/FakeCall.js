import React, { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, Vibration, View } from "react-native";
import { useKeepAwake } from "expo-keep-awake";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PhoneIcon } from "../components/Icons";
import useSound from "../hooks/useSound";

const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

const LINES = ["Hey! Yes, I can see you.", "I'm walking towards you now.", "Stay on the line with me."];

// Uses the system font and plain call colours on purpose, so it passes for the
// phone's own call screen.
export default function FakeCall({ caller, delay, onStop }) {
  const insets = useSafeAreaInsets();
  const [phase, setPhase] = useState(delay ? "waiting" : "ringing");
  const [hint, setHint] = useState(true);
  const [seconds, setSeconds] = useState(0);

  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  useSound("ring", phase === "ringing");

  useEffect(() => {
    if (phase === "waiting") {
      const ring = setTimeout(() => setPhase("ringing"), delay * 1000);
      const hide = setTimeout(() => setHint(false), 3000);
      return () => {
        clearTimeout(ring);
        clearTimeout(hide);
      };
    }
    if (phase === "ringing" && Platform.OS !== "web") {
      Vibration.vibrate([0, 900, 1100], true);
      return () => Vibration.cancel();
    }
    if (phase === "talking") {
      const tick = setInterval(() => setSeconds((s) => s + 1), 1000);
      return () => clearInterval(tick);
    }
  }, [phase]);

  if (phase === "waiting") {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${caller} will ring in ${delay} seconds. Long press to cancel.`}
        delayLongPress={700}
        onLongPress={onStop}
        style={styles.black}
      >
        {hint && (
          <Text style={styles.hint}>
            {caller} rings in {delay} seconds.{"\n"}The screen stays black until then. Hold to cancel.
          </Text>
        )}
      </Pressable>
    );
  }

  const talking = phase === "talking";
  return (
    <View style={[styles.call, { paddingTop: insets.top + 72, paddingBottom: insets.bottom + 56 }]}>
      <View style={{ alignItems: "center", gap: 8 }}>
        <Text style={styles.small}>{talking ? clock(seconds) : "Incoming call"}</Text>
        <Text style={styles.name} numberOfLines={2}>{caller}</Text>
        {!talking && <Text style={styles.small}>Mobile</Text>}
      </View>
      {talking && (
        <View style={{ gap: 10, alignItems: "center" }}>
          {LINES.map((l) => (
            <Text key={l} style={styles.line}>{l}</Text>
          ))}
        </View>
      )}
      <View style={styles.buttons}>
        <CallButton label={talking ? "End" : "Decline"} color="#E5383B" down onPress={onStop} />
        {!talking && <CallButton label="Answer" color="#2DA44E" onPress={() => setPhase("talking")} />}
      </View>
    </View>
  );
}

const CallButton = ({ label, color, down, onPress }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{ alignItems: "center", gap: 10 }}>
    <View style={[styles.round, { backgroundColor: color }]}>
      <PhoneIcon color="#fff" size={34} down={down} />
    </View>
    <Text style={styles.small}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  black: { flex: 1, backgroundColor: "#000", alignItems: "center", justifyContent: "center", padding: 40 },
  hint: { color: "#8a8a8a", fontSize: 16, lineHeight: 24, textAlign: "center" },
  call: { flex: 1, backgroundColor: "#1b2430", justifyContent: "space-between", paddingHorizontal: 24 },
  name: { color: "#fff", fontSize: 40, fontWeight: "400", textAlign: "center" },
  small: { color: "#c3cad3", fontSize: 17 },
  line: { color: "#8d98a5", fontSize: 16 },
  buttons: { flexDirection: "row", justifyContent: "space-evenly" },
  round: { width: 76, height: 76, borderRadius: 38, alignItems: "center", justifyContent: "center" },
});
