// One contact sheet of several README images, as <img>, mid-animation: node scripts/sheet.mjs <theme> <ms> <name...>
import { createRequire } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";
import { writeFileSync, mkdirSync } from "node:fs";
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(process.env.HAIRLINE_LOOK_CACHE ? process.env.HAIRLINE_LOOK_CACHE + "/" : "C:/Users/Public/hairline-look/");
const { chromium } = require("playwright-core");
const [theme, ms, ...names] = process.argv.slice(2);
mkdirSync(ROOT + "out/shots", { recursive: true });
const bg = theme === "dark" ? "#0d1117" : "#ffffff";
const html = ROOT + `out/sheet-${theme}.html`;
writeFileSync(html, `<body style="margin:12px;background:${bg};display:grid;grid-template-columns:1fr 1fr;gap:12px;width:1212px">` +
  names.map(n => `<img width="600" src="../assets/${n}-${theme}.svg">`).join("") + `</body>`);
const b = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
const p = await b.newPage({ viewport: { width: 1240, height: 1700 }, colorScheme: theme });
await p.goto(pathToFileURL(html).href); await p.waitForTimeout(+ms);
const out = ROOT + `out/shots/sheet-${theme}-${ms}.png`;
await p.screenshot({ path: out, fullPage: true }); await b.close(); console.log(out);
