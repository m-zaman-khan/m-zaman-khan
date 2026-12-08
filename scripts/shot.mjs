// Screenshots README images as GitHub shows them: an <img> at desktop (880) and phone (358) width, light and dark.
//   node scripts/shot.mjs <name> [--at ms] [--still]
import { createRequire } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";
import { mkdirSync, writeFileSync } from "node:fs";
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(process.env.HAIRLINE_LOOK_CACHE ? process.env.HAIRLINE_LOOK_CACHE + "/" : "C:/Users/Public/hairline-look/");
const { chromium } = require("playwright-core");
const [name] = process.argv.slice(2), at = +(process.argv[process.argv.indexOf("--at") + 1] || 0), still = process.argv.includes("--still");
mkdirSync(ROOT + "out/shots", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
for (const theme of ["light", "dark"]) for (const w of [880, 358]) {
  const page = await browser.newPage({ viewport: { width: w + 32, height: 900 }, colorScheme: theme, reducedMotion: still ? "reduce" : "no-preference" });
  const bg = theme === "dark" ? "#0d1117" : "#ffffff";
  const svgUrl = `../assets/${name}-${theme}.svg`;
  const htmlFile = ROOT + `out/shot-${theme}-${w}${still ? "-still" : ""}.html`;
  writeFileSync(htmlFile, `<body style="margin:16px;background:${bg}">${still ? `<object id="i" type="image/svg+xml" width="${w}" data="${svgUrl}"></object>` : `<img id="i" width="${w}" src="${svgUrl}">`}</body>`);
  await page.goto(pathToFileURL(htmlFile).href);
  await page.waitForTimeout(400 + at);
  const out = ROOT + `out/shots/${name}-${theme}-${w}${still ? "-still" : at ? `-${at}` : ""}.png`;
  await (await page.$("#i")).screenshot({ path: out });
  await page.close();
  console.log(out);
}
await browser.close();
