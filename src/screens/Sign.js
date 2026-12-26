import React from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import HoldButton from "../components/HoldButton";
import SignFace from "../components/SignFace";
import useFullBeam from "../hooks/useFullBeam";
import { C } from "../theme";

export default function Sign({ sign, onStop }) {
  const insets = useSafeAreaInsets();
  useFullBeam();
  return (
    <View style={styles.screen}>
      <SignFace sign={sign} style={{ paddingTop: insets.top }} />
      <HoldButton label="Hold to close" onHeld={onStop} style={[styles.close, { marginBottom: insets.bottom + 8 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.asphalt },
  close: { marginHorizontal: 20, marginTop: 8 },
});
