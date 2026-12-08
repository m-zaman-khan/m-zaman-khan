// One year of activity from two GitHub accounts, added up by date. Pure functions; the fetch lives elsewhere.

const DAY = 86400000;
const toTime = date => Date.parse(date + "T00:00:00Z");
const toDate = t => new Date(t).toISOString().slice(0, 10);

/** Adds two { 'YYYY-MM-DD': count } maps into one sorted list of days. */
export function combine(personal, work) {
  const sum = new Map();
  for (const map of [personal, work]) for (const [date, n] of Object.entries(map || {})) sum.set(date, (sum.get(date) || 0) + n);
  return [...sum].sort(([a], [b]) => (a < b ? -1 : 1)).map(([date, count]) => ({ date, count }));
}

/** The four figures the README shows. A missing date breaks a streak, as a quiet day does. */
export function summarize(days) {
  let total = 0, activeDays = 0, longestStreak = 0, run = 0, prev = null;
  const months = new Map();
  for (const { date, count } of days) {
    total += count;
    months.set(date.slice(0, 7), (months.get(date.slice(0, 7)) || 0) + count);
    const t = toTime(date);
    if (count > 0) {
      activeDays++;
      run = prev !== null && t - prev === DAY && run > 0 ? run + 1 : 1;
      longestStreak = Math.max(longestStreak, run);
    } else run = 0;
    prev = t;
  }
  const [month, monthTotal] = [...months].reduce((best, m) => (m[1] > best[1] ? m : best), ["", -1]);
  return { total, activeDays, longestStreak, busiestMonth: { month, total: monthTotal } };
}

/** 53 Sunday-start week totals, the last one holding the newest day, as GitHub draws the year. */
export function weeks(days) {
  if (!days.length) return Array(53).fill(0);
  const newest = toTime(days.at(-1).date);
  const lastSunday = newest - new Date(newest).getUTCDay() * DAY;
  const firstSunday = lastSunday - 52 * 7 * DAY;
  const out = Array(53).fill(0);
  for (const { date, count } of days) {
    const i = Math.floor((toTime(date) - firstSunday) / (7 * DAY));
    if (i >= 0 && i < 53) out[i] += count;
  }
  return out;
}

/** Column heights: square-root scale, capped at the 95th percentile so one huge week cannot flatten the rest. */
export function heights(weekTotals, max) {
  const sorted = [...weekTotals].sort((a, b) => a - b);
  const cap = sorted[Math.min(sorted.length - 1, Math.ceil(0.95 * sorted.length) - 1)];
  if (!cap) return weekTotals.map(() => 0);
  return weekTotals.map(v => Math.round((Math.sqrt(Math.min(v, cap)) / Math.sqrt(cap)) * max * 100) / 100);
}

/** The Sunday each of the 53 columns starts on, oldest first. */
export function weekStarts(days) {
  const newest = days.length ? toTime(days.at(-1).date) : Date.now();
  const lastSunday = newest - new Date(newest).getUTCDay() * DAY;
  return Array.from({ length: 53 }, (_, i) => toDate(lastSunday - (52 - i) * 7 * DAY));
}

export { toDate };
