export const SIGNS = [
  { id: "crossing", text: "CROSSING", bg: "#FFA51F", ink: "#0B0D10", alert: true },
  { id: "slow", text: "SLOW DOWN", bg: "#FFFFFF", ink: "#0B0D10", alert: true },
  { id: "thanks", text: "THANK YOU", bg: "#0B0D10", ink: "#FFA51F", alert: false },
  { id: "here", text: "OVER HERE", bg: "#FFFFFF", ink: "#0B0D10", alert: true },
  { id: "help", text: "NEED HELP", bg: "#D91414", ink: "#FFFFFF", alert: true },
];

export const MAX_SIGN_LENGTH = 40;

export const cleanSign = (text) => text.replace(/\s+/g, " ").trim().slice(0, MAX_SIGN_LENGTH).toUpperCase();

// Advance widths of Overpass Black, in ems, so letters can be as big as they'll go.
const WIDTHS = {
  0.26: ".",
  0.27: " ,'",
  0.31: "I",
  0.32: "!",
  0.42: "1",
  0.43: "-",
  0.51: "?",
  0.55: "7",
  0.57: "J",
  0.58: "L",
  0.59: "F",
  0.6: "3",
  0.61: "5",
  0.62: "T2",
  0.63: "S69",
  0.64: "CZ",
  0.65: "EP8",
  0.66: "4",
  0.67: "0",
  0.68: "G",
  0.71: "RV",
  0.72: "BOQY",
  0.73: "DNUX",
  0.74: "HK&",
  0.75: "A",
  0.82: "M",
  0.86: "W",
};
const WIDEST = 1; // anything unlisted, such as emoji or another script
const CHAR_WIDTH = new Map(Object.entries(WIDTHS).flatMap(([w, chars]) => [...chars].map((c) => [c, Number(w)])));
const LINE_HEIGHT = 1.02;

export const lineWidth = (line) => [...line].reduce((sum, c) => sum + (CHAR_WIDTH.get(c) ?? WIDEST), 0);

// Pick the line breaks that give the biggest letters in a width x height box.
export const fitSign = (text, width, height) => {
  const words = text.split(" ");
  let best = { size: 0, lines: [text] };
  const tryLines = (lines) => {
    const longest = Math.max(...lines.map(lineWidth));
    const size = Math.floor(Math.min((width * 0.98) / longest, height / (lines.length * LINE_HEIGHT)));
    if (size > best.size) best = { size, lines };
  };
  // Every width from the longest word up to the whole text gives a greedy wrap.
  for (let max = 1; max <= text.length; max++) {
    const lines = [];
    for (const word of words) {
      const last = lines.length - 1;
      if (last >= 0 && lines[last].length + 1 + word.length <= max) lines[last] += ` ${word}`;
      else lines.push(word);
    }
    tryLines(lines);
  }
  return { ...best, lineHeight: Math.round(best.size * LINE_HEIGHT) };
};
