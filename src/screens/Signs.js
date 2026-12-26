import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Body, Button, Field, Heading } from "../components/ui";
import { cleanSign, MAX_SIGN_LENGTH, SIGNS } from "../lib/signs";
import { C, F } from "../theme";

export default function Signs({ settings, update, onShow }) {
  const [draft, setDraft] = useState("");
  const text = cleanSign(draft);

  const showOwn = () => {
    const mine = [text, ...settings.ownSigns.filter((s) => s !== text)].slice(0, 6);
    update({ ownSigns: mine });
    setDraft("");
    onShow(ownSign(text));
  };

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}>
      <View style={{ gap: 6 }}>
        <Heading>Hold up a sign</Heading>
        <Body>Fills the screen with letters a driver can read. Turn the phone sideways.</Body>
      </View>

      <View style={{ gap: 12 }}>
        {SIGNS.map((s) => (
          <Plate key={s.id} sign={s} onPress={() => onShow(s)} />
        ))}
      </View>

      <View style={{ gap: 12 }}>
        <Heading>Write your own</Heading>
        <Field
          label="Finding your cab, waving down a friend, anything"
          placeholder="Blue jacket, by the gate"
          value={draft}
          onChangeText={setDraft}
          maxLength={MAX_SIGN_LENGTH}
          returnKeyType="go"
          onSubmitEditing={() => text && showOwn()}
        />
        <Button kind="paint" label="Show sign" disabled={!text} onPress={showOwn} />
        {settings.ownSigns.map((s) => (
          <View key={s} style={{ flexDirection: "row", gap: 8 }}>
            <Plate style={{ flex: 1 }} sign={ownSign(s)} onPress={() => onShow(ownSign(s))} />
            <Button
              label="Remove"
              style={{ height: "100%" }}
              onPress={() => update({ ownSigns: settings.ownSigns.filter((x) => x !== s) })}
            />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const ownSign = (text) => ({ id: `own-${text}`, text, bg: C.amber, ink: C.ink, alert: false });

const Plate = ({ sign, onPress, style }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={`Show ${sign.text}`}
    onPress={onPress}
    style={({ pressed }) => [styles.plate, { backgroundColor: sign.bg }, pressed && { opacity: 0.75 }, style]}
  >
    <View style={[styles.inner, { borderColor: sign.ink }]}>
      <Text numberOfLines={2} style={[styles.plateText, { color: sign.ink }]}>
        {sign.text}
      </Text>
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  page: { alignSelf: "center", width: "100%", maxWidth: 480, padding: 20, paddingBottom: 32, gap: 28 },
  plate: { borderRadius: 12, padding: 5 },
  inner: { borderWidth: 2, borderRadius: 8, minHeight: 62, justifyContent: "center", paddingHorizontal: 14, paddingVertical: 8 },
  plateText: { fontFamily: F.sign, fontSize: 25, lineHeight: 31 },
});
