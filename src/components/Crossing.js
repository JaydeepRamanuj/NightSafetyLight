import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Polygon } from "react-native-svg";
import { C, F } from "../theme";

const HEIGHT = 64;
const FAR = 0.7; // how much the far edge narrows
const FILL = 0.66; // stripe share of its slot

// The last seven nights as a zebra crossing. A stripe is painted in for every
// night the light was used.
export default function Crossing({ week, width }) {
  const slot = width / 7;
  const far = (x) => width / 2 + (x - width / 2) * FAR;
  const spoken = week.filter((n) => n.count > 0).length;

  return (
    <View accessible accessibilityLabel={`Used on ${spoken} of the last 7 nights`} style={{ width, alignSelf: "center" }}>
      <Svg width={width} height={HEIGHT}>
        {week.map((night, i) => {
          const left = slot * i + (slot * (1 - FILL)) / 2;
          const right = left + slot * FILL;
          return (
            <Polygon
              key={night.key}
              points={`${far(left)},0 ${far(right)},0 ${right},${HEIGHT} ${left},${HEIGHT}`}
              fill={night.count ? C.paint : C.kerbHigh}
            />
          );
        })}
      </Svg>
      <View style={styles.days}>
        {week.map((night) => (
          <Text key={night.key} style={[styles.day, night.tonight && styles.tonight]}>
            {night.day}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  days: { flexDirection: "row", marginTop: 6 },
  day: { flex: 1, textAlign: "center", fontFamily: F.strong, fontSize: 13, color: C.paintDim },
  tonight: { color: C.amber },
});
