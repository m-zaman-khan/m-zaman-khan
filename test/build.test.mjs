import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "../src/build.mjs";
import { fetchCalendar } from "../src/fetch-calendars.mjs";
import { checkSvg, svgDoc } from "../src/svg.mjs";

const stub = { activity: (t, ctx) => svgDoc({ width: 10, height: 10, title: "a", desc: `${ctx.days.length} days`, body: `<rect fill="${t.bg}" width="1" height="1"/>` }) };
const reply = (status, body) => async () => ({ ok: status < 400, status, json: async () => body });
const live = { live: true, token: "t", logins: { personal: "personal-login", work: "work-login" }, renderers: stub };

test("keeps old files when a fetch fails", async () => {
  const outDir = mkdtempSync(join(tmpdir(), "readme-"));
  writeFileSync(join(outDir, "activity-light.svg"), "yesterday");
  await assert.rejects(build({ ...live, outDir, fetchImpl: reply(502, {}) }), /502/);
  assert.equal(readFileSync(join(outDir, "activity-light.svg"), "utf8"), "yesterday");
});

test("null user is a failure, named by account, never by login", async () => {
  await assert.rejects(fetchCalendar("work-login", { token: "t", label: "the work account", fetchImpl: reply(200, { data: { user: null } }) }),
    e => /the work account/.test(e.message) && !/work-login/.test(e.message));
});

test("every real image builds, and dark files carry only dark colours", async () => {
  const { THEMES } = await import("../src/theme.mjs");
  const outDir = mkdtempSync(join(tmpdir(), "readme-"));
  const files = await build({ live: false, outDir, readme: join(outDir, "no-readme.md") });
  assert.equal(files.length, 36);
  const lightOnly = Object.values(THEMES.light).filter(c => !Object.values(THEMES.dark).includes(c));
  for (const f of files.filter(f => f.endsWith("-dark.svg"))) {
    const svg = readFileSync(join(outDir, f), "utf8").toLowerCase();
    for (const c of lightOnly) assert.ok(!svg.includes(c), `${f} uses the light colour ${c}`);
  }
});

test("GraphQL errors are a failure", async () => {
  await assert.rejects(fetchCalendar("x", { token: "t", fetchImpl: reply(200, { errors: [{ message: "rate limited" }] }) }), /rate limited/);
});

test("a calendar comes back as a date map", async () => {
  const body = { data: { user: { contributionsCollection: { contributionCalendar: { weeks: [{ contributionDays: [{ date: "2026-12-07", contributionCount: 4 }, { date: "2026-12-08", contributionCount: 0 }] }] } } } } };
  assert.deepEqual(await fetchCalendar("x", { token: "t", fetchImpl: reply(200, body) }), { "2026-12-07": 4, "2026-12-08": 0 });
});

test("fixture build writes every registered pair, offline", async () => {
  const outDir = mkdtempSync(join(tmpdir(), "readme-"));
  await build({ live: false, outDir, renderers: stub, fetchImpl: () => { throw new Error("no network in tests"); } });
  for (const theme of ["light", "dark"]) {
    const f = join(outDir, `activity-${theme}.svg`);
    assert.ok(existsSync(f));
    assert.deepEqual(checkSvg(readFileSync(f, "utf8")), []);
  }
});

test("a broken image stops the whole run before anything is written", async () => {
  const outDir = mkdtempSync(join(tmpdir(), "readme-"));
  const bad = { ...stub, header: () => "<svg><script/></svg>" };
  await assert.rejects(build({ live: false, outDir, renderers: bad }), /header-light.svg: .*script/);
  assert.ok(!existsSync(join(outDir, "activity-light.svg")));
});

test("a work calendar with no private counts is refused, so the year is never drawn thin", async () => {
  const cal = { contributionCalendar: { weeks: [] }, hasAnyRestrictedContributions: false };
  await assert.rejects(fetchCalendar("work-login", { token: "t", label: "the work account", requirePrivate: true,
    fetchImpl: reply(200, { data: { user: { contributionsCollection: cal } } }) }), /the work account.*private/);
  const ok = await fetchCalendar("work-login", { token: "t", label: "the work account", requirePrivate: true,
    fetchImpl: reply(200, { data: { user: { contributionsCollection: { ...cal, hasAnyRestrictedContributions: true } } } }) });
  assert.deepEqual(ok, {});
});

test("building the year rewrites the sentence between the README markers, and nothing else", async () => {
  const outDir = mkdtempSync(join(tmpdir(), "readme-")), readme = join(outDir, "README.md");
  writeFileSync(readme, "top\n<!--YEAR:START-->\nold\n<!--YEAR:END-->\nbottom\n");
  await build({ live: false, outDir, readme, only: ["activity"] });
  const text = readFileSync(readme, "utf8");
  assert.match(text, /^top\n<!--YEAR:START-->\n.+November was the busiest month\. Updated 8 December 2026\.\n<!--YEAR:END-->\nbottom\n$/s);
});
