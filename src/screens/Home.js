import React, { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { useCameraPermissions } from "expo-camera";
import Crossing from "../components/Crossing";
import Globe from "../components/Globe";
import { Body, Heading, Lamp } from "../components/ui";
import useFrame from "../hooks/useFrame";
import { moonAt, moonNote, moonPath } from "../lib/moon";
import { lastSevenNights, rankFor, totalCrossings } from "../lib/nights";
import { getRoadPattern, PATTERNS } from "../lib/patterns";
import { C, F } from "../theme";

const Moon = ({ phase, size = 34 }) => (
  <Svg width={size} height={size}>
    <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={C.kerbHigh} />
    <Path d={moonPath(phase, size / 2)} fill={C.paint} />
  </Svg>
);

const rankLine = (total) => {
  if (!total) return "Each night you use it paints in a stripe.";
  const { name, next } = rankFor(total);
  const count = `${total} ${total === 1 ? "crossing" : "crossings"} lit. You're a ${name.toLowerCase()}.`;
  return next ? `${count}\n${next.left} more to ${next.name.toLowerCase()}.` : count;
};

export default function Home({ settings, update, nights, onCross, onPlay }) {
  const { width, height } = useWindowDimensions();
  const [, askForCamera] = useCameraPermissions();
  const now = new Date();
  const moon = moonAt(now);
  const pattern = getRoadPattern(settings.pattern);
  const content = Math.min(width, 480) - 40;
  const globe = Math.min(content * 0.66, height * 0.3, 260);

  const toggleTorch = async () => {
    if (settings.torch) return update({ torch: false });
    if (Platform.OS === "web") return update({ torch: true });
    const { granted } = await askForCamera();
    if (granted) update({ torch: true });
    else
      Alert.alert(
        "Flashlight needs the camera",
        "Phones only switch the flashlight on through the camera. Nothing is ever recorded. You can allow it in your phone's settings.",
      );
  };

  return (
    <ScrollView contentContainerStyle={[styles.page, { width: content + 40 }]}>
      <View accessible style={styles.moon}>
        <Moon phase={moon.phase} />
        <View>
          <Text style={styles.moonName}>{moon.name}</Text>
          <Text style={styles.moonNote}>{moonNote(moon)}</Text>
        </View>
      </View>

      <Globe size={globe} label="Cross" caption={pattern.label} onPress={onCross} hint="Turns the safety light on" />

      <View style={{ gap: 10 }}>
        <Crossing width={content} week={lastSevenNights(nights, now)} />
        <Body style={{ textAlign: "center", fontSize: 15 }}>{rankLine(totalCrossings(nights))}</Body>
      </View>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <Lamp label="Flashlight" on={settings.torch} onPress={toggleTorch} />
        <Lamp label="Chirp" on={settings.sound} onPress={() => update({ sound: !settings.sound })} />
        <Lamp label="Look prompts" on={settings.lookPrompt} onPress={() => update({ lookPrompt: !settings.lookPrompt })} />
      </View>

      <Group title="Crossing light" group="road" selected={pattern} onPick={(id) => update({ pattern: id })}>
        With friends? Pick the same light and your phones flash in time.
      </Group>
      <Group title="Just for fun" group="fun" onPick={onPlay}>
        Tap to play one. Your crossing light stays as it is.
      </Group>
    </ScrollView>
  );
}

const Group = ({ title, group, selected, onPick, children }) => (
  <View style={{ gap: 12 }}>
    <Heading>{title}</Heading>
    <Body>{children}</Body>
    <View accessibilityRole={selected && "radiogroup"} style={{ gap: 2, borderRadius: 16, overflow: "hidden" }}>
      {PATTERNS.filter((p) => p.group === group).map((p) => (
        <PatternRow key={p.id} pattern={p} pickable={!!selected} on={p.id === selected?.id} onPress={() => onPick(p.id)} />
      ))}
    </View>
  </View>
);

const PatternRow = ({ pattern, pickable, on, onPress }) => (
  <Pressable
    accessibilityRole={pickable ? "radio" : "button"}
    aria-checked={pickable ? on : undefined}
    accessibilityLabel={`${pattern.label}. ${pattern.note}`}
    onPress={onPress}
    style={({ pressed }) => [styles.row, on && { backgroundColor: C.kerbHigh }, pressed && { opacity: 0.7 }]}
  >
    {on ? <LiveSwatch frames={pattern.frames} /> : <StillSwatch frames={pattern.frames} />}
    <View style={{ flex: 1 }}>
      <Text style={styles.rowLabel}>{pattern.label}</Text>
      <Text style={styles.moonNote}>{pattern.note}</Text>
    </View>
    {pickable ? <View style={[styles.radio, on && styles.radioOn]} /> : <Text style={styles.play}>Play</Text>}
  </Pressable>
);

const LiveSwatch = ({ frames }) => <View style={[styles.swatch, { backgroundColor: useFrame(frames).color }]} />;

// Every colour in the pattern, side by side.
const StillSwatch = ({ frames }) => {
  const [colors] = useState(() => {
    const seen = [...new Set(frames.map((f) => f.color))].filter((c) => c !== "#000000");
    const stride = Math.ceil(seen.length / 12);
    return seen.filter((_, i) => i % stride === 0);
  });
  return (
    <View style={styles.swatch}>
      {colors.map((c) => (
        <View key={c} style={{ flex: 1, backgroundColor: c }} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  page: { alignSelf: "center", paddingHorizontal: 20, paddingTop: 16, paddingBottom: 32, gap: 28 },
  moon: { flexDirection: "row", alignItems: "center", gap: 12 },
  moonName: { fontFamily: F.strong, fontSize: 17, lineHeight: 22, color: C.paint },
  moonNote: { fontFamily: F.body, fontSize: 15, lineHeight: 20, color: C.paintDim },
  row: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: C.kerb, padding: 14, minHeight: 72 },
  rowLabel: { fontFamily: F.strong, fontSize: 17, lineHeight: 23, color: C.paint },
  swatch: { width: 56, height: 40, borderRadius: 8, overflow: "hidden", flexDirection: "row", backgroundColor: C.ink },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: C.line },
  play: { fontFamily: F.strong, fontSize: 16, color: C.amber },
  radioOn: { borderColor: C.amber, borderWidth: 6 },
});
