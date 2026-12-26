// Writes the app's three sounds as WAV files, so they ship with the app and
// play with no signal. Run with `npm run sounds`.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RATE = 22050;
const OUT = join(dirname(fileURLToPath(import.meta.url)), "../assets/sounds");

// `voice(t)` gives { freq, gain } at t seconds. Phase is accumulated so sweeps stay clean.
const render = (name, seconds, voice) => {
  const count = Math.round(seconds * RATE);
  const wav = Buffer.alloc(44 + count * 2);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + count * 2, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(RATE, 24);
  wav.writeUInt32LE(RATE * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(count * 2, 40);
  const phases = [];
  for (let i = 0; i < count; i++) {
    const { freqs, gain, bite = 1 } = voice(i / RATE);
    let sample = 0;
    freqs.forEach((f, n) => {
      phases[n] = (phases[n] ?? 0) + (2 * Math.PI * f) / RATE;
      sample += Math.tanh(Math.sin(phases[n]) * bite) / Math.tanh(bite);
    });
    wav.writeInt16LE(Math.round((sample / freqs.length) * gain * 0.92 * 32767), 44 + i * 2);
  }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, `${name}.wav`), wav);
};

// Short fade in and out so nothing clicks.
const envelope = (t, start, end, fade = 0.006) =>
  t < start || t > end ? 0 : Math.min(1, (t - start) / fade, (end - t) / fade);

// Two quick notes, like the locator tick at a pedestrian signal.
render("chirp", 0.2, (t) => ({
  freqs: [t < 0.09 ? 2100 : 2800],
  gain: Math.max(envelope(t, 0, 0.08), envelope(t, 0.09, 0.19)),
  bite: 2,
}));

// Rises and falls once every two seconds. Starts and ends on the same note to loop.
render("alarm", 2, (t) => ({
  freqs: [2100 - 900 * Math.cos(Math.PI * t)],
  gain: 1,
  bite: 4,
}));

// The 400 + 450 Hz double ring, then a rest.
render("ring", 3, (t) => ({
  freqs: [400, 450],
  gain: 0.9 * Math.max(envelope(t, 0, 0.4), envelope(t, 0.6, 1)),
  bite: 1.5,
}));
