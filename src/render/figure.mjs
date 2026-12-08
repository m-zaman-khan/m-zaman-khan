// The hairline figure's lines, coloured from the theme: bright outside, dim inside, one accent.
import { readFileSync } from "node:fs";

export const PARTS = JSON.parse(readFileSync(new URL("../figure-parts.json", import.meta.url), "utf8"));

export const figureCss = t => [
  `.f path,.f circle{fill:${t.bg};stroke:${t.inkFaint};stroke-width:1.1;stroke-linejoin:round;stroke-linecap:round}`,
  `.f .sil{stroke:${t.inkDim}}`, `.f .lo{stroke:${t.line2}}`, `.f .nf{fill:none}`,
  `.f .hi{stroke:${t.blue};stroke-width:1.5}`,
  `.f circle.dot{fill:${t.blue};stroke:none}`, `.f circle.off{fill:${t.line2};stroke:none}`,
].join("");

export const nodeSvg = n => n.tag === "circle"
  ? `<circle class="${n.cls}" cx="${n.cx}" cy="${n.cy}" r="${n.r}"/>`
  : `<path class="${n.cls}" d="${n.d}"/>`;
