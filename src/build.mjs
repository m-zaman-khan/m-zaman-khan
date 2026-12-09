#!/usr/bin/env node
// Builds the README's images, light and dark. Everything renders in memory first and is written only when
// every image of the run passed the contract, so a failed fetch or a broken image leaves yesterday's files.
//   node src/build.mjs [--live] [--only activity,header]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { THEMES } from "./theme.mjs";
import { checkSvg } from "./svg.mjs";
import { combine, yearSentence } from "./activity.mjs";
import { fetchCalendar } from "./fetch-calendars.mjs";
import { RENDERERS } from "./renderers.mjs";
import { embedFonts } from "./fonts.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const FIXTURE = join(ROOT, "test", "fixtures", "calendars-2026-12-08.json");

export async function build({ only, live = false, fixture = FIXTURE, outDir = join(ROOT, "assets"), readme = join(ROOT, "README.md"), fetchImpl = fetch, token, logins, renderers = RENDERERS } = {}) {
  const names = only?.length ? only : Object.keys(renderers);
  let days;
  if (live) {
    const [personal, work] = await Promise.all([[logins.personal, "the personal account", false], [logins.work, "the work account", true]].map(([l, label, requirePrivate]) => fetchCalendar(l, { token, fetchImpl, label, requirePrivate })));
    days = combine(personal, work);
  } else {
    const fx = JSON.parse(readFileSync(fixture, "utf8"));
    days = combine(fx.personal, fx.work);
  }
  const drawn = [];
  for (const name of names) {
    if (!renderers[name]) throw new Error(`No image called ${name}`);
    for (const theme of ["light", "dark"]) drawn.push([`${name}-${theme}.svg`, renderers[name](THEMES[theme], { days, theme })]);
  }
  const files = embedFonts(drawn);
  for (const [file, svg] of files) {
    const problems = checkSvg(svg);
    if (problems.length) throw new Error(`${file}: ${problems.join(", ")}`);
  }
  mkdirSync(outDir, { recursive: true });
  for (const [file, svg] of files) writeFileSync(join(outDir, file), svg);
  // the year's sentence is real README text (it reads at any width, in any theme), rewritten with the picture
  if (names.includes("activity") && existsSync(readme)) {
    const text = readFileSync(readme, "utf8"), m = text.match(/(<!--YEAR:START-->\n)[\s\S]*?(\n<!--YEAR:END-->)/);
    const when = new Date(live ? Date.now() : Date.parse(JSON.parse(readFileSync(fixture, "utf8")).fetched)).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    if (m) writeFileSync(readme, text.replace(m[0], `${m[1]}${yearSentence(days)} Updated ${when}.${m[2]}`));
  }
  return files.map(([f]) => f);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2), live = args.includes("--live");
  const i = args.indexOf("--only"), only = i >= 0 ? args[i + 1].split(",") : undefined;
  const logins = { personal: process.env.PERSONAL_LOGIN || "m-zaman-khan", work: process.env.WORK_LOGIN };
  if (live && (!logins.work || !process.env.GITHUB_TOKEN)) throw new Error("--live needs WORK_LOGIN and GITHUB_TOKEN");
  const written = await build({ only, live, logins, token: process.env.GITHUB_TOKEN });
  console.log(`wrote ${written.length} files: ${written.join(", ")}`);
}
