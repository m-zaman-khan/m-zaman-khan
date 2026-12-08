// A year of activity from both accounts: one sentence whose numbers roll in, over a skyline of the 53 weeks
// that rises in a wave. The busiest month's weeks take the accent; this week's top keeps a slow pulse.
import { svgDoc, esc } from "../svg.mjs";
import { fontFaces, FAMILY } from "../fonts.mjs";
import { summarize, weeks, heights, weekStarts } from "../activity.mjs";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// Widths of the fixed words at 40px Geist, measured in Chrome (out/measure.svg); digits are Geist Mono, 24px each.
const WORD = { contributionsOn: 316, daysInYear: 383, longestRun: 240, daysBusiest: 399 };
const DIGIT = 24, LINE = 48;

/** A number whose digits roll up from 0, like an odometer, at (x, y). Returns [svg, css, width]. */
function odometer(id, value, x, y, delay) {
  const s = value.toLocaleString("en-US");
  let svg = "", css = "", cx = x;
  [...s].forEach((c, k) => {
    const isDigit = /\d/.test(c), at = cx;
    cx += isDigit ? DIGIT : DIGIT * 0.5;
    if (!isDigit) { svg += `<text class="num" x="${at - DIGIT * 0.22}" y="${y}">${esc(c)}</text>`; return; }
    const d = +c, cls = `${id}${k}`, shift = d * LINE;
    svg += `<clipPath id="c${cls}"><rect x="${at}" y="${y - 38}" width="${DIGIT}" height="${LINE}"/></clipPath>` +
      `<g clip-path="url(#c${cls})"><g class="o ${cls}">` +
      Array.from({ length: 10 }, (_, j) => `<text class="num" x="${at}" y="${y + j * LINE}">${j}</text>`).join("") + `</g></g>`;
    css += `.${cls}{transform:translateY(-${shift}px);animation:roll-${cls} 1.4s cubic-bezier(.32,.72,0,1) ${(delay + k * 0.06).toFixed(2)}s both}` +
      `@keyframes roll-${cls}{from{transform:translateY(0)}to{transform:translateY(-${shift}px)}}`;
  });
  return [svg, css, cx - x];
}

export function renderActivity(t, days) {
  const W = 1200, H = 600, X = 72;
  const sum = summarize(days), totals = weeks(days), hs = heights(totals, 190), starts = weekStarts(days);
  const busy = sum.busiestMonth.month, monthName = MONTHS[+busy.slice(5, 7) - 1];

  // the sentence
  const [n1, c1, w1] = odometer("a", sum.total, X, 120, 0.2);
  const x2 = X + w1 + WORD.contributionsOn;
  const [n2, c2, w2] = odometer("b", sum.activeDays, x2, 120, 0.35);
  const x3 = X + WORD.longestRun;
  const [n3, c3, w3] = odometer("c", sum.longestStreak, x3, 178, 0.5);
  const sentence =
    n1 + `<text class="w" x="${X + w1}" y="120" xml:space="preserve"> contributions on </text>` + n2 +
    `<text class="w" x="${x2 + w2}" y="120" xml:space="preserve"> days in the last year.</text>` +
    `<text class="w" x="${X}" y="178" xml:space="preserve">Longest run: </text>` + n3 +
    `<text class="w" x="${x3 + w3}" y="178" xml:space="preserve"> days. Busiest month: </text>` +
    `<text class="w strong" x="${x3 + w3 + WORD.daysBusiest}" y="178">${monthName}.</text>` +
    `<text class="cap" x="${X}" y="232">Personal and work accounts combined, updated every day.</text>`;

  // the skyline: oblique boxes along one row, painted left to right so each covers the one before
  const B = 13, D = 13, STEP = (W - 2 * X - D * 0.6) / 53, BASE = 540;
  const P = (x, y, z) => `${(x + y * 0.6).toFixed(1)},${(BASE - z - y * 0.35).toFixed(1)}`;
  let cols = "", css = "";
  hs.forEach((h, i) => {
    const x = X + i * STEP, inBusy = starts[i].slice(0, 7) === busy || (i < 52 && starts[i + 1].slice(0, 7) === busy && starts[i] < busy + "-01");
    const cls = inBusy ? "hi" : "sil";
    const g = h < 1
      ? `<polygon class="lo" points="${P(x, 0, 0)} ${P(x + B, 0, 0)} ${P(x + B, D, 0)} ${P(x, D, 0)}"/>`
      : `<polygon class="${cls}" points="${P(x, 0, 0)} ${P(x + B, 0, 0)} ${P(x + B, D, 0)} ${P(x + B, D, h)} ${P(x, D, h)} ${P(x, 0, h)}"/>` +
        `<polyline class="lo nf" points="${P(x, 0, h)} ${P(x + B, 0, h)} ${P(x + B, D, h)}"/><polyline class="lo nf" points="${P(x + B, 0, h)} ${P(x + B, 0, 0)}"/>`;
    cols += `<g class="col k${i}">${g}</g>`;
    css += `.k${i}{animation-delay:${(0.15 + i * 0.018).toFixed(3)}s}`;
  });
  const last = X + 52 * STEP, today = P(last + B / 2, D / 2, hs[52] + 9).split(",");
  const ticks = starts.map((d, i) => (i && d.slice(5, 7) !== starts[i - 1].slice(5, 7) && ["01", "04", "07", "10"].includes(d.slice(5, 7))
    ? `<text class="tick" x="${(X + i * STEP).toFixed(1)}" y="${BASE + 34}">${MONTHS[+d.slice(5, 7) - 1].slice(0, 3)}</text>` : "")).join("");

  const style = fontFaces(["body", "mono"]) +
    `.bg{fill:${t.bg}}.w{font:400 40px ${FAMILY.body};fill:${t.inkDim}}.strong{fill:${t.ink}}` +
    `.num{font:400 40px ${FAMILY.mono};fill:${t.blue}}.cap{font:400 26px ${FAMILY.body};fill:${t.inkFaint}}` +
    `.tick{font:400 22px ${FAMILY.body};fill:${t.inkFaint}}` +
    `.sky polygon,.sky polyline{fill:${t.bg};stroke:${t.inkFaint};stroke-width:1.2;stroke-linejoin:round}` +
    `.sky .sil{stroke:${t.inkDim}}.sky .hi{stroke:${t.blue};stroke-width:1.6}.sky .lo{stroke:${t.line2}}.sky .nf{fill:none}` +
    `.col{transform-box:fill-box;transform-origin:50% 100%;animation:rise .9s cubic-bezier(.32,.72,0,1) both}` +
    `@keyframes rise{from{transform:scaleY(.02)}to{transform:scaleY(1)}}` +
    `.now{fill:${t.blue};transform-box:fill-box;transform-origin:center;animation:pulse 2.4s ease-in-out 2s infinite both}` +
    `@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(.6)}}` +
    c1 + c2 + c3 + css;

  const body = `<rect class="bg" width="${W}" height="${H}" rx="24"/>` + sentence +
    `<g class="sky">${cols}</g><circle class="now" cx="${today[0]}" cy="${today[1]}" r="4.5"/>` + ticks;
  return svgDoc({
    width: W, height: H, title: `${sum.total.toLocaleString("en-US")} contributions in the last year`,
    desc: `${sum.total.toLocaleString("en-US")} contributions on ${sum.activeDays} days in the last year, across his personal and work GitHub accounts. Longest run: ${sum.longestStreak} days. Busiest month: ${monthName}. Drawn as 53 weekly columns.`,
    css: style, body,
  });
}
