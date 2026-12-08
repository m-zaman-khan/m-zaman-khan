// The header: his name, what he is, and three things he built, typed in turn. Beside them, three live tiles
// from the real work; the tile for the phrase being typed lights up and plays its moment. "wide" (desktop) puts
// the tiles beside the name; "narrow" (phones) stacks them under it, so their words stay readable.
import { svgDoc, esc } from "../svg.mjs";
import { fontFaces, FAMILY } from "../fonts.mjs";
import { EASE, SPRING_S, track } from "./motion.mjs";

const RECENT = ["a ledger that can’t drift.", "a CRM that works with no signal.", "an SEO tool that lives inside AI agents."];
const LOOP = 12, TH = 104;
const LAYOUT = {
  wide: { W: 1200, H: 440, X: 790, TW: 360, TY: [36, 168, 300], name: 92, nameY: [214, 306], mark: [72, 64], text: 34, roleY: 362, builtY: 406, phraseX: 168 },
  narrow: { W: 640, H: 700, X: 32, TW: 576, TY: [338, 456, 574], name: 72, nameY: [150, 224], mark: [32, 40], text: 28, roleY: 274, builtY: 312, phraseX: 111 },
};
const T = (cls, x, y, str, a) => `<text class="${cls}" x="${x}" y="${y}"${a ? ` text-anchor="${a}"` : ""}>${esc(str)}</text>`;
const tick = (x, y) => `<polyline class="tk" points="${x},${y} ${x + 6},${y + 6} ${x + 17},${y - 7}"/>`;

/** Tile k is lit while phrase k is typed, and flips from its before to its after state a second in. */
function tileCss(k) {
  const a = 4 * k, on = "opacity:1", dim = "opacity:.42";
  const lit = k === 0 ? [[0, dim], [0.1, dim, EASE.out], [0.5, on], [3.8, on, EASE.out], [4.2, dim], [LOOP, dim]]
    : [[0, dim], [a - 0.2, dim, EASE.out], [a + 0.2, on], [a + 3.8, on, EASE.out], [Math.min(a + 4.2, LOOP), dim], [LOOP, dim]];
  const hl = lit.map(([t, css, e]) => [t, css === on ? "opacity:1" : "opacity:0", e]);
  const flip = (show, hide) => k === 0
    ? [[0, hide], [a + 1.0, hide, EASE.out], [a + 1.35, show], [LOOP, show]]
    : [[0, show], [a, show, EASE.out], [a + 0.15, hide], [a + 1.0, hide, EASE.out], [a + 1.35, show], [LOOP, show]];
  return track(`tile${k}`, LOOP, lit, on) + track(`hl${k}`, LOOP, hl, "opacity:0") +
    track(`af${k}`, LOOP, flip("opacity:1", "opacity:0"), "opacity:1") + track(`bf${k}`, LOOP, flip("opacity:0", "opacity:1"), "opacity:0");
}

function tiles(t, { X, TW, TY }) {
  const box = (k, inner) => { const y = TY[k]; return `<g class="tile${k}"><rect class="tile" x="${X}" y="${y}" width="${TW}" height="${TH}" rx="18"/><rect class="tlh hl${k}" x="${X}" y="${y}" width="${TW}" height="${TH}" rx="18"/>${inner(y)}</g>`; };
  const L = X + 24, R = X + TW - 24;
  const bars = (y, cls) => `<g class="bars ${cls}">${[0, 1, 2, 3].map(i => `<rect x="${L + i * 8}" y="${y - 5 - i * 5}" width="5" height="${5 + i * 5}" rx="1.5"/>`).join("")}</g>`;
  const CX = L + 38, R0 = 34;
  const pt = s => { const ang = Math.PI - (s / 100) * Math.PI; return `${(CX + R0 * Math.cos(ang)).toFixed(1)},${(0 - R0 * Math.sin(ang)).toFixed(1)}`; };
  const bands = [[0, 39, "bad"], [40, 59, "warn"], [60, 74, "gold"], [75, 89, "lime"], [90, 100, "ok"]]
    .map(([a, b, c]) => `<path d="M${pt(a + 1.2)} A${R0} ${R0} 0 0 1 ${pt(b - 0.2)}" style="fill:none;stroke:${t[c]};stroke-width:8"/>`).join("");
  return box(0, y => T("tt", L, y + 44, "£12.40 in, £12.40 out") +
      `<g class="bf0">${T("ts", L, y + 82, "checking…")}</g><g class="af0">${tick(L, y + 74)}${T("tt ok", L + 30, y + 82, "Adds up to the penny")}</g>`) +
    box(1, y => `<g class="bf1">${bars(y + 44, "")}${T("ts", L + 44, y + 44, "No signal")}${T("ts", L, y + 82, "3 jobs saved on the phone")}</g>` +
      `<g class="af1">${bars(y + 44, "on")}${T("tt ok", L + 44, y + 44, "Back online")}${tick(L, y + 74)}${T("tt ok", L + 30, y + 82, "3 jobs synced")}</g>`) +
    box(2, y => `<g transform="translate(0 ${y + 82})">${bands}<line class="ndl" x1="${CX - 28}" y1="0" x2="${CX}" y2="0"/><circle cx="${CX}" cy="0" r="4.5" style="fill:${t.ink}"/></g>` +
      `<g class="bf2">${T("tn warn", L + 96, y + 80, "49")}${T("ts warn", L + 176, y + 82, "Poor")}</g><g class="af2">${T("tn ok", L + 96, y + 80, "86")}${T("tt ok", L + 176, y + 82, "Good")}</g>` +
      T("ts", L + 176, y + 46, "SEO score"));
}

