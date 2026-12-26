// Moon phase from the mean lunar month. Good to within half a day or so, which
// is plenty for "how dark is it tonight" and needs no network or location.
const LUNAR_MONTH = 29.530588853 * 86400000;
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);

export const moonAt = (date) => {
  const age = (((date - KNOWN_NEW_MOON) % LUNAR_MONTH) + LUNAR_MONTH) % LUNAR_MONTH;
  const phase = age / LUNAR_MONTH; // 0 new, 0.5 full
  const lit = (1 - Math.cos(phase * 2 * Math.PI)) / 2;
  return { phase, lit, name: moonName(phase) };
};

const moonName = (phase) => {
  if (phase < 0.03 || phase > 0.97) return "New moon";
  if (phase < 0.22) return "Waxing crescent";
  if (phase < 0.28) return "First quarter";
  if (phase < 0.47) return "Waxing gibbous";
  if (phase < 0.53) return "Full moon";
  if (phase < 0.72) return "Waning gibbous";
  if (phase < 0.78) return "Last quarter";
  return "Waning crescent";
};

export const moonNote = ({ lit }) => {
  if (lit < 0.15) return "No help from the sky tonight";
  if (lit < 0.6) return "A little help from the sky";
  return "A bright one, if it's up";
};

// SVG path of the lit part, for a disc of radius r centred on (r, r).
export const moonPath = (phase, r) => {
  const waxing = phase < 0.5;
  const k = Math.cos(phase * 2 * Math.PI); // 1 new, -1 full
  const rx = Math.abs(k) * r;
  const outer = waxing ? 1 : 0;
  const inner = (k > 0) === waxing ? 0 : 1;
  return `M${r} 0 A${r} ${r} 0 0 ${outer} ${r} ${2 * r} A${rx} ${r} 0 0 ${inner} ${r} 0 Z`;
};
