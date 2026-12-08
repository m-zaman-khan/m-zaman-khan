// Fonts embedded as data URLs: an SVG shown through <img> cannot load anything else. Renderers write a
// placeholder per face; embedFonts() swaps in a subset holding only the letters that picture uses (via
// scripts/subset.py and fontTools), or the whole bundled subset when Python or fontTools is missing.
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const FACES = {
  display: ["Bricolage Grotesque", "bricolage-800.woff", 800],
  body: ["Geist", "geist-400.woff", 400],
  mono: ["Geist Mono", "geist-mono-400.woff", 400],
};
export const FAMILY = { display: `"Bricolage Grotesque"`, body: `"Geist"`, mono: `"Geist Mono"` };
const TOKEN = /__FONT_(display|body|mono)__/g, FLAVOR = "__FONT_FLAVOR__";

export function fontFaces(names) {
  return names.map(n => {
    const [family, , weight] = FACES[n];
    return `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/${FLAVOR};base64,__FONT_${n}__) format("${FLAVOR}")}`;
  }).join("");
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'" };
/** Every character drawn as text in an SVG. */
export function drawnText(svg) {
  return [...svg.matchAll(/<(?:text|tspan)\b[^>]*>([^<]*)/g)].map(m => m[1]).join("").replace(/&(\w+|#\d+);/g, (e, k) => ENTITIES[k] ?? e);
}

const whole = n => readFileSync(fileURLToPath(new URL(`../fonts/${FACES[n][1]}`, import.meta.url))).toString("base64");

/** Replaces the placeholders in every [file, svg] pair with per-picture subsets. */
export function embedFonts(files) {
  const jobs = files.map(([id, svg]) => ({ id, text: drawnText(svg), fonts: [...new Set([...svg.matchAll(TOKEN)].map(m => m[1]))] })).filter(j => j.fonts.length);
  let got = null;
  if (jobs.length) {
    const py = spawnSync(process.env.PYTHON || (process.platform === "win32" ? "python" : "python3"),
      [fileURLToPath(new URL("../scripts/subset.py", import.meta.url))], { input: JSON.stringify({ jobs }), maxBuffer: 64 * 1024 * 1024, encoding: "utf8" });
    if (py.status === 0) got = JSON.parse(py.stdout);
    else console.warn(`font subsetting unavailable, embedding whole fonts (${(py.stderr || py.error?.message || "").trim().split("\n").at(-1)})`);
  }
  return files.map(([id, svg]) => [id, svg.replace(TOKEN, (_, n) => got?.[id]?.[n] ?? whole(n)).replaceAll(FLAVOR, got ? got.flavor : "woff")]);
}
