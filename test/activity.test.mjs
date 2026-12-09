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
  const s = summarize(combine(fx.personal, fx.work));
  assert.deepEqual({ total: s.total, activeDays: s.activeDays, longestStreak: s.longestStreak, busiestMonth: s.busiestMonth }, {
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

test("each day keeps how much came from each account", () => {
  const d = combine({ "2026-03-01": 2 }, { "2026-03-01": 5, "2026-03-02": 1 });
  assert.deepEqual(d, [{ date: "2026-03-01", count: 7, personal: 2, work: 5 }, { date: "2026-03-02", count: 1, personal: 0, work: 1 }]);
});

test("the longest run knows its first and last day", () => {
  const s = summarize(combine(range("2026-01-01", 5), range("2026-02-01", 2)));
  assert.equal(s.longestStreak, 5);
  assert.equal(s.streakStart, "2026-01-01");
  assert.equal(s.streakEnd, "2026-01-05");
});

test("weekly columns split into work and personal, adding up to the weekly totals", async () => {
  const { weekSplit } = await import("../src/activity.mjs");
  const days = combine(fx.personal, fx.work), split = weekSplit(days), totals = weeks(days);
  assert.equal(split.length, 53);
  split.forEach((w, i) => assert.equal(w.work + w.personal, totals[i]));
  assert.ok(split.some(w => w.work > 0) && split.some(w => w.personal > 0));
});

test("the daily sentence says how much is on the work account, in plain words", async () => {
  const { yearSentence } = await import("../src/activity.mjs");
  const most = yearSentence(combine(range("2026-05-01", 10, 1), range("2026-05-01", 10, 3)));
  assert.equal(most, "Most of this year’s GitHub activity is on my work account, and May was the busiest month.");
  const half = yearSentence(combine(range("2026-05-01", 10, 4), range("2026-05-01", 10, 5)));
  assert.match(half, /^More than half of this year’s GitHub activity is on my work account,/);
  const some = yearSentence(combine(range("2026-05-01", 10, 3), range("2026-05-01", 10, 1)));
  assert.match(some, /^25% of this year’s GitHub activity is on my work account,/);
  const real = yearSentence(combine(fx.personal, fx.work));
  assert.match(real, /on my work account, and November was the busiest month\.$/);
  assert.doesNotMatch(real, /\d+ days/);
  assert.doesNotMatch(real, /[–—]/);
});
