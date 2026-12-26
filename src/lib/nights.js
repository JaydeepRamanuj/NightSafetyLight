// Crossings are counted per night, and a night runs until 6 in the morning, so
// walking home at 1 a.m. still belongs to the evening before.
const NIGHT_ENDS_AT = 6;

const pad = (n) => String(n).padStart(2, "0");

const nightDate = (date, daysBack = 0) => {
  const d = new Date(date);
  d.setHours(d.getHours() - NIGHT_ENDS_AT);
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysBack);
  return d;
};

const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const nightKey = (date) => keyOf(nightDate(date));

export const addCrossing = (nights, date) => {
  const key = nightKey(date);
  return { ...nights, [key]: (nights[key] ?? 0) + 1 };
};

export const lastSevenNights = (nights, date) =>
  [6, 5, 4, 3, 2, 1, 0].map((back) => {
    const d = nightDate(date, back);
    const key = keyOf(d);
    return { key, day: "SMTWTFS"[d.getDay()], count: nights[key] ?? 0, tonight: back === 0 };
  });

export const totalCrossings = (nights) => Object.values(nights).reduce((a, b) => a + b, 0);

// Brighter and brighter.
export const RANKS = [
  { at: 0, name: "Match" },
  { at: 1, name: "Firefly" },
  { at: 10, name: "Lantern" },
  { at: 25, name: "Street lamp" },
  { at: 50, name: "Floodlight" },
  { at: 100, name: "Lighthouse" },
  { at: 250, name: "Full moon" },
];

export const rankFor = (total) => {
  const i = RANKS.findLastIndex((r) => total >= r.at);
  const next = RANKS[i + 1] ?? null;
  return { name: RANKS[i].name, next: next && { name: next.name, left: next.at - total } };
};
