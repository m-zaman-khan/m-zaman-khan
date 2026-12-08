// Opens every picture's final frame (reduced motion) and reports text that collides with other text or with a
// tick, or spills outside the picture.   node scripts/overlaps.mjs
import { createRequire } from "node:module";
import { readdirSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(process.env.HAIRLINE_LOOK_CACHE ? process.env.HAIRLINE_LOOK_CACHE + "/" : "C:/Users/Public/hairline-look/");
const { chromium } = require("playwright-core");
const b = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
const p = await b.newPage({ reducedMotion: "reduce" });
// intended: the name's two lines sit tight, and the incoming call covers the dimmed list of towns
const ALLOWED = [/Muhammad.*Zaman Khan/, /Towing in .*(Incoming call|Found you on Google|Towing in Hillcrest)/];
let bad = 0;
for (const f of readdirSync(ROOT + "assets").filter(f => f.endsWith("-light.svg"))) {
  await p.goto(pathToFileURL(ROOT + "assets/" + f).href); await p.waitForTimeout(150);
  const issues = await p.evaluate(() => {
    const svg = document.documentElement, vb = svg.viewBox.baseVal, out = [];
    const seen = el => { for (let e = el; e && e !== svg; e = e.parentElement) if (getComputedStyle(e).opacity === "0") return false; return true; };
    const box = el => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, s: (el.textContent || el.tagName).slice(0, 28) }; };
    const texts = [...svg.querySelectorAll("text")].filter(seen).map(box), ticks = [...svg.querySelectorAll("polyline")].filter(seen).map(box);
    const hit = (a, c, pad = 1) => a.l < c.r - pad && c.l < a.r - pad && a.t < c.b - pad && c.t < a.b - pad;
    for (const a of texts) if (a.l < 0 || a.t < 0 || a.r > vb.width || a.b > vb.height) out.push(`outside: "${a.s}"`);
    texts.forEach((a, i) => texts.slice(i + 1).forEach(c => { if (hit(a, c, 3)) out.push(`text on text: "${a.s}" / "${c.s}"`); }));
    for (const a of texts) for (const c of ticks) if (hit(a, c, 1)) out.push(`text on tick: "${a.s}"`);
    return out;
  });
  issues.splice(0, issues.length, ...issues.filter(i => !ALLOWED.some(r => r.test(i))));
  if (issues.length) { bad += issues.length; console.log(f + ":\n  " + [...new Set(issues)].join("\n  ")); }
}
await b.close();
console.log(bad ? `${bad} problems` : "no collisions");
