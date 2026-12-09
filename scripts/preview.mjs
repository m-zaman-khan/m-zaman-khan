// Renders README.md through GitHub's own markdown API (sanitizer included), the way the profile page shows it.
// The API's "markdown" mode pulls <img> out of <picture>, so this uses "gfm" mode, which keeps pictures intact
// but turns every single newline into a break; the profile page treats one as a space, so text paragraphs are
// joined here first (HTML blocks and code fences are left alone), and layout bugs like merged lines still show. and screenshots the result
// as the profile page shows it: light and dark, desktop and phone.   node scripts/preview.mjs [ms]
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(process.env.HAIRLINE_LOOK_CACHE ? process.env.HAIRLINE_LOOK_CACHE + "/" : "C:/Users/Public/hairline-look/");
const { chromium } = require("playwright-core");
const wait = +(process.argv[2] || 6000);
const asReadme = md => md.split(/\n{2,}/).map(b => /^(<|```|#|- |\d+\. )/.test(b.trimStart()) ? b : b.replace(/\n/g, " ")).join("\n\n");

const res = await fetch("https://api.github.com/markdown", {
  method: "POST", headers: { "Content-Type": "application/json", "User-Agent": "m-zaman-khan-readme-preview" },
  body: JSON.stringify({ text: asReadme(readFileSync(ROOT + "README.md", "utf8")), mode: "gfm", context: "m-zaman-khan/m-zaman-khan" }),
});
if (!res.ok) throw new Error(`markdown API ${res.status}`);
const html = (await res.text()).replace(/(src|srcset)="assets\//g, '$1="../assets/');
console.log(`GitHub kept ${(html.match(/<picture>/g) || []).length} picture tags and ${(html.match(/<source /g) || []).length} dark sources`);
mkdirSync(ROOT + "out/shots", { recursive: true });
writeFileSync(ROOT + "out/preview.html", `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/github-markdown-css@5/github-markdown.css">` +
  `<style>body{margin:0;background:#fff}@media (prefers-color-scheme:dark){body{background:#0d1117}}.markdown-body{box-sizing:border-box;max-width:896px;margin:0 auto;padding:32px}</style><article class="markdown-body">${html}</article>`);
const b = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
for (const theme of ["light", "dark"]) for (const w of [1280, 390]) {
  const p = await b.newPage({ viewport: { width: w, height: 5200 }, colorScheme: theme });
  await p.goto(pathToFileURL(ROOT + "out/preview.html").href); await p.waitForTimeout(wait);
  const out = ROOT + `out/shots/preview-${theme}-${w}.png`;
  await p.screenshot({ path: out, fullPage: true }); await p.close(); console.log(out);
}
await b.close();
