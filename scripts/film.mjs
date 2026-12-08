// A filmstrip of one image: several moments of its loop on one sheet.  node scripts/film.mjs <name> <theme> <s,s,s...>
import { createRequire } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";
import { writeFileSync, mkdirSync } from "node:fs";
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(process.env.HAIRLINE_LOOK_CACHE ? process.env.HAIRLINE_LOOK_CACHE + "/" : "C:/Users/Public/hairline-look/");
const { chromium } = require("playwright-core");
const [name, theme, times] = process.argv.slice(2);
mkdirSync(ROOT + "out/shots", { recursive: true });
const html = ROOT + `out/film-${theme}.html`;
writeFileSync(html, `<body style="margin:0;background:${theme === "dark" ? "#0d1117" : "#fff"}"><img id="i" width="640" src="../assets/${name}-${theme}.svg"></body>`);
const b = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
const shots = [];
for (const s of times.split(",").map(Number)) {
  const p = await b.newPage({ viewport: { width: 640, height: 900 }, colorScheme: theme });
  await p.goto(pathToFileURL(html).href); await p.waitForTimeout(s * 1000);
  shots.push((await (await p.$("#i")).screenshot()).toString("base64")); await p.close();
}
const sheet = ROOT + `out/film-sheet.html`;
writeFileSync(sheet, `<body style="margin:8px;background:#888;display:grid;grid-template-columns:repeat(2,640px);gap:8px">${shots.map(s => `<img src="data:image/png;base64,${s}">`).join("")}</body>`);
const p = await b.newPage({ viewport: { width: 1300, height: 400 } });
await p.goto(pathToFileURL(sheet).href);
const out = ROOT + `out/shots/film-${name}-${theme}.png`;
await p.screenshot({ path: out, fullPage: true }); await b.close(); console.log(out);
