// The header: his name, what he is, things he built lately typed in turn, and the phone stack breathing open
// while one bright edge runs from the screen down to the data and back up.
import { svgDoc, esc } from "../svg.mjs";
import { fontFaces, FAMILY } from "../fonts.mjs";
import { PARTS, figureCss, nodeSvg } from "./figure.mjs";

const RECENT = ["a ledger that can’t drift.", "a CRM that works with no signal.", "an SEO tool that lives inside AI agents."];
const LOOP = 9; // seconds per breath of the stack
// when the bright edge sits on each layer, as fractions of the loop: down from the glass, then back up
const VISITS = { glass: [0.34, 0.86], app: [0.42, 0.78], server: [0.5, 0.7], data: [0.6] };

function layerCss(layers) {
  return layers.map((l, i) => {
    const lift = (l.apartY * 0.85).toFixed(2), name = l.name;
    const breathe = l.apartY ? `@keyframes b-${name}{0%,12%{transform:translateY(0)}30%,72%{transform:translateY(-${lift}px)}90%,100%{transform:translateY(0)}}` +
      `.L-${name}{animation:b-${name} ${LOOP}s cubic-bezier(.32,.72,0,1) ${(i * 0.08).toFixed(2)}s infinite both}` : "";
    const stops = VISITS[name].map(at => `${((at - 0.03) * 100).toFixed(1)}%{opacity:0}${(at * 100).toFixed(1)}%{opacity:1}${((at + 0.04) * 100).toFixed(1)}%{opacity:0}`).join("");
    return breathe + `@keyframes h-${name}{0%{opacity:0}${stops}100%{opacity:0}}.H-${name}{opacity:0;animation:h-${name} ${LOOP}s linear infinite both}`;
  }).join("");
}

export function renderHeader(t) {
  const W = 1200, H = 440, BAND = 32; // a clear band under the card, before the intro text
  const typeIn = RECENT.map((_, i) => {
    const a = (i / RECENT.length) * 100, b = a + 100 / RECENT.length;
    const on = a + 1, typed = a + 8, hold = b - 4;
    return `@keyframes r${i}{0%,${on.toFixed(1)}%{clip-path:inset(0 100% 0 0);opacity:1}${typed.toFixed(1)}%,${hold.toFixed(1)}%{clip-path:inset(0 0 0 0);opacity:1}${(hold + 2).toFixed(1)}%,100%{clip-path:inset(0 0 0 0);opacity:0}}` +
      `.r${i}{animation:r${i} ${RECENT.length * 4}s steps(28,end) infinite both}`;
  }).join("");
  const css = fontFaces(["display", "body"]) +
    `.bg{fill:${t.bg}}.name{font:800 92px/1 ${FAMILY.display};fill:${t.ink};letter-spacing:-2.6px}` +
    `.role{font:400 34px ${FAMILY.body};fill:${t.inkDim}}.lead{font:400 34px ${FAMILY.body};fill:${t.ink}}` +
    `.rec{font:400 34px ${FAMILY.body};fill:${t.blue}}.rec{opacity:0}.r0{opacity:1}` +
    `.mark rect{fill:${t.ink}}.mark path{fill:${t.bg}}.mark circle{fill:${t.blue}}` +
    figureCss(t) + layerCss(PARTS.layers) + typeIn +
    `@media (prefers-reduced-motion: reduce){.H-glass,.H-app,.H-server,.H-data{opacity:0}.rec{opacity:0}.r0{opacity:1;clip-path:none}}`;

  const layers = PARTS.layers.map(l => {
    const bright = l.nodes.filter(n => n.cls === "sil").map(n => `<path class="nf hi" d="${n.d}"/>`).join("");
    return `<g class="L-${l.name}">${l.nodes.map(nodeSvg).join("")}<g class="H-${l.name}">${bright}</g></g>`;
  }).join("");

  const body = `<rect class="bg" width="${W}" height="${H}" rx="24"/>` +
    `<g class="mark" transform="translate(72 64)"><rect width="44" height="44" rx="6"/><path transform="translate(5.5 36) scale(0.0425 -0.0425)" d="M33 0V152L355 514V526H43V660H531V495L220 145V134H544V0Z"/><circle cx="34.5" cy="31" r="4.8"/></g>` +
    `<text class="name" x="68" y="214">Muhammad</text><text class="name" x="68" y="306">Zaman Khan</text>` +
    `<text class="role" x="72" y="362">Software engineer in Lahore.</text>` +
    `<text x="72" y="406"><tspan class="lead">I built </tspan></text>` +
    RECENT.map((r, i) => `<text class="rec r${i}" x="168" y="406">${esc(r)}</text>`).join("") +
    `<g class="f" transform="translate(700 -20) scale(1.3)">${layers}</g>`;

  return svgDoc({ width: W, height: H + BAND, title: "Muhammad Zaman Khan, software engineer in Lahore",
    desc: "A phone taken apart into glass, app, server and data breathes open while a bright edge runs down to the data and back. Beside it: things he built recently, a ledger that can't drift, a CRM that works with no signal, an SEO tool inside AI agents.", css, body });
}
