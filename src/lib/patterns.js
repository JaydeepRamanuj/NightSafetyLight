// A light pattern is a loop of frames: { color, ms, torch }.
//
// Two rules hold for every pattern (tests/patterns.test.mjs enforces them):
//  - at most 3 flashes in any second, the WCAG 2.3.1 limit for photosensitive
//    epilepsy. The old "Police" mode ran at 10 flashes a second.
//  - patterns marked `road` never go dark, so a driver never loses track of you.

const AMBER = "#FFA51F";
const WHITE = "#FFFFFF";
const RED = "#FF1A1A";
const BLUE = "#1F3DFF";
const OFF = "#000000";

const steady = (color) => [{ color, ms: 1000, torch: true }];

const hslToHex = (h, s, l) => {
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const v = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(v * 255).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
};

const rainbow = Array.from({ length: 72 }, (_, i) => ({
  color: hslToHex(i * 5, 1, 0.55),
  ms: 80,
  torch: true,
}));

// A slow glow up and down, the way a firefly does it.
const firefly = Array.from({ length: 50 }, (_, i) => {
  const glow = Math.sin((i / 50) * Math.PI) ** 2;
  return { color: hslToHex(72, 1, 0.04 + glow * 0.5), ms: 60, torch: true };
});

const burst = (color) =>
  [0, 1, 2].flatMap(() => [
    { color, ms: 180, torch: true },
    { color: OFF, ms: 180, torch: false },
  ]);

export const PATTERNS = [
  {
    id: "beacon",
    label: "Beacon",
    note: "Amber and white. Never goes dark.",
    group: "road",
    frames: [
      { color: AMBER, ms: 500, torch: false },
      { color: WHITE, ms: 500, torch: true },
    ],
  },
  { id: "white", label: "White", note: "Steady. Lights the ground too.", group: "road", frames: steady(WHITE) },
  { id: "red", label: "Red", note: "Steady. Reads as a tail light.", group: "road", frames: steady(RED) },
  { id: "blue", label: "Blue", note: "Steady blue.", group: "road", frames: steady(BLUE) },
  {
    id: "swap",
    label: "Slow swap",
    note: "Red and blue, one second each.",
    group: "road",
    frames: [
      { color: RED, ms: 1000, torch: true },
      { color: BLUE, ms: 1000, torch: false },
    ],
  },
  {
    id: "tricolour",
    label: "Fast swap",
    note: "Red, white, blue in quick turns.",
    group: "road",
    frames: [
      { color: RED, ms: 250, torch: false },
      { color: WHITE, ms: 250, torch: true },
      { color: BLUE, ms: 250, torch: false },
    ],
  },
  { id: "rainbow", label: "Rainbow", note: "A slow drift through every colour.", group: "fun", frames: rainbow },
  { id: "firefly", label: "Firefly", note: "Glows up, fades out.", group: "fun", frames: firefly },
  {
    id: "siren",
    label: "Red & blue",
    note: "Looks like an emergency vehicle. Keep it off the road.",
    group: "fun",
    frames: [...burst(RED), ...burst(BLUE)],
  },
];

export const DEFAULT_PATTERN = PATTERNS[0];
export const getPattern = (id) => PATTERNS.find((p) => p.id === id) ?? DEFAULT_PATTERN;

// What the Cross button may use: never one of the fun lights.
export const getRoadPattern = (id) => PATTERNS.find((p) => p.id === id && p.group === "road") ?? DEFAULT_PATTERN;

const MORSE = { S: "...", O: "---" };

export const morseFrames = (word, unit = 200) => {
  const frames = [];
  const push = (on, units) => frames.push({ color: on ? WHITE : OFF, ms: units * unit, torch: on });
  [...word].forEach((letter, li, letters) => {
    const marks = [...MORSE[letter]];
    marks.forEach((mark, mi) => {
      push(true, mark === "." ? 1 : 3);
      if (mi < marks.length - 1) push(false, 1);
    });
    push(false, li < letters.length - 1 ? 3 : 7);
  });
  return frames;
};

export const SOS_FRAMES = morseFrames("SOS");

export const loopLength = (frames) => frames.reduce((sum, f) => sum + f.ms, 0);

// Which frame is showing at time `now`, and how long until the next one.
// Fed with the wall clock, so every phone running the same pattern flashes
// together: a group crossing reads as one big light, with nothing to pair.
export const frameAt = (frames, now) => {
  let t = now % loopLength(frames);
  for (let index = 0; index < frames.length; index++) {
    if (t < frames[index].ms) return { index, frame: frames[index], remaining: frames[index].ms - t };
    t -= frames[index].ms;
  }
  return { index: 0, frame: frames[0], remaining: frames[0].ms };
};

export const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const LIGHT_INK = "#FFFFFF";
const DARK_INK = "#0B0D10";
export const inkOn = (hex) => (luminance(hex) > 0.3 ? DARK_INK : LIGHT_INK);
