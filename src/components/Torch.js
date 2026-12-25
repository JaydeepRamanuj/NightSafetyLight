import React, { useState } from "react";
import { Platform, StyleSheet } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";

// The phone's flashlight. It is only reachable through the camera, so a tiny
// preview runs underneath the light. Nothing is recorded.
export default function Torch({ on }) {
  const [permission] = useCameraPermissions();
  const [ready, setReady] = useState(false);

  if (Platform.OS === "web" || !permission?.granted) return null;
  return (
    <CameraView
      pointerEvents="none"
      style={styles.hidden}
      facing="back"
      mute
      enableTorch={ready && on}
      onCameraReady={() => setReady(true)}
      onMountError={(e) => console.warn("No flashlight", e)}
    />
  );
}

const styles = StyleSheet.create({
  hidden: { position: "absolute", top: 0, left: 0, width: 8, height: 8, zIndex: -1 },
});
