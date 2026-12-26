import React, { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import HoldButton from "../components/HoldButton";
import SignFace from "../components/SignFace";
import Torch from "../components/Torch";
import useFrame from "../hooks/useFrame";
import useFullBeam from "../hooks/useFullBeam";
import useSound from "../hooks/useSound";
import { getPattern, getRoadPattern, inkOn } from "../lib/patterns";
import { SIGNS } from "../lib/signs";
import { F } from "../theme";

const LOOK_MS = 1700;
const THANKS_MS = 3500;
const THANKS = SIGNS.find((s) => s.id === "thanks");

// Look first towards the nearest lane.
const lookSteps = (traffic) => {
  const [near, far] = traffic === "left" ? ["right", "left"] : ["left", "right"];
  return [
    { say: `Look ${near}`, word: near },
    { say: `Look ${far}`, word: far },
    { say: `And ${near} again. Go only when it's clear.`, word: near },
  ];
};

// `play` names a fun light to show off: no prompts, no chirp, just the light.
export default function Light({ settings, play, onStop }) {
  const insets = useSafeAreaInsets();
  const { frames } = play ? getPattern(play) : getRoadPattern(settings.pattern);
  const { color, torch } = useFrame(frames);
  const startedAt = useRef(Date.now());
  const [step, setStep] = useState(settings.lookPrompt && !play ? 0 : null);
  const [thanking, setThanking] = useState(false);
  const steps = lookSteps(settings.traffic);

  useFullBeam();
  useSound("chirp", settings.sound && !play && step === null, 1000);

  // Spoken as well as shown, so your eyes stay on the road and not the phone.
  useEffect(() => {
    if (step === null) return;
    Speech.speak(steps[step].say, { language: "en", rate: 1.05 });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    const last = step === steps.length - 1;
    const timer = setTimeout(() => setStep(last ? null : step + 1), last ? LOOK_MS * 1.6 : LOOK_MS);
    return () => clearTimeout(timer);
  }, [step]);

  useEffect(() => () => void Speech.stop(), []);

  useEffect(() => {
    if (!thanking) return;
    const timer = setTimeout(() => setThanking(false), THANKS_MS);
    return () => clearTimeout(timer);
  }, [thanking]);

  const ink = inkOn(color);
  const word = step === null ? null : steps[step].word;

  return (
    <View style={[styles.screen, { backgroundColor: color }]}>
      {settings.torch && <Torch on={torch} />}

      {thanking ? (
        <SignFace sign={THANKS} />
      ) : (
        <View style={styles.middle}>
          {word && (
            <>
              <Text allowFontScaling={false} style={[styles.arrow, { color: ink }]}>
                {word === "left" ? "←" : "→"}
              </Text>
              <Text allowFontScaling={false} style={[styles.word, { color: ink }]}>
                Look {word}
              </Text>
            </>
          )}
        </View>
      )}

      <View style={[styles.controls, { paddingBottom: insets.bottom + 20 }]}>
        <HoldButton style={{ flex: 1 }} onHeld={() => onStop(Date.now() - startedAt.current)} />
        {!play && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Show the driver a thank you sign"
            onPress={() => setThanking(true)}
            style={({ pressed }) => [styles.thanks, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.thanksText}>Thanks!</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  middle: { flex: 1, alignItems: "center", justifyContent: "center" },
  arrow: { fontFamily: F.sign, fontSize: 190, lineHeight: 210 },
  word: { fontFamily: F.sign, fontSize: 48, lineHeight: 58 },
  controls: { flexDirection: "row", gap: 12, paddingHorizontal: 20, paddingTop: 12 },
  thanks: { minHeight: 64, borderRadius: 32, backgroundColor: "#111418", justifyContent: "center", paddingHorizontal: 24 },
  thanksText: { fontFamily: F.strong, fontSize: 19, color: "#FFA51F" },
});
