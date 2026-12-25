import test from "node:test";
import assert from "node:assert/strict";
import { moonAt, moonPath } from "../src/lib/moon.js";
import { addCrossing, lastSevenNights, nightKey, rankFor, totalCrossings } from "../src/lib/nights.js";
import { cleanSign, fitSign, lineWidth, SIGNS } from "../src/lib/signs.js";
import { actionFromUrl, cleanPhone, locationMessage, smsUrl } from "../src/lib/contact.js";

test("moon matches known phases", () => {
  assert.ok(moonAt(new Date("2024-04-08T18:21Z")).lit < 0.02); // total solar eclipse
  assert.ok(moonAt(new Date("2025-03-14T06:55Z")).lit > 0.98); // total lunar eclipse
  assert.equal(moonAt(new Date("2025-03-14T06:55Z")).name, "Full moon");
});

test("moon path has no NaN at any phase", () => {
  for (let p = 0; p < 1; p += 0.05) assert.doesNotMatch(moonPath(p, 10), /NaN/);
});

test("1 a.m. belongs to the night before, 7 a.m. does not", () => {
  assert.equal(nightKey(new Date(2026, 0, 1, 1, 0)), "2025-12-31");
  assert.equal(nightKey(new Date(2026, 0, 1, 7, 0)), "2026-01-01");
  assert.equal(nightKey(new Date(2026, 0, 1, 23, 0)), "2026-01-01");
});

test("the week ends tonight and counts crossings", () => {
  const now = new Date(2026, 2, 3, 22, 0);
  let nights = addCrossing({}, now);
  nights = addCrossing(nights, now);
  nights = addCrossing(nights, new Date(2026, 2, 1, 22, 0));
  const week = lastSevenNights(nights, now);
  assert.equal(week.length, 7);
  assert.deepEqual(week.map((n) => n.count), [0, 0, 0, 0, 1, 0, 2]);
  assert.equal(week[6].tonight, true);
  assert.equal(week[6].day, "T");
  assert.equal(totalCrossings(nights), 3);
});

test("ranks climb and stop at the top", () => {
  assert.deepEqual(rankFor(0), { name: "Match", next: { name: "Firefly", left: 1 } });
  assert.deepEqual(rankFor(12), { name: "Lantern", next: { name: "Street lamp", left: 13 } });
  assert.deepEqual(rankFor(900), { name: "Full moon", next: null });
});

test("signs always fit their box and keep every word", () => {
  const texts = [...SIGNS.map((s) => s.text), "HI", "PLEASE GIVE ME SOME SPACE THANK YOU ALL", "A".repeat(40)];
  for (const text of texts) {
    const { size, lines, lineHeight } = fitSign(text, 700, 320);
    assert.equal(lines.join(" "), text);
    assert.ok(size > 0);
    assert.ok(lines.length * lineHeight <= 330, text);
    assert.ok(Math.max(...lines.map(lineWidth)) * size <= 700, text);
  }
});

test("custom signs are tidied", () => {
  assert.equal(cleanSign("  wait \n for   me "), "WAIT FOR ME");
  assert.equal(cleanSign("   "), "");
});

test("phone numbers and SMS links", () => {
  assert.equal(cleanPhone("+91 98765-43210"), "+919876543210");
  assert.equal(cleanPhone("(098) 765"), "098765");
  assert.equal(smsUrl("112", "a & b?", "android"), "sms:112?body=a%20%26%20b%3F");
  assert.equal(smsUrl("112", "hi", "ios"), "sms:112&body=hi");
});

test("location message works with and without a fix", () => {
  const coords = { latitude: 23.0225, longitude: 72.5714, accuracy: 11.6 };
  assert.match(locationMessage({ urgent: true, coords }), /^I need help.*q=23\.022500,72\.571400 \(within about 12 m\)$/);
  assert.match(locationMessage({ urgent: false, coords: null }), /couldn't get a location/);
});

test("links open the right thing and nothing else", () => {
  assert.equal(actionFromUrl("nightsafety://cross"), "cross");
  assert.equal(actionFromUrl("nightsafety:///SOS"), "sos");
  assert.equal(actionFromUrl("nightsafety://settings"), null);
  assert.equal(actionFromUrl("exp://192.168.1.2:8081"), null);
  assert.equal(actionFromUrl(null), null);
});
