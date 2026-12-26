import React, { useCallback, useEffect, useState } from "react";
import { BackHandler, Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { NavigationBar } from "expo-navigation-bar";
import * as SplashScreen from "expo-splash-screen";
import { setAudioModeAsync } from "expo-audio";
import { useFonts } from "expo-font";
import { Overpass_400Regular } from "@expo-google-fonts/overpass/400Regular";
import { Overpass_700Bold } from "@expo-google-fonts/overpass/700Bold";
import { Overpass_900Black } from "@expo-google-fonts/overpass/900Black";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { CrossIcon, HelpIcon, SettingsIcon, SignIcon } from "./src/components/Icons";
import useStored from "./src/hooks/useStored";
import { actionFromUrl } from "./src/lib/contact";
import { addCrossing } from "./src/lib/nights";
import FakeCall from "./src/screens/FakeCall";
import Help from "./src/screens/Help";
import Home from "./src/screens/Home";
import Light from "./src/screens/Light";
import Settings from "./src/screens/Settings";
import Sign from "./src/screens/Sign";
import Signs from "./src/screens/Signs";
import Sos from "./src/screens/Sos";
import { C, F } from "./src/theme";

SplashScreen.preventAutoHideAsync().catch(() => {});

const DEFAULTS = {
  pattern: "beacon",
  torch: false,
  sound: false,
  lookPrompt: true,
  traffic: "left",
  lightOnOpen: false,
  contactName: "",
  contactPhone: "",
  emergencyNumber: "112",
  alarm: true,
  callerName: "Home",
  ownSigns: [],
};

// Anything shorter is a test, not a crossing.
const CROSSING_MS = 5000;

const TABS = [
  { id: "cross", label: "Cross", Icon: CrossIcon },
  { id: "signs", label: "Signs", Icon: SignIcon },
  { id: "help", label: "Help", Icon: HelpIcon },
  { id: "settings", label: "Settings", Icon: SettingsIcon },
];

const LAUNCH = {
  cross: { type: "light" },
  sos: { type: "sos" },
  call: { type: "call", delay: 5 },
};

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ Overpass_400Regular, Overpass_700Bold, Overpass_900Black });
  const [settings, update, settingsReady] = useStored("settings", DEFAULTS);
  const [nights, updateNights] = useStored("nights", {});
  const [tab, setTab] = useState("cross");
  const [live, setLive] = useState(null); // the full-screen thing that's on, if any
  const [launched, setLaunched] = useState(false);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false }).catch((e) =>
      console.warn("Audio setup failed", e),
    );
    // Home-screen shortcuts and nightsafety:// links while the app is running.
    const sub = Linking.addEventListener("url", ({ url }) => {
      const action = actionFromUrl(url);
      if (action) setLive({ ...LAUNCH[action], key: Date.now() });
    });
    return () => sub.remove();
  }, []);

  // On a fresh start, a shortcut wins over "light up when the app opens".
  useEffect(() => {
    if (!settingsReady) return;
    Linking.getInitialURL()
      .catch(() => null)
      .then((url) => {
        const action = actionFromUrl(url) ?? (settings.lightOnOpen ? "cross" : null);
        if (action) setLive(LAUNCH[action]);
        setLaunched(true);
      });
  }, [settingsReady]);

  const ready = launched && (fontsLoaded || !!fontError);
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  // Android's back gesture is easy to trigger by accident, so it can't switch
  // off anything that's lit. It does hang up a pretend call.
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (live) {
        if (live.type === "call") setLive(null);
        return true;
      }
      if (tab !== "cross") {
        setTab("cross");
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [live, tab]);

  const stop = useCallback(() => setLive(null), []);
  const stopCrossing = useCallback((litFor) => {
    if (litFor >= CROSSING_MS) updateNights((n) => addCrossing(n, new Date()));
    setLive(null);
  }, []);

  if (!ready) return <View style={styles.app} />;

  if (live) {
    return (
      <SafeAreaProvider style={styles.app}>
        <StatusBar hidden />
        {Platform.OS === "android" && <NavigationBar hidden />}
        {live.type === "light" && (
          <Light key={live.key} settings={settings} play={live.play} onStop={live.play ? stop : stopCrossing} />
        )}
        {live.type === "sign" && <Sign sign={live.sign} onStop={stop} />}
        {live.type === "sos" && <Sos settings={settings} onStop={stop} />}
        {live.type === "call" && (
          <FakeCall key={live.key} caller={settings.callerName.trim() || "Home"} delay={live.delay} onStop={stop} />
        )}
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider style={styles.app}>
      <StatusBar style="light" hidden={false} />
      {Platform.OS === "android" && <NavigationBar hidden={false} style="dark" />}
      <SafeAreaView style={{ flex: 1 }} edges={["top", "left", "right"]}>
        {tab === "cross" && (
          <Home
            settings={settings}
            update={update}
            nights={nights}
            onCross={() => setLive({ type: "light" })}
            onPlay={(play) => setLive({ type: "light", play })}
          />
        )}
        {tab === "signs" && (
          <Signs settings={settings} update={update} onShow={(sign) => setLive({ type: "sign", sign })} />
        )}
        {tab === "help" && (
          <Help
            settings={settings}
            onSos={() => setLive({ type: "sos" })}
            onCall={(delay) => setLive({ type: "call", delay })}
            onSetUp={() => setTab("settings")}
          />
        )}
        {tab === "settings" && <Settings settings={settings} update={update} />}
      </SafeAreaView>
      <SafeAreaView edges={["bottom"]} style={styles.bar}>
        <View accessibilityRole="tablist" style={styles.tabs}>
          {TABS.map(({ id, label, Icon }) => {
            const on = id === tab;
            const color = on ? C.amber : C.paintDim;
            return (
              <Pressable
                key={id}
                accessibilityRole="tab"
                aria-selected={on}
                accessibilityLabel={label}
                onPress={() => setTab(id)}
                style={styles.tab}
              >
                <Icon color={color} />
                <Text style={[styles.tabText, { color }]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: C.asphalt },
  bar: { backgroundColor: C.kerb },
  tabs: { flexDirection: "row" },
  tab: { flex: 1, minHeight: 64, alignItems: "center", justifyContent: "center", gap: 4 },
  tabText: { fontFamily: F.strong, fontSize: 13 },
});
