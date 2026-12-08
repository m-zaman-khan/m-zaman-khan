// Subset WOFF fonts embedded as data URLs: an SVG shown through <img> cannot load anything else.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const FACES = {
  display: ["Bricolage Grotesque", "bricolage-800.woff", 800],
  body: ["Geist", "geist-400.woff", 400],
  mono: ["Geist Mono", "geist-mono-400.woff", 400],
};
export const FAMILY = { display: `"Bricolage Grotesque"`, body: `"Geist"`, mono: `"Geist Mono"` };

const cache = new Map();
export function fontFaces(names) {
  return names
    .map(n => {
      const [family, file, weight] = FACES[n];
      if (!cache.has(file)) cache.set(file, readFileSync(fileURLToPath(new URL(`../fonts/${file}`, import.meta.url))).toString("base64"));
      return `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff;base64,${cache.get(file)}) format("woff")}`;
    })
    .join("");
}
