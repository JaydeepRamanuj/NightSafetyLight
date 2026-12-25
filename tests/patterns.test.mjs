import test from "node:test";
import assert from "node:assert/strict";
import { PATTERNS, SOS_FRAMES, frameAt, getPattern, getRoadPattern, loopLength, luminance, morseFrames } from "../src/lib/patterns.js";

// WCAG 2.3.1: a flash is a pair of opposing luminance changes of 10% or more
// where the darker side is below 0.8. Counted over a sliding one-second window.
const worstFlashesPerSecond = (frames) => {
  const rises = [];
  const loops = Math.ceil(4000 / loopLength(frames)) + 1;
  let t = 0;
  let low = Infinity;
  let armed = true;
  for (let i = 0; i < loops; i++) {
    for (const f of frames) {
      const l = luminance(f.color);
      if (armed && l - low >= 0.1 && low < 0.8) {
        rises.push(t);
        armed = false;
        low = l;
      } else if (l < low) {
        low = l;
        armed = true;
      } else if (!armed && low - l >= 0.1) {
        armed = true;
        low = l;
      }
      t += f.ms;
    }
  }
  return Math.max(0, ...rises.map((start) => rises.filter((r) => r >= start && r < start + 1000).length));
};

const oldPolice = Array.from({ length: 12 }, (_, i) => ({ color: i % 2 ? "#000000" : i < 6 ? "#FF0000" : "#0000FF", ms: 50 }));

test("the checker catches the old 10-a-second police strobe", () => {
  assert.ok(worstFlashesPerSecond(oldPolice) > 3);
});

test("no pattern flashes more than three times in any second", () => {
  for (const p of [...PATTERNS, { id: "sos", frames: SOS_FRAMES }]) {
    const n = worstFlashesPerSecond(p.frames);
    assert.ok(n <= 3, `${p.id} flashes ${n} times a second`);
    // Red and blue are dim by luminance, so count lit/dark swaps on their own too.
    const darkToLit = p.frames.filter((f, i) => f.color !== "#000000" && p.frames.at(i - 1).color === "#000000").length;
    assert.ok((darkToLit * 1000) / loopLength(p.frames) <= 3, `${p.id} strobes too fast`);
  }
});

test("road patterns never go dark", () => {
  for (const p of PATTERNS.filter((x) => x.group === "road")) {
    for (const f of p.frames) assert.ok(luminance(f.color) > 0.05, `${p.id} has a dark frame ${f.color}`);
  }
});

test("frameAt walks the loop and wraps", () => {
  const { frames } = getPattern("beacon");
  assert.deepEqual([frameAt(frames, 0).index, frameAt(frames, 0).remaining], [0, 500]);
  assert.deepEqual([frameAt(frames, 499).index, frameAt(frames, 499).remaining], [0, 1]);
  assert.equal(frameAt(frames, 500).index, 1);
  assert.equal(frameAt(frames, 1000).index, 0);
});

test("two phones on the same clock show the same frame", () => {
  const now = 1798200123456;
  for (const p of PATTERNS) assert.deepEqual(frameAt(p.frames, now), frameAt(p.frames, now + loopLength(p.frames)));
});

test("SOS spells three short, three long, three short", () => {
  const on = morseFrames("SOS", 1).filter((f) => f.torch).map((f) => f.ms);
  assert.deepEqual(on, [1, 1, 1, 3, 3, 3, 1, 1, 1]);
});

test("an unknown pattern id falls back to the beacon", () => {
  assert.equal(getPattern("blinking-slow").id, "beacon");
});

test("a fun light can never be the crossing light", () => {
  assert.equal(getRoadPattern("siren").id, "beacon");
  assert.equal(getRoadPattern("white").id, "white");
});
