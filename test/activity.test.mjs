import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { combine, summarize, weeks, heights } from "../src/activity.mjs";

const fx = JSON.parse(readFileSync(new URL("./fixtures/calendars-2026-12-08.json", import.meta.url), "utf8"));
const range = (start, n, count = 1) => {
  const out = {}, d = new Date(start + "T00:00:00Z");
  for (let i = 0; i < n; i++) { out[d.toISOString().slice(0, 10)] = count; d.setUTCDate(d.getUTCDate() + 1); }
  return out;
};

test("both accounts on 8 Dec 2026 add up to the real year", () => {
  assert.deepEqual(summarize(combine(fx.personal, fx.work)), {
    total: 2661, activeDays: 224, longestStreak: 19, busiestMonth: { month: "2026-11", total: 1187 },
  });
});

test("aligns ranges by date", () => {
  const days = combine(range("2025-12-07", 366), range("2025-12-02", 371, 2));
  const dates = days.map(d => d.date);
  assert.equal(new Set(dates).size, dates.length);
  assert.deepEqual(dates, [...dates].sort());
  assert.equal(dates[0], "2025-12-02");
  assert.equal(days.find(d => d.date === "2025-12-10").count, 3);
});

test("a gap in the data breaks a streak", () => {
  const p = range("2026-01-01", 5);
  delete p["2026-01-03"];
  assert.equal(summarize(combine(p, {})).longestStreak, 2);
});

test("the year is 53 week columns ending on the newest day", () => {
  const w = weeks(combine(fx.personal, fx.work));
  assert.equal(w.length, 53);
  assert.equal(w.reduce((a, b) => a + b, 0) <= 2661, true);
  assert.ok(w.at(-1) > 0);
});

test("one spike does not flatten the year", () => {
  const totals = [...Array(52).fill(5), 300];
  const h = heights(totals, 100);
  assert.ok(h[10] >= 20, `typical week is ${h[10]}`);
  assert.equal(Math.max(...h), 100);
  assert.deepEqual(heights(Array(53).fill(0), 100), Array(53).fill(0));
});

test("week starts are the Sundays the 53 columns begin on", async () => {
  const { weekStarts } = await import("../src/activity.mjs");
  const s = weekStarts(combine(fx.personal, fx.work));
  assert.equal(s.length, 53);
  assert.equal(s.at(-1), "2026-12-06");
  assert.ok(s.every(d => new Date(d + "T00:00:00Z").getUTCDay() === 0));
});
