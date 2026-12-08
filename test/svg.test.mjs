import { test } from "node:test";
import assert from "node:assert/strict";
import { svgDoc, checkSvg, esc } from "../src/svg.mjs";
import { THEMES } from "../src/theme.mjs";
import { fontFaces } from "../src/fonts.mjs";

const doc = (over = {}) =>
  svgDoc({ width: 400, height: 100, title: "T", desc: "D", css: fontFaces(["body"]), body: "<rect width=\"10\" height=\"10\"/>", ...over });

test("a document from svgDoc passes the contract", () => {
  assert.deepEqual(checkSvg(doc()), []);
});

test("the document is an accessible, self-contained image", () => {
  const s = doc();
  assert.match(s, /role="img"/);
  assert.match(s, /<title[^>]*>T<\/title>/);
  assert.match(s, /<desc[^>]*>D<\/desc>/);
  assert.match(s, /viewBox="0 0 400 100"/);
  assert.match(s, /@font-face\{font-family:"Geist"/);
  assert.match(s, /prefers-reduced-motion: reduce/);
});

test("checkSvg flags every contract break", () => {
  const ok = doc();
  assert.ok(checkSvg(ok.replace("<rect", "<script>x</script><rect")).includes("script"));
  assert.ok(checkSvg(ok.replace("<rect", "<foreignObject/><rect")).includes("foreignObject"));
  assert.ok(checkSvg(ok.replace("<rect", '<image href="https://x.test/a.png"/><rect')).includes("external URL"));
  assert.ok(checkSvg(ok.replace(/@media \(prefers-reduced-motion: reduce\)/, "@media print")).includes("no reduced-motion block"));
  assert.ok(checkSvg(ok.replace(/ viewBox="[^"]+"/, "")).includes("no viewBox"));
  assert.ok(checkSvg(ok + " ".repeat(400 * 1024)).includes("over 400 KB"));
});

test("the namespace URL is not an external reference", () => {
  assert.match(doc(), /xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.ok(!checkSvg(doc()).includes("external URL"));
});

test("text is escaped and themes carry every token", () => {
  assert.equal(esc(`a<b & "c"`), "a&lt;b &amp; &quot;c&quot;");
  for (const t of Object.values(THEMES))
    for (const k of ["bg", "bg2", "line", "line2", "ink", "inkDim", "inkFaint", "blue"]) assert.match(t[k], /^#[0-9a-f]{6}$/);
  assert.equal(THEMES.light.blue, "#4a54d8");
  assert.equal(THEMES.dark.blue, "#7b86ff");
});
