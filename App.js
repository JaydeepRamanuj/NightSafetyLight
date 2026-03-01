import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Switch,
  SafeAreaView,
  Dimensions,
  ScrollView,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import * as Brightness from "expo-brightness";
import { Audio } from "expo-av";

const BEEP_URI = "https://actions.google.com/sounds/v1/alarms/beep_short.ogg";

const MODES = [
  { id: "static-red", label: "Static Red", type: "static", color: "red" },
  { id: "static-blue", label: "Static Blue", type: "static", color: "blue" },
  { id: "blinking-slow", label: "Blinking Slow", type: "blink-slow" },
  { id: "blinking-fast", label: "Blinking Fast", type: "blink-fast" },
  { id: "police", label: "Police/Ambulance", type: "police" },
];

export default function App() {
  const [activeScreen, setActiveScreen] = useState("home"); // 'home', 'flashing', 'white'

  const [selectedMode, setSelectedMode] = useState("blinking-slow");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [flashColor, setFlashColor] = useState("black");

  const [originalBrightness, setOriginalBrightness] = useState(null);
  const soundRef = useRef(null);

  // Load sound once
  useEffect(() => {
    async function loadSound() {
      try {
        const { sound } = await Audio.Sound.createAsync({ uri: BEEP_URI });
        soundRef.current = sound;
      } catch (e) {
        console.warn("Failed to load sound", e);
      }
    }
    loadSound();

    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  // Handle brightness and cleanup
  useEffect(() => {
    let brightnessRestored = false;

    const setupBrightness = async () => {
      try {
        const { status } = await Brightness.requestPermissionsAsync();
        if (status === "granted") {
          const current = await Brightness.getBrightnessAsync();
          setOriginalBrightness(current);
          await Brightness.setBrightnessAsync(1);
        }
      } catch (err) {
        console.warn("Brightness error:", err);
      }
    };

    const restoreBrightness = async () => {
      try {
        if (originalBrightness !== null && !brightnessRestored) {
          await Brightness.setBrightnessAsync(originalBrightness);
          brightnessRestored = true;
        }
      } catch (err) {
        console.warn("Brightness restore error:", err);
      }
    };

    if (activeScreen !== "home") {
      setupBrightness();
    } else {
      restoreBrightness();
    }

    return () => {
      restoreBrightness();
    };
  }, [activeScreen]);

  // Handle flashing interval & sound
  useEffect(() => {
    let colorInterval;
    let soundInterval;

    if (activeScreen === "flashing") {
      const modeConfig = MODES.find((m) => m.id === selectedMode);

      if (modeConfig.type === "static") {
        setFlashColor(modeConfig.color);
      } else if (modeConfig.type === "blink-slow") {
        setFlashColor("red");
        colorInterval = setInterval(() => {
          setFlashColor((prev) => (prev === "red" ? "blue" : "red"));
        }, 1000);
      } else if (modeConfig.type === "blink-fast") {
        setFlashColor("red");
        colorInterval = setInterval(() => {
          setFlashColor((prev) => {
            if (prev === "red") return "white";
            if (prev === "white") return "blue";
            return "red";
          });
        }, 250);
      } else if (modeConfig.type === "police") {
        setFlashColor("black"); // Start black briefly
        let tick = 0;
        colorInterval = setInterval(() => {
          // Triple flash Red (On, Off, On, Off, On, Off) -> 6 ticks
          // Triple flash Blue (On, Off, On, Off, On, Off) -> 6 ticks
          // Total 12 ticks for a full cycle
          const cyclePosition = tick % 12;

          if (cyclePosition < 6) {
            // First half: Red flashing
            setFlashColor(cyclePosition % 2 === 0 ? "red" : "black");
          } else {
            // Second half: Blue flashing
            setFlashColor(cyclePosition % 2 === 0 ? "blue" : "black");
          }

          tick++;
        }, 50); // 50ms per tick for very rapid strobe
      }

      // Optional Beep logic (Every 1 second)
      if (
        soundEnabled &&
        soundRef.current &&
        (modeConfig.type === "blink-slow" || modeConfig.type === "blink-fast" || modeConfig.type === "police")
      ) {
        soundInterval = setInterval(async () => {
          try {
            await soundRef.current.replayAsync();
          } catch (e) {
            console.warn(e);
          }
        }, 1000);
      }
    }

    return () => {
      if (colorInterval) clearInterval(colorInterval);
      if (soundInterval) clearInterval(soundInterval);
    };
  }, [activeScreen, selectedMode, soundEnabled]);

  const stopAll = () => setActiveScreen("home");

  if (activeScreen === "flashing") {
    return (
      <TouchableOpacity
        activeOpacity={1}
        style={[styles.fullscreen, { backgroundColor: flashColor }]}
        onPress={stopAll}
      >
        <StatusBar hidden={true} />
        <View style={styles.fullscreenTextContainer}>
          <Text style={styles.stopText}>Tap anywhere to stop</Text>
        </View>
      </TouchableOpacity>
    );
  }

  if (activeScreen === "white") {
    return (
      <TouchableOpacity
        activeOpacity={1}
        style={[styles.fullscreen, { backgroundColor: "white" }]}
        onPress={stopAll}
      >
        <StatusBar hidden={true} />
        <View style={styles.fullscreenTextContainer}>
          <Text style={[styles.stopText, { color: "black" }]}>
            Tap anywhere to stop
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  const selectedModeLabel = MODES.find((m) => m.id === selectedMode)?.label;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" hidden={false} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Night Crossing Safety</Text>
        </View>

        <View style={styles.modeSection}>
          <Text style={styles.sectionTitle}>Select Light Mode</Text>

          <View style={styles.modeGrid}>
            {MODES.map((mode) => (
              <TouchableOpacity
                key={mode.id}
                style={[
                  styles.modeButton,
                  selectedMode === mode.id && styles.modeButtonActive,
                ]}
                onPress={() => setSelectedMode(mode.id)}
              >
                <Text
                  style={[
                    styles.modeButtonText,
                    selectedMode === mode.id && styles.modeButtonTextActive,
                  ]}
                >
                  {mode.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.indicatorContainer}>
            <Text style={styles.indicatorText}>
              Selected Mode:{" "}
              <Text style={styles.indicatorHighlight}>{selectedModeLabel}</Text>
            </Text>
          </View>
        </View>

        <View style={styles.centerPad}>
          <View style={styles.toggleContainer}>
            <Text style={styles.toggleText}>Alert Sound</Text>
            <Switch
              value={soundEnabled}
              onValueChange={setSoundEnabled}
              trackColor={{ false: "#767577", true: "#81b0ff" }}
              thumbColor={soundEnabled ? "#f5dd4b" : "#f4f3f4"}
            />
          </View>

          <TouchableOpacity
            style={styles.startButton}
            onPress={() => setActiveScreen("flashing")}
          >
            <Text style={styles.startButtonText}>START SAFETY LIGHT</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.whiteFlashButton}
            onPress={() => setActiveScreen("white")}
          >
            <Text style={styles.whiteFlashText}>White Flash Mode</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const { width, height } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212", // dark background
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  header: {
    marginBottom: 40,
    marginTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#ffffff",
    textAlign: "center",
  },
  modeSection: {
    width: "100%",
    marginBottom: 40,
    backgroundColor: "#1e1e1e",
    padding: 20,
    borderRadius: 15,
  },
  sectionTitle: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 15,
    textAlign: "center",
  },
  modeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  modeButton: {
    width: "48%",
    backgroundColor: "#333333",
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: "transparent",
  },
  modeButtonActive: {
    borderColor: "#00e676",
    backgroundColor: "#2a4d36",
  },
  modeButtonText: {
    color: "#aaaaaa",
    textAlign: "center",
    fontWeight: "500",
  },
  modeButtonTextActive: {
    color: "#ffffff",
    fontWeight: "bold",
  },
  indicatorContainer: {
    marginTop: 10,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "#333",
  },
  indicatorText: {
    color: "#dddddd",
    textAlign: "center",
    fontSize: 16,
  },
  indicatorHighlight: {
    color: "#00e676",
    fontWeight: "bold",
  },
  centerPad: {
    alignItems: "center",
    width: "100%",
  },
  startButton: {
    backgroundColor: "#00e676", // bright green
    paddingVertical: 20,
    paddingHorizontal: 40,
    borderRadius: 15,
    marginBottom: 30,
    width: "100%",
    elevation: 5,
    shadowColor: "#00e676",
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  startButtonText: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },
  whiteFlashButton: {
    backgroundColor: "#121212",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#ffffff",
    width: "100%",
  },
  whiteFlashText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  toggleContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#222222",
    padding: 15,
    borderRadius: 10,
    marginBottom: 30,
    width: "100%",
  },
  toggleText: {
    color: "#ffffff",
    fontSize: 18,
    marginRight: 15,
  },
  fullscreen: {
    flex: 1,
    width,
    height,
    justifyContent: "flex-end",
    alignItems: "center",
  },
  fullscreenTextContainer: {
    marginBottom: 50,
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  stopText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});
