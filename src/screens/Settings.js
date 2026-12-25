import React from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { Body, Choice, Field, Heading, SwitchRow } from "../components/ui";

export default function Settings({ settings, update }) {
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}>
        <View style={styles.group}>
          <Heading>Crossing</Heading>
          <SwitchRow
            label="Light up when the app opens"
            note="Goes straight to the light, no tap needed."
            value={settings.lightOnOpen}
            onChange={(lightOnOpen) => update({ lightOnOpen })}
          />
          <Body>Traffic drives on the</Body>
          <Choice
            label="Traffic drives on the"
            value={settings.traffic}
            onChange={(traffic) => update({ traffic })}
            options={[
              { value: "left", label: "Left" },
              { value: "right", label: "Right" },
            ]}
          />
        </View>

        <View style={styles.group}>
          <Heading>Your person</Heading>
          <Body>Who should get your location. Stays on this phone.</Body>
          <Field
            label="Name"
            value={settings.contactName}
            onChangeText={(contactName) => update({ contactName })}
            autoCapitalize="words"
          />
          <Field
            label="Phone number"
            value={settings.contactPhone}
            onChangeText={(contactPhone) => update({ contactPhone })}
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.group}>
          <Heading>Emergency</Heading>
          <Field
            label="Number to call in an SOS"
            value={settings.emergencyNumber}
            onChangeText={(emergencyNumber) => update({ emergencyNumber })}
            keyboardType="phone-pad"
          />
          <SwitchRow
            label="Sound the alarm with SOS"
            note="Turn your media volume up for it to carry."
            value={settings.alarm}
            onChange={(alarm) => update({ alarm })}
          />
        </View>

        <View style={styles.group}>
          <Heading>Pretend call</Heading>
          <Field
            label="Who's calling"
            value={settings.callerName}
            onChangeText={(callerName) => update({ callerName })}
            autoCapitalize="words"
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { alignSelf: "center", width: "100%", maxWidth: 480, padding: 20, paddingBottom: 32, gap: 36 },
  group: { gap: 14 },
});
