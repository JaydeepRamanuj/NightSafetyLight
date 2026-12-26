import React, { useState } from "react";
import { Alert, Linking, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import HoldButton from "../components/HoldButton";
import Torch from "../components/Torch";
import { Button } from "../components/ui";
import useFrame from "../hooks/useFrame";
import useFullBeam from "../hooks/useFullBeam";
import useSound from "../hooks/useSound";
import { telUrl } from "../lib/contact";
import { SOS_FRAMES } from "../lib/patterns";
import { sendLocation } from "../lib/where";
import { C } from "../theme";

export default function Sos({ settings, onStop }) {
  const insets = useSafeAreaInsets();
  const { color, torch } = useFrame(SOS_FRAMES);
  const [finding, setFinding] = useState(false);
  const [alarm, setAlarm] = useState(settings.alarm); // muting lasts for this SOS only
  const { emergencyNumber, contactName, contactPhone } = settings;

  useFullBeam();
  useSound("alarm", alarm);

  const call = () =>
    Linking.openURL(telUrl(emergencyNumber)).catch(() =>
      Alert.alert("Can't open the dialler", `Call ${emergencyNumber} from your phone app.`),
    );

  const text = async () => {
    setFinding(true);
    try {
      await sendLocation({ phone: contactPhone, urgent: true });
    } catch {
      Alert.alert("Couldn't open a message", "Text or call someone from your phone app.");
    }
    setFinding(false);
  };

  return (
    <View style={styles.screen}>
      <Torch on={torch} />
      <View accessible accessibilityLabel="Flashing SOS in Morse code" style={{ flex: 1, backgroundColor: color }} />
      <View style={[styles.panel, { paddingBottom: insets.bottom + 16 }]}>
        <Button kind="danger" label={`Call ${emergencyNumber}`} onPress={call} />
        <Button
          kind="paint"
          disabled={finding}
          label={finding ? "Finding where you are…" : contactPhone ? `Text ${contactName || "contact"} my location` : "Share my location"}
          onPress={text}
        />
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Button style={{ flex: 1, minHeight: 64 }} label={alarm ? "Mute alarm" : "Sound alarm"} onPress={() => setAlarm(!alarm)} />
          <HoldButton style={{ flex: 1, backgroundColor: C.kerbHigh, borderRadius: 14 }} onHeld={onStop} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.asphalt },
  panel: { padding: 16, gap: 10, backgroundColor: C.asphalt },
});
