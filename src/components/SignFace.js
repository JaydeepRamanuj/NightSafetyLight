import React, { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import useFrame from "../hooks/useFrame";
import { fitSign } from "../lib/signs";
import { F } from "../theme";

const MARGIN = 20;

// Huge letters running along the long side of the phone. An alert sign swaps
// its colours once a second.
export default function SignFace({ sign, style }) {
  const [box, setBox] = useState(null);
  const frames = useMemo(
    () => [
      { color: sign.bg, ink: sign.ink, ms: 500 },
      ...(sign.alert ? [{ color: sign.ink, ink: sign.bg, ms: 500 }] : []),
    ],
    [sign],
  );
  const { color, ink } = useFrame(frames);

  // The text is laid out sideways, so its width is the box's height.
  const long = box ? box.height - MARGIN * 2 : 0;
  const short = box ? box.width - MARGIN * 2 : 0;
  const fit = box ? fitSign(sign.text, long, short) : null;

  return (
    <View
      accessible
      accessibilityLabel={sign.text}
      onLayout={(e) => setBox(e.nativeEvent.layout)}
      style={[styles.face, { backgroundColor: color }, style]}
    >
      {fit && (
        <View style={[styles.turned, { width: long, height: short }]}>
          {fit.lines.map((line, i) => (
            <Text
              key={i}
              allowFontScaling={false}
              numberOfLines={1}
              style={{ fontFamily: F.sign, fontSize: fit.size, lineHeight: fit.lineHeight, color: ink, textAlign: "center" }}
            >
              {line}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  face: { flex: 1, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  turned: { justifyContent: "center", transform: [{ rotate: "90deg" }], flexShrink: 0 },
});
