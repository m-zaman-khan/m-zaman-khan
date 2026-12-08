// Reads the hairline figure's own drawing out of its page: every layer's lines at rest, and how far each
// layer lifts when the stack is spread. The README header animates those numbers with CSS (no JS on GitHub).
//   node scripts/export-figure.mjs   (needs playwright-core, as hairline's look.mjs installs it)
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(process.env.HAIRLINE_LOOK_CACHE ? process.env.HAIRLINE_LOOK_CACHE + "/" : "C:/Users/Public/hairline-look/");
const { chromium } = require("playwright-core");
const page_url = q => pathToFileURL(ROOT + "hairline/hairline-phone-stack.html").href + q;

const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
const page = await browser.newPage({ viewport: { width: 900, height: 1000 } });
const read = async q => {
  await page.goto(page_url(q));
  await page.waitForTimeout(2000);
  return page.$$eval("g[data-layer]", gs => gs.map(g => ({
    name: g.dataset.layer,
    top: g.getBBox().y,
    nodes: [...g.querySelectorAll("path, circle")].map(n => n.tagName === "circle"
      ? { tag: "circle", cls: n.getAttribute("class"), cx: +n.getAttribute("cx"), cy: +n.getAttribute("cy"), r: +n.getAttribute("r") }
      : { tag: "path", cls: n.getAttribute("class") || "", d: n.getAttribute("d") }),
  })));
};
const rest = await read("");
const spread = await read("?at=335,90");
await browser.close();

const parts = {
  viewBox: "0 0 400 320",
  layers: rest.map((l, i) => ({ name: l.name, nodes: l.nodes, apartY: Math.round((l.top - spread[i].top) * 100) / 100 })),
};
writeFileSync(ROOT + "src/figure-parts.json", JSON.stringify(parts));
console.log(parts.layers.map(l => `${l.name}: ${l.nodes.length} nodes, lifts ${l.apartY}`).join("\n"));
