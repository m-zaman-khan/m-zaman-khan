// The stack as the layers of a product, from the screen at the top to the data at the base, the way the page
// describes the work: "from the database to the screen". Each tool is a chip with its Simple Icons mark in the
// page's ink. The layers settle once, data first, then hold. "wide" for desktop; "narrow" stacks each layer's
// label over its chips for phones, with nothing under 26 units.
import { readFileSync } from "node:fs";
import { svgDoc, esc } from "../svg.mjs";
import { fontFaces, FAMILY } from "../fonts.mjs";

const LAYERS = [
  ["Web screens", [["typescript", "TypeScript"], ["react", "React"], ["nextdotjs", "Next.js"], ["tailwindcss", "Tailwind CSS"]]],
  ["Phone apps", [["react", "React Native"], ["expo", "Expo"]]],
  ["Servers", [["nodedotjs", "Node.js"], ["fastapi", "FastAPI"], ["rubyonrails", "Ruby on Rails"]]],
  ["Content and AI", [["strapi", "Strapi"], ["sanity", "Sanity"], ["openai", "OpenAI"], ["anthropic", "Anthropic"]]],
  ["Data", [["postgresql", "PostgreSQL"], ["supabase", "Supabase"], ["prisma", "Prisma"]]],
  ["Ships with", [["docker", "Docker"], ["githubactions", "GitHub Actions"], ["vercel", "Vercel"]]],
];
const LAYOUT = {
  wide: { W: 1200, pad: 40, label: 26, chip: 28, chipH: 58, icon: 28, gap: 12, labelW: 220, bandPad: 14, bandGap: 12 },
  narrow: { W: 640, pad: 28, label: 26, chip: 26, chipH: 52, icon: 26, gap: 10, labelW: 0, bandPad: 16, bandGap: 14 },
};
const icon = slug => readFileSync(new URL(`../icons/${slug}.txt`, import.meta.url), "utf8");
const textW = (s, size) => s.length * size * 0.53; // Geist runs about 0.47em a character; 0.53 keeps chips roomy

export function renderStack(t, v = "wide") {
  const L = LAYOUT[v], inner = L.W - 2 * L.pad - 2 * L.bandPad;
  let y = L.pad, body = "", css = "";
  LAYERS.forEach(([name, tools], k) => {
    const base = k === LAYERS.length - 1;
    // lay the chips out in rows, wrapping when a row is full
    const x0 = L.labelW ? L.pad + L.bandPad + L.labelW : L.pad + L.bandPad, maxX = L.pad + L.bandPad + inner;
    const top = y + L.bandPad + (L.labelW ? 0 : L.label + 14);
    let cx = x0, cy = top, chips = "";
    for (const [slug, label] of tools) {
      const w = Math.round(L.icon + 12 + textW(label, L.chip) + 36);
      if (cx + w > maxX && cx > x0) { cx = x0; cy += L.chipH + L.gap; }
      const s = (L.icon / 24).toFixed(3), iy = cy + (L.chipH - L.icon) / 2;
      chips += `<rect class="chip" x="${cx}" y="${cy}" width="${w}" height="${L.chipH}" rx="${L.chipH / 2}"/>` +
        `<g transform="translate(${cx + 18} ${iy}) scale(${s})"><path class="mark" d="${icon(slug)}"/></g>` +
        `<text class="name" x="${cx + 18 + L.icon + 12}" y="${cy + L.chipH / 2 + L.chip * 0.35}">${esc(label)}</text>`;
      cx += w + L.gap;
    }
    const h = cy + L.chipH + L.bandPad - y;
    const labelY = L.labelW ? y + L.bandPad + L.chipH / 2 + L.label * 0.35 : y + L.bandPad + L.label * 0.8;
    body += `<g class="layer l${k}">${k ? `<line class="${base ? "div base" : "div"}" x1="${L.pad}" y1="${y - L.bandGap / 2}" x2="${L.W - L.pad}" y2="${y - L.bandGap / 2}"/>` : ""}` +
      `<text class="lab" x="${L.pad + L.bandPad + 6}" y="${labelY}">${esc(name)}</text>${chips}</g>`;
    // the data layer lands first and the screens last: the product is built from the base up
    const order = k === LAYERS.length - 1 ? 0 : LAYERS.length - 1 - k;
    css += `.l${k}{animation-delay:${(0.1 + order * 0.09).toFixed(2)}s}`;
    y += h + L.bandGap;
  });
  const H = y - L.bandGap + L.pad;
  const style = fontFaces(["body"]) +
    `.bg{fill:${t.bg}}.div{stroke:${t.line2};stroke-width:1.5}.div.base{stroke-dasharray:6 6}` +
    `.chip{fill:${t.bg};stroke:${t.line2};stroke-width:1.5}.mark{fill:${t.ink}}` +
    `.lab{font:400 ${L.label}px ${FAMILY.body};fill:${t.inkFaint}}.name{font:400 ${L.chip}px ${FAMILY.body};fill:${t.ink}}` +
    `.layer{transform-box:fill-box;transform-origin:50% 100%;animation:settle .55s cubic-bezier(.23,1,.32,1) both}` +
    `@keyframes settle{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}` + css;
  const all = LAYERS.map(([n, tools]) => `${n}: ${tools.map(([, l]) => l).join(", ")}`).join(". ");
  return svgDoc({ width: L.W, height: H, title: "Stack, from the screen to the data", desc: `${all}.`, css: style,
    body: `<rect class="bg" width="${L.W}" height="${H}" rx="24"/>${body}` });
}
