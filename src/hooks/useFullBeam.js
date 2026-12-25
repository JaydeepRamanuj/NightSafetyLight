import { useEffect } from "react";
import { AppState, Platform } from "react-native";
import * as Brightness from "expo-brightness";
import { useKeepAwake } from "expo-keep-awake";

// Full brightness and no screen timeout for as long as the screen is mounted.
// This only touches the app's own brightness, which needs no permission.
export default function useFullBeam() {
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });

  useEffect(() => {
    if (Platform.OS === "web") return;
    let before = null;
    let mounted = true;

    const up = async () => {
      try {
        if (Platform.OS === "ios" && before === null) before = await Brightness.getBrightnessAsync();
        if (mounted) await Brightness.setBrightnessAsync(1);
      } catch (e) {
        console.warn("Couldn't raise brightness", e);
      }
    };
    const down = async () => {
      try {
        // Android can hand control back to the system, auto-brightness included.
        if (Platform.OS === "android") await Brightness.restoreSystemBrightnessAsync();
        else if (before !== null) await Brightness.setBrightnessAsync(before);
      } catch (e) {
        console.warn("Couldn't restore brightness", e);
      }
    };

    up();
    const sub = AppState.addEventListener("change", (state) => (state === "active" ? up() : down()));
    return () => {
      mounted = false;
      sub.remove();
      down();
    };
  }, []);
}
