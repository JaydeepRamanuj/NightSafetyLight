// Android launcher shortcuts. Long-press the app icon for Cross, SOS and
// Pretend call, or drag one out to get its own icon on the home screen.
const fs = require("node:fs");
const path = require("node:path");
const { AndroidConfig, withAndroidManifest, withDangerousMod } = require("expo/config-plugins");

const SHORTCUTS = [
  { id: "cross", label: "Cross now" },
  { id: "sos", label: "SOS" },
  { id: "call", label: "Pretend call" },
];

const withFiles = (config) =>
  withDangerousMod(config, [
    "android",
    (cfg) => {
      const pkg = cfg.android.package;
      const res = path.join(cfg.modRequest.platformProjectRoot, "app/src/main/res");
      const write = (file, body) => {
        fs.mkdirSync(path.dirname(path.join(res, file)), { recursive: true });
        fs.writeFileSync(path.join(res, file), `<?xml version="1.0" encoding="utf-8"?>\n${body}\n`);
      };
      write(
        "values/shortcut_strings.xml",
        `<resources>\n${SHORTCUTS.map((s) => `  <string name="shortcut_${s.id}">${s.label}</string>`).join("\n")}\n</resources>`,
      );
      write(
        "xml/shortcuts.xml",
        `<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">\n${SHORTCUTS.map(
          (s) => `  <shortcut
    android:shortcutId="${s.id}"
    android:enabled="true"
    android:icon="@mipmap/ic_launcher"
    android:shortcutShortLabel="@string/shortcut_${s.id}">
    <intent
      android:action="android.intent.action.VIEW"
      android:data="${cfg.scheme}://${s.id}"
      android:targetPackage="${pkg}"
      android:targetClass="${pkg}.MainActivity" />
  </shortcut>`,
        ).join("\n")}\n</shortcuts>`,
      );
      return cfg;
    },
  ]);

const withMeta = (config) =>
  withAndroidManifest(config, (cfg) => {
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(cfg.modResults);
    const name = "android.app.shortcuts";
    activity["meta-data"] = (activity["meta-data"] ?? []).filter((m) => m.$["android:name"] !== name);
    activity["meta-data"].push({ $: { "android:name": name, "android:resource": "@xml/shortcuts" } });
    return cfg;
  });

module.exports = (config) => withMeta(withFiles(config));