export function renderHeader(t, v = "wide") {
  const Lo = LAYOUT[v], { W, H } = Lo, BAND = 32; // a clear band under the card, before the intro text
  const typeIn = RECENT.map((_, i) => {
    const a = (i / RECENT.length) * 100, b = a + 100 / RECENT.length;
    const on = a + 1, typed = a + 8, hold = b - 4;
    return `@keyframes r${i}{0%,${on.toFixed(1)}%{clip-path:inset(0 100% 0 0);opacity:1}${typed.toFixed(1)}%,${hold.toFixed(1)}%{clip-path:inset(0 0 0 0);opacity:1}${(hold + 2).toFixed(1)}%,100%{clip-path:inset(0 0 0 0);opacity:0}}` +
      `.r${i}{animation:r${i} ${RECENT.length * 4}s steps(28,end) infinite both}`;
  }).join("");
  const css = fontFaces(["display", "body"]) +
    `.bg{fill:${t.bg}}.name{font:800 ${Lo.name}px/1 ${FAMILY.display};fill:${t.ink};letter-spacing:-2.6px}` +
    `.role{font:400 ${Lo.text}px ${FAMILY.body};fill:${t.inkDim}}.lead{font:400 ${Lo.text}px ${FAMILY.body};fill:${t.ink}}` +
    `.rec{font:400 ${Lo.text}px ${FAMILY.body};fill:${t.blue}}.rec{opacity:0}.r0{opacity:1}` +
    `.mark rect{fill:${t.ink}}.mark path{fill:${t.bg}}.mark circle{fill:${t.blue}}` +
    `.tile{fill:${t.bg2};stroke:${t.line2};stroke-width:1.5}.tlh{fill:none;stroke:${t.blue};stroke-width:2.5}` +
    `.tt{font:400 27px ${FAMILY.body};fill:${t.ink}}.ts{font:400 25px ${FAMILY.body};fill:${t.inkFaint}}.tn{font:800 46px ${FAMILY.display};letter-spacing:-1px}` +
    `.ok{fill:${t.ok}}.warn{fill:${t.warn}}.tk{fill:none;stroke:${t.ok};stroke-width:3;stroke-linecap:round;stroke-linejoin:round}` +
    `.bars rect{fill:${t.line2}}.bars.on rect{fill:${t.ok}}.ndl{stroke:${t.ink};stroke-width:3.5;stroke-linecap:round;transform-box:fill-box;transform-origin:100% 50%}` +
    `[class^="tile"],[class^="af"],[class^="bf"]{transform-box:fill-box}` +
    [0, 1, 2].map(tileCss).join("") +
    // the SEO tile's needle: resets to 49 as its turn starts, then springs to 86 with the flip
    track("ndl", LOOP, [[0, "transform:rotate(154.8deg)"], [8.0, "transform:rotate(154.8deg)", EASE.out], [8.15, "transform:rotate(88.2deg)"],
      [9.0, "transform:rotate(88.2deg)", EASE.spring], [9.0 + SPRING_S, "transform:rotate(154.8deg)"], [LOOP, "transform:rotate(154.8deg)"]], "transform:rotate(154.8deg)") +
    typeIn + `@media (prefers-reduced-motion: reduce){.rec{opacity:0}.r0{opacity:1;clip-path:none}}`;

  const body = `<rect class="bg" width="${W}" height="${H}" rx="24"/>` +
    `<g class="mark" transform="translate(${Lo.mark.join(" ")})"><rect width="44" height="44" rx="6"/><path transform="translate(5.5 36) scale(0.0425 -0.0425)" d="M33 0V152L355 514V526H43V660H531V495L220 145V134H544V0Z"/><circle cx="34.5" cy="31" r="4.8"/></g>` +
    `<text class="name" x="${Lo.mark[0] - 4}" y="${Lo.nameY[0]}">Muhammad</text><text class="name" x="${Lo.mark[0] - 4}" y="${Lo.nameY[1]}">Zaman Khan</text>` +
    `<text class="role" x="${Lo.mark[0]}" y="${Lo.roleY}">Software engineer in Lahore.</text>` +
    `<text x="${Lo.mark[0]}" y="${Lo.builtY}"><tspan class="lead">I built </tspan></text>` +
    RECENT.map((r, i) => `<text class="rec r${i}" x="${Lo.phraseX}" y="${Lo.builtY}">${esc(r)}</text>`).join("") +
    tiles(t, Lo);

  return svgDoc({ width: W, height: H + BAND, title: "Muhammad Zaman Khan, software engineer in Lahore",
    desc: "Things he built, typed in turn: a ledger that can't drift, a CRM that works with no signal, an SEO tool that lives inside AI agents. Beside them, a tile for each: paid in £12.40, paid out £12.40, adds up; no signal, then back online with 3 jobs synced; an SEO score going from 49, Poor, to 86, Good.", css, body });
}
