// One year of activity from two GitHub accounts, added up by date. Pure functions; the fetch lives elsewhere.

const DAY = 86400000;
const toTime = date => Date.parse(date + "T00:00:00Z");
const toDate = t => new Date(t).toISOString().slice(0, 10);

/** Adds two { 'YYYY-MM-DD': count } maps into one sorted list of days, keeping each account's share. */
export function combine(personal, work) {
  const days = new Map();
  const day = date => days.get(date) || (days.set(date, { date, count: 0, personal: 0, work: 0 }), days.get(date));
  for (const [date, n] of Object.entries(personal || {})) { const d = day(date); d.personal += n; d.count += n; }
  for (const [date, n] of Object.entries(work || {})) { const d = day(date); d.work += n; d.count += n; }
  return [...days.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
}

/** The four figures the README shows. A missing date breaks a streak, as a quiet day does. */
export function summarize(days) {
  let total = 0, activeDays = 0, longestStreak = 0, run = 0, prev = null, runStart = null, streakStart = null, streakEnd = null;
  const months = new Map();
  for (const { date, count } of days) {
    total += count;
    months.set(date.slice(0, 7), (months.get(date.slice(0, 7)) || 0) + count);
    const t = toTime(date);
    if (count > 0) {
      activeDays++;
      run = prev !== null && t - prev === DAY && run > 0 ? run + 1 : 1;
      if (run === 1) runStart = date;
      if (run > longestStreak) { longestStreak = run; streakStart = runStart; streakEnd = date; }
    } else run = 0;
    prev = t;
  }
  const [month, monthTotal] = [...months].reduce((best, m) => (m[1] > best[1] ? m : best), ["", -1]);
  return { total, activeDays, longestStreak, streakStart, streakEnd, busiestMonth: { month, total: monthTotal } };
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

/** The same 53 weeks, each split into what came from the work and the personal account. */
export function weekSplit(days) {
  const out = Array.from({ length: 53 }, () => ({ work: 0, personal: 0 }));
  if (!days.length) return out;
  const newest = toTime(days.at(-1).date);
  const firstSunday = newest - new Date(newest).getUTCDay() * DAY - 52 * 7 * DAY;
  for (const { date, personal, work } of days) {
    const i = Math.floor((toTime(date) - firstSunday) / (7 * DAY));
    if (i >= 0 && i < 53) { out[i].work += work; out[i].personal += personal; }
  }
  return out;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** The line the README prints under the year: the work account's share in words, then the rhythm of the year. */
export function yearSentence(days) {
  const s = summarize(days), work = days.reduce((a, d) => a + d.work, 0);
  const share = s.total ? work / s.total : 0;
  const lead = share >= 0.6 ? "Most" : share > 0.5 ? "More than half" : `${Math.round(share * 100)}%`;
  const month = s.busiestMonth.month ? MONTHS[+s.busiestMonth.month.slice(5, 7) - 1] : "";
  return `${lead} of this year’s GitHub activity is on my work account. Active on ${s.activeDays} days, longest run ${s.longestStreak} days` +
    (month ? `, busiest in ${month}.` : ".");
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
