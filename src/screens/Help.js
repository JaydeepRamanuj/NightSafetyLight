import React, { useState } from "react";
import { Alert, Platform, ScrollView, StyleSheet, View } from "react-native";
import { useCameraPermissions } from "expo-camera";
import Globe from "../components/Globe";
import { Body, Button, Heading } from "../components/ui";
import { sendLocation } from "../lib/where";

export default function Help({ settings, onSos, onCall, onSetUp }) {
  const [permission, askForCamera] = useCameraPermissions();
  const [finding, setFinding] = useState(false);
  const { contactName, contactPhone, callerName, emergencyNumber } = settings;
  const friend = contactName || "your contact";

  const share = async () => {
    setFinding(true);
    try {
      await sendLocation({ phone: contactPhone, urgent: false });
    } catch {
      Alert.alert("Couldn't open a message", "Try again, or send it from your maps app.");
    }
    setFinding(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={{ gap: 20, paddingTop: 12 }}>
        <Globe tint="red" size={168} label="SOS" onPress={onSos} hint="Flashes SOS and sounds an alarm" />
        <Body style={{ textAlign: "center" }}>
          Flashes SOS, sounds an alarm, and puts Call {emergencyNumber} one tap away. It never calls by itself.
        </Body>
        {Platform.OS !== "web" && permission && !permission.granted && permission.canAskAgain && (
          <Button label="Let SOS use the flashlight" onPress={askForCamera} />
        )}
      </View>

      <View style={{ gap: 12 }}>
        <Heading>Tell someone where you are</Heading>
        <Body>
          {contactPhone
            ? `Writes ${friend} a text with a map link. You press send.`
            : "Shares a map link through any app. Add a contact to make it one tap."}
        </Body>
        <Button
          kind="paint"
          disabled={finding}
          label={finding ? "Finding where you are…" : contactPhone ? `Text ${friend}` : "Share my location"}
          onPress={share}
        />
        {!contactPhone && <Button label="Add a contact" onPress={onSetUp} />}
      </View>

      <View style={{ gap: 12 }}>
        <Heading>Get out of it with a call</Heading>
        <Body>{callerName} “rings” you, so you have a reason to walk away. Keep the app open while you wait.</Body>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Button style={{ flex: 1 }} label="Now" onPress={() => onCall(0)} />
          <Button style={{ flex: 1 }} label="10 sec" onPress={() => onCall(10)} />
          <Button style={{ flex: 1 }} label="1 min" onPress={() => onCall(60)} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { alignSelf: "center", width: "100%", maxWidth: 480, padding: 20, paddingBottom: 32, gap: 36 },
});
