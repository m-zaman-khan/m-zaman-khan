#!/usr/bin/env node
// Builds the README's images, light and dark. Everything renders in memory first and is written only when
// every image of the run passed the contract, so a failed fetch or a broken image leaves yesterday's files.
//   node src/build.mjs [--live] [--only activity,header]
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { THEMES } from "./theme.mjs";
import { checkSvg } from "./svg.mjs";
import { combine } from "./activity.mjs";
import { fetchCalendar } from "./fetch-calendars.mjs";
import { RENDERERS } from "./renderers.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const FIXTURE = join(ROOT, "test", "fixtures", "calendars-2026-12-08.json");

export async function build({ only, live = false, fixture = FIXTURE, outDir = join(ROOT, "assets"), fetchImpl = fetch, token, logins, renderers = RENDERERS } = {}) {
  const names = only?.length ? only : Object.keys(renderers);
  let days;
  if (live) {
    const [personal, work] = await Promise.all([[logins.personal, "the personal account"], [logins.work, "the work account"]].map(([l, label]) => fetchCalendar(l, { token, fetchImpl, label })));
    days = combine(personal, work);
  } else {
    const fx = JSON.parse(readFileSync(fixture, "utf8"));
    days = combine(fx.personal, fx.work);
  }
  const files = [];
  for (const name of names) {
    if (!renderers[name]) throw new Error(`No image called ${name}`);
    for (const theme of ["light", "dark"]) {
      const file = `${name}-${theme}.svg`, svg = renderers[name](THEMES[theme], { days, theme });
      const problems = checkSvg(svg);
      if (problems.length) throw new Error(`${file}: ${problems.join(", ")}`);
      files.push([file, svg]);
    }
  }
  mkdirSync(outDir, { recursive: true });
  for (const [file, svg] of files) writeFileSync(join(outDir, file), svg);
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
