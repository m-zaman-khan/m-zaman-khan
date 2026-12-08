// The year, from both accounts: 53 weekly columns whose height is the week's activity, each stacked work (full
// accent, at the base) under personal (a lighter step of the same hue). It marks the busiest month, the longest
// run and this week, rises once and holds still. The sentence that reads it lives in README.md as real text.
// "wide" fills GitHub's desktop column; "narrow" is drawn for phones, with nothing under 26 units.
import { svgDoc, esc } from "../svg.mjs";
import { fontFaces, FAMILY } from "../fonts.mjs";
import { summarize, weekSplit, heights, weekStarts, yearSentence } from "../activity.mjs";

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LAYOUT = {
  wide: { W: 1200, H: 400, x0: 56, x1: 1144, base: 300, maxH: 170, bar: 14, text: 21, keyY: [52, 86], tickY: 334, bracketY: 352, runY: 384, ticks: "all" },
  narrow: { W: 640, H: 470, x0: 32, x1: 608, base: 330, maxH: 196, bar: 7, text: 26, keyY: [50, 90], tickY: 370, bracketY: 392, runY: 434, ticks: "quarters" },
};
const T = (cls, x, y, s, a) => `<text class="${cls}" x="${x}" y="${y}"${a ? ` text-anchor="${a}"` : ""}>${esc(s)}</text>`;
const r1 = n => Math.round(n * 10) / 10;

export function renderActivity(t, days, v = "wide") {
  const L = LAYOUT[v], s = summarize(days), split = weekSplit(days), starts = weekStarts(days);
  const totals = split.map(w => w.work + w.personal), hs = heights(totals, L.maxH);
  const pitch = (L.x1 - L.x0) / 53, colX = i => L.x0 + i * pitch + (pitch - L.bar) / 2;

  // columns: work at the base, personal on top, the split taken from the week's own counts
  let cols = "", css = "";
  split.forEach((w, i) => {
    const x = r1(colX(i)), h = hs[i];
    if (!totals[i] || h < 1.5) { cols += `<rect class="empty" x="${x}" y="${L.base - 3}" width="${L.bar}" height="3" rx="1.5"/>`; return; }
    const hw = r1((h * w.work) / totals[i]), hp = r1(h - hw);
    cols += `<g class="c c${i}">` +
      (hw > 0 ? `<rect class="wk" x="${x}" y="${r1(L.base - hw)}" width="${L.bar}" height="${hw}" rx="${Math.min(2, L.bar / 3)}"/>` : "") +
      (hp > 0 ? `<rect class="ps" x="${x}" y="${r1(L.base - h)}" width="${L.bar}" height="${hp}" rx="${Math.min(2, L.bar / 3)}"/>` : "") + `</g>`;
    css += `.c${i}{animation-delay:${(0.15 + i * 0.012).toFixed(3)}s}`;
  });

  // month ticks along the base: every month on desktop, the quarters on a phone
  let ticks = "";
  starts.forEach((d, i) => {
    const m = +d.slice(5, 7) - 1;
    if (!i || m === +starts[i - 1].slice(5, 7) - 1) return;
    if (L.ticks === "quarters" && m % 3) return;
    if (colX(i) > L.x1 - 2 * L.text) return;
    ticks += T("lab", r1(colX(i)), L.tickY, MON[m]);
  });

  // the busiest month: a label over its tallest week
  const busy = s.busiestMonth.month;
  let top = -1;
  starts.forEach((d, i) => { if ((d.slice(0, 7) === busy || (starts[i + 1] || "").slice(0, 7) === busy) && (top < 0 || hs[i] > hs[top])) top = i; });
  const bx = colX(top) + L.bar / 2, anchorEnd = bx > L.W * 0.75;
  const busiest = top < 0 ? "" : T("ink", r1(anchorEnd ? colX(top) + L.bar : bx), r1(L.base - hs[top] - 14), "busiest month", anchorEnd ? "end" : "middle");

  // the longest run: a bracket under the weeks it spans
  const wk = date => Math.max(0, starts.findLastIndex(d => d <= date));
  let run = "";
  if (s.streakStart && s.longestStreak > 1) {
    const a = colX(wk(s.streakStart)), b = colX(wk(s.streakEnd)) + L.bar, y = L.bracketY;
    const label = `longest run, ${s.longestStreak} days`, half = label.length * L.text * 0.26;
    const mid = Math.min(Math.max((a + b) / 2, L.x0 + half), L.x1 - half);
    run = `<path class="br" d="M${r1(a)} ${y - 8}V${y}H${r1(b)}V${y - 8}"/>` + T("lab", r1(mid), L.runY, label, "middle");
  }

  // this week: a still dot over the newest column
  const now = `<circle class="now" cx="${r1(colX(52) + L.bar / 2)}" cy="${r1(L.base - hs[52] - (L.text * 0.6))}" r="${v === "wide" ? 5 : 6}"/>`;
  const key = (y, cls, label) => `<rect class="${cls}" x="${L.x0}" y="${y - L.text * 0.72}" width="${L.text * 0.8}" height="${L.text * 0.8}" rx="3"/>` + T("lab", L.x0 + L.text * 1.25, y, label);

  const style = fontFaces(["body"]) +
    `.bg{fill:${t.bg}}.lab{font:400 ${L.text}px ${FAMILY.body};fill:${t.inkFaint}}.ink{font:400 ${L.text}px ${FAMILY.body};fill:${t.ink}}` +
    `.wk{fill:${t.blue}}.ps{fill:${t.blueSoft}}.empty{fill:${t.line2}}.now{fill:${t.ink}}.br{fill:none;stroke:${t.inkFaint};stroke-width:2;stroke-linejoin:round}` +
    `.c{transform-box:fill-box;transform-origin:50% 100%;animation:rise .6s cubic-bezier(.23,1,.32,1) both}@keyframes rise{from{transform:scaleY(.02)}to{transform:none}}` +
    `.ann{animation:fade .5s cubic-bezier(.23,1,.32,1) 1.1s both}@keyframes fade{from{opacity:0}to{opacity:1}}` + css;
  const body = `<rect class="bg" width="${L.W}" height="${L.H}" rx="24"/>` +
    `<g class="ann">${key(L.keyY[0], "wk", "work account")}${key(L.keyY[1], "ps", "personal account")}</g>` +
    cols + `<g class="ann">${busiest}${run}${now}</g>` + ticks;
  return svgDoc({ width: L.W, height: L.H, title: "A year of GitHub activity, work and personal accounts",
    desc: `${yearSentence(days)} Drawn as 53 weekly columns, each split into the work account at the base and the personal account on top.`, css: style, body });
}
