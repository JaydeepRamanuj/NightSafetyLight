import React from "react";
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { C, F } from "../theme";

export const Heading = ({ children, style }) => (
  <Text accessibilityRole="header" style={[styles.heading, style]}>
    {children}
  </Text>
);

export const Body = ({ children, style }) => <Text style={[styles.body, style]}>{children}</Text>;

export const Button = ({ label, onPress, kind = "plain", disabled, style }) => (
  <Pressable
    accessibilityRole="button"
    aria-disabled={!!disabled}
    disabled={disabled}
    onPress={onPress}
    style={({ pressed }) => [styles.button, styles[kind], (pressed || disabled) && styles.dim, style]}
  >
    <Text style={[styles.buttonText, kind === "paint" && { color: C.ink }]}>{label}</Text>
  </Pressable>
);

// A small indicator lamp with a name: lit when on.
export const Lamp = ({ label, on, onPress }) => (
  <Pressable
    accessibilityRole="switch"
    aria-checked={on}
    accessibilityLabel={label}
    onPress={onPress}
    style={({ pressed }) => [styles.lamp, on && styles.lampOn, pressed && styles.dim]}
  >
    <View style={[styles.bulb, on && styles.bulbOn]} />
    <Text style={[styles.lampText, on && { color: C.paint }]}>{label}</Text>
  </Pressable>
);

export const SwitchRow = ({ label, note, value, onChange }) => (
  <View style={styles.row}>
    <View style={{ flex: 1 }}>
      <Text style={styles.rowLabel}>{label}</Text>
      {note ? <Text style={styles.rowNote}>{note}</Text> : null}
    </View>
    <Switch
      accessibilityLabel={label}
      value={value}
      onValueChange={onChange}
      trackColor={{ false: C.line, true: C.amberDeep }}
      thumbColor={value ? C.amber : C.paintDim}
      ios_backgroundColor={C.line}
    />
  </View>
);

export const Field = ({ label, ...input }) => (
  <View style={{ gap: 6 }}>
    <Text style={styles.rowNote}>{label}</Text>
    <TextInput
      accessibilityLabel={label}
      placeholderTextColor={C.paintDim}
      selectionColor={C.amber}
      style={styles.input}
      {...input}
    />
  </View>
);

export const Choice = ({ label, options, value, onChange }) => (
  <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.choice}>
    {options.map((o) => {
      const on = o.value === value;
      return (
        <Pressable
          key={o.value}
          accessibilityRole="radio"
          aria-checked={on}
          onPress={() => onChange(o.value)}
          style={[styles.option, on && styles.optionOn]}
        >
          <Text style={[styles.optionText, on && { color: C.ink }]}>{o.label}</Text>
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  heading: { fontFamily: F.sign, fontSize: 24, lineHeight: 30, color: C.paint },
  body: { fontFamily: F.body, fontSize: 16, lineHeight: 23, color: C.paintDim },
  button: { minHeight: 56, borderRadius: 14, alignItems: "center", justifyContent: "center", paddingHorizontal: 18, paddingVertical: 12 },
  plain: { backgroundColor: C.kerbHigh },
  paint: { backgroundColor: C.paint },
  danger: { backgroundColor: C.redDeep },
  dim: { opacity: 0.6 },
  buttonText: { fontFamily: F.strong, fontSize: 18, color: C.paint, textAlign: "center" },
  lamp: {
    flex: 1,
    minHeight: 64,
    borderRadius: 14,
    backgroundColor: C.kerb,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 6,
    paddingVertical: 10,
  },
  lampOn: { backgroundColor: C.kerbHigh },
  bulb: { width: 22, height: 8, borderRadius: 4, backgroundColor: C.line },
  bulbOn: { backgroundColor: C.amber },
  lampText: { fontFamily: F.strong, fontSize: 15, color: C.paintDim, textAlign: "center" },
  row: { flexDirection: "row", alignItems: "center", gap: 16, minHeight: 52 },
  rowLabel: { fontFamily: F.strong, fontSize: 17, lineHeight: 23, color: C.paint },
  rowNote: { fontFamily: F.body, fontSize: 15, lineHeight: 20, color: C.paintDim },
  input: {
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.asphalt,
    paddingHorizontal: 14,
    fontFamily: F.body,
    fontSize: 17,
    color: C.paint,
  },
  choice: { flexDirection: "row", backgroundColor: C.kerb, borderRadius: 12, padding: 4, gap: 4 },
  option: { flex: 1, minHeight: 48, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  optionOn: { backgroundColor: C.paint },
  optionText: { fontFamily: F.strong, fontSize: 16, color: C.paintDim },
});
