// The six story cards (storyboard approved 8 Dec 2026). Each is a small drawing of the real product screen in
// which one thing changes per beat. The scene is drawn at 640 x 400 with no text under 26 units. Two layouts:
// "wide" (1200 x 440, desktop: title on one side, scene on the other, alternating card by card) and "narrow"
// (640 wide, phones: title and link cue on top, scene below). Each story plays twice, then rests on its last
// frame for good: base styles are that frame, so reduced motion shows it from the start.
import { svgDoc, esc } from "../svg.mjs";
import { fontFaces, FAMILY } from "../fonts.mjs";
import { EASE, SPRING_S, track, vis, flashes, presses, scene } from "./motion.mjs";

const T = (cls, x, y, s, a) => `<text class="${cls}" x="${x}" y="${y}"${a ? ` text-anchor="${a}"` : ""}>${esc(s)}</text>`;
const G = (cls, inner) => `<g class="${cls}">${inner}</g>`;
const tick = (x, y, cls = "tk") => `<polyline class="${cls}" points="${x},${y} ${x + 6},${y + 6} ${x + 17},${y - 7}"/>`;
const cross = (x, y) => `<path class="xk" d="M${x} ${y - 7}l12 12M${x + 12} ${y - 7}l-12 12"/>`;
const pill = (x, y, w, h, label, on = false, size = "t") =>
  `<rect class="${on ? "pon" : "pill"}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/>` + T(`${size} ${on ? "pont" : "pillt"}`, x + w / 2, y + h / 2 + 9, label, "middle");
const rule = (x1, x2, y) => `<line class="rule" x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/>`;
/** Status at the right edge of a row: words ending at x, with an optional tick after them. With a tick the words
 * stay ink and only the tick carries the colour, so green never competes with the blue accent. */
const status = (x, y, words, cls, withTick) => withTick ? T("t", x - 30, y, words, "end") + tick(x - 18, y - 8, `tk ${cls}-s`) : T(`t ${cls}`, x, y, words, "end");
const textW = (s, size) => s.length * size * 0.5;
/** A link cue in ink with an underline, so it never competes with GitHub's own blue links. */
const cue = (x, y, s, size) => T("cue", x, y, s) + `<line class="cueline" x1="${x}" y1="${y + 7}" x2="${x + Math.round(textW(s, size) * 0.96)}" y2="${y + 7}"/>`;

function frame(t, v, { head, cueText, flip, title, desc, body, css }) {
  const wide = v === "wide", W = wide ? 1200 : 640, H = wide ? 440 : 596;
  const tx = wide && flip ? 700 : wide ? 56 : 32, size = wide ? 50 : 46;
  const headSvg = wide
    ? head.map((l, i) => T("ttl", tx, 176 + i * 60, l)).join("") + cue(tx + 2, 302, cueText, 25)
    : head.map((l, i) => T("ttl", tx, 72 + i * 54, l)).join("") + cue(tx + 2, 170, cueText, 26);
  const sceneAt = wide ? (flip ? "20 20" : "548 20") : "0 196";
  const style = fontFaces(["display", "body", "mono"]) +
    `.bg{fill:${t.bg}}.ttl{font:800 ${size}px ${FAMILY.display};fill:${t.ink};letter-spacing:-1px}` +
    `.cue{font:400 ${wide ? 25 : 26}px ${FAMILY.body};fill:${t.ink}}.cueline{stroke:${t.inkFaint};stroke-width:1.5}` +
    `.t{font:400 27px ${FAMILY.body};fill:${t.ink}}.sm{font:400 26px ${FAMILY.body};fill:${t.inkFaint}}` +
    `.m{font:400 26px ${FAMILY.mono};fill:${t.ink}}.h{font:800 28px ${FAMILY.display};fill:${t.ink};letter-spacing:-.3px}` +
    `.big{font:800 56px ${FAMILY.display};letter-spacing:-1px}` +
    `.ok{fill:${t.ok}}.bad{fill:${t.bad}}.warn{fill:${t.warn}}.blue{fill:${t.blue}}.dim{fill:${t.inkDim}}.faint{fill:${t.inkFaint}}` +
    `.panel{fill:${t.bg2};stroke:${t.line2};stroke-width:1.5}.card{fill:${t.bg};stroke:${t.line2};stroke-width:1.5}` +
    `.hl{fill:none;stroke:${t.blue};stroke-width:2.5}.rule{stroke:${t.line2};stroke-width:1.5}.phone{fill:${t.bg};stroke:${t.inkDim};stroke-width:2.2}` +
    `.pill{fill:${t.bg};stroke:${t.blue};stroke-width:2}.pon{fill:${t.blue}}.pillt{fill:${t.blue}}.pont{fill:${t.bg}}.inkpill{fill:${t.ink}}` +
    `.tint-ok{fill:${t.ok};fill-opacity:.16}.tint-warn{fill:${t.warn};fill-opacity:.16}` +
    `.tk,.xk{fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.tk{stroke:${t.ok}}.xk{stroke:${t.bad}}.pont-s{stroke:${t.bg}}.ok-s{stroke:${t.ok}}` +
    `.bars rect{fill:${t.line2}}.bars.on rect{fill:${t.ok}}.knob{fill:${t.ink};stroke:${t.bg};stroke-width:4}` +
    `.scene *,.scene{transform-box:fill-box;transform-origin:center}` +
    // every timeline plays twice; after that each element falls back to its base style, which is the payoff frame
    css.replaceAll(" infinite both", " 2 backwards");
  return svgDoc({ width: W, height: H + 20, title, desc, css: style, // 20px of air before the story text
    body: `<rect class="bg" width="${W}" height="${H}" rx="24"/>${headSvg}<g transform="translate(${sceneAt})"><g class="scene">${body}</g></g>` });
}

// ---------------------------------------------------------------- SEO Supervisor
function seo(t, v) {
  const L = 17, CX = 140, CY = 236, R = 92;
  const at = s => { const a = Math.PI - (s / 100) * Math.PI; return [(CX + R * Math.cos(a)).toFixed(1), (CY - R * Math.sin(a)).toFixed(1)]; };
  const arc = (s0, s1, c) => `<path d="M${at(s0)} A${R} ${R} 0 0 1 ${at(s1)}" style="fill:none;stroke:${t[c]};stroke-width:16"/>`;
  const bands = [[0, 39, "bad"], [40, 59, "warn"], [60, 74, "gold"], [75, 89, "lime"], [90, 100, "ok"]].map(([a, b, c]) => arc(a + 0.9, b + 0.1, c)).join("");
  const chip = (cls, label, tint, ink) => G(cls, `<rect class="${tint}" x="${CX - 50}" y="252" width="100" height="36" rx="18"/>` + T(`sm ${ink}`, CX, 279, label, "middle"));
  const rot = s => `transform:rotate(${(s * 1.8).toFixed(1)}deg)`;
  const body =
    `<rect class="panel" x="24" y="20" width="592" height="60" rx="14"/>` + T("m typed", 46, 59, "> /seo-audit") +
    T("sm s1", 594, 58, "Crawling…", "end") + T("sm s2", 594, 58, "Sample site, 1,240 pages", "end") +
    // the score rides the arc as a knob, as in the real report, so nothing crosses the number
    bands + `<g class="needle"><line x1="${CX - R}" y1="${CY}" x2="${CX}" y2="${CY}" style="stroke:none"/><circle class="knob" cx="${CX - R}" cy="${CY}" r="11"/></g>` +
    T("big warn n49", CX, 226, "49", "middle") + T("big warn n59", CX, 226, "59", "middle") + T("big ok n86", CX, 226, "86", "middle") +
    chip("cpoor", "Poor", "tint-warn", "warn") + chip("cgood", "Good", "tint-ok", "ok") +
    G("h1", T("h", 268, 182, "2 problems are") + T("h", 268, 216, "holding the site back")) +
    G("h2", T("h", 268, 182, "1 fixed. The other") + T("h", 268, 216, "waits for a yes")) +
    G("h3", T("h", 268, 182, "Both fixed.") + T("h", 268, 216, "Goal reached.")) +
    G("r1", rule(32, 608, 306) + T("t", 32, 340, "Home page hidden from Google")) + G("r2", rule(32, 608, 354) + T("t", 32, 388, "80 near-identical town pages")) +
    G("a1", T("t bad", 608, 340, "blocker", "end")) + G("b1", status(608, 340, "fixed", "ok", true)) +
    G("a2", T("t bad", 608, 388, "blocker", "end")) + G("b2", T("t blue", 608, 388, "asks first", "end")) + G("c2", status(608, 388, "fixed", "ok", true));
  const s = SPRING_S;
  const css = scene(L) +
    track("typed", L, [[0, "clip-path:inset(0 100% 0 0)"], [0.5, "clip-path:inset(0 100% 0 0)", "steps(12,end)"], [1.4, "clip-path:inset(0 0 0 0)"]], "clip-path:inset(0 0 0 0)") +
    vis("s1", L, 1.5, 2.6, { from: "opacity:0", to: "opacity:1" }) + vis("s2", L, 2.8, null, { from: "opacity:0", to: "opacity:1" }) +
    `.needle{transform-origin:100% 50%}` +
    track("needle", L, [[0, rot(0)], [2.2, rot(0), EASE.spring], [2.2 + s, rot(49)], [4.8, rot(49), EASE.spring], [4.8 + s, rot(59)], [7.4, rot(59), EASE.spring], [7.4 + s, rot(86)]], rot(86)) +
    vis("n49", L, 2.4, 4.9) + vis("n59", L, 5.0, 7.5) + vis("n86", L, 7.6) +
    vis("cpoor", L, 2.6, 7.5, { from: "opacity:0;transform:scale(.94)" }) + vis("cgood", L, 7.7, null, { from: "opacity:0;transform:scale(.94)" }) +
    vis("h1", L, 2.9, 4.8) + vis("h2", L, 5.1, 7.4) + vis("h3", L, 7.7) +
    vis("r1", L, 3.2) + vis("r2", L, 3.28) +
    vis("a1", L, 3.4, 4.7, { from: "opacity:0", to: "opacity:1" }) + vis("b1", L, 4.85, null, { from: "opacity:0;transform:translateX(8px)" }) +
    vis("a2", L, 3.48, 5.3, { from: "opacity:0", to: "opacity:1" }) + vis("b2", L, 5.45, 7.2, { from: "opacity:0;transform:translateX(8px)" }) +
    vis("c2", L, 7.4, null, { from: "opacity:0;transform:translateX(8px)" });
  return frame(t, v, { head: ["SEO", "Supervisor"], cueText: "Open source on GitHub", flip: false, body, css, title: "SEO Supervisor fixing a site's Google problems",
    desc: "In a coding agent, /seo-audit checks 1,240 pages of the sample site. The score lands on 49, Poor: 2 problems hold the site back. The agent fixes the home page hidden from Google and the score rises to 59; the 80 near-identical town pages wait for the owner's yes, then are fixed too, and the score lands on 86, Good." });
}

// ---------------------------------------------------------------- Delivery ledger
function delivery(t, v) {
  const L = 15;
  const body =
    `<rect class="phone" x="36" y="24" width="220" height="352" rx="30"/>` + rule(116, 176, 46) +
    T("sm", 60, 94, "Your day") + T("m d0", 60, 132, "£46.50") + T("m d1", 60, 132, "£55.80") + rule(56, 236, 156) +
    T("sm", 60, 200, "Order 1042") + T("t", 60, 236, "18 Rye Lane") +
    G("btn", G("pa", pill(48, 292, 196, 52, "Mark delivered", true, "t")) + G("pb", `<rect class="inkpill" x="48" y="292" width="196" height="52" rx="26"/>` + T("t pont", 124, 327, "Delivered", "middle") + tick(190, 318, "tk pont-s"))) +
    `<rect class="panel" x="268" y="24" width="348" height="352" rx="18"/>` + T("sm", 292, 70, "Example order") +
    G("l1", T("t", 292, 124, "Customer paid") + T("m", 592, 124, "£12.40", "end") + rule(292, 592, 148)) +
    G("l2", T("t", 292, 186, "Rider earns") + T("m", 592, 186, "£9.30", "end") + rule(292, 592, 210)) +
    G("l3", T("t", 292, 248, "Platform keeps") + T("m", 592, 248, "£3.10", "end") + rule(292, 592, 272)) +
    G("tot", tick(292, 312) + T("t", 322, 320, "Adds up to the penny")) + G("sub", T("sm", 292, 356, "£12.40 in, £12.40 out"));
  const css = scene(L) + presses("btn", L, [1.6]) + vis("pa", L, 0, 1.95, { from: "opacity:1", to: "opacity:1" }) + vis("pb", L, 2.0, null, { from: "opacity:0;transform:scale(.96)" }) +
    vis("l1", L, 2.6) + vis("l2", L, 3.2) + vis("l3", L, 3.8) + vis("tot", L, 4.7) + vis("sub", L, 5.0) +
    vis("d0", L, 0, 5.7, { from: "opacity:1", to: "opacity:1", out: "opacity:0;transform:translateY(-10px)" }) + vis("d1", L, 5.8, null, { from: "opacity:0;transform:translateY(10px)" });
  return frame(t, v, { head: ["Money that", "can’t drift"], cueText: "Case study on zamankhan.dev", flip: true, body, css, title: "Delivery payments that add up to the penny",
    desc: "A rider taps Mark delivered on order 1042. The example order's £12.40 splits into £9.30 for the rider and £3.10 for the platform, a tick says it adds up to the penny, and the rider's day total rises from £46.50 to £55.80." });
}

// ---------------------------------------------------------------- CRM with no signal
function crm(t, v) {
  const L = 16;
  const bars = cls => `<g class="bars ${cls}">${[0, 1, 2, 3].map(i => `<rect x="${48 + i * 9}" y="${74 - 6 - i * 5}" width="5" height="${6 + i * 5}" rx="1.5"/>`).join("")}</g>`;
  const rows = ["Gutters, 418 Linden Ave", "Roof leak, 27 Briar Ct", "Quote, 90 Westover Dr"];
  const body =
    `<rect class="phone" x="22" y="22" width="356" height="356" rx="30"/>` +
    G("na", bars("") + cross(92, 74) + T("sm", 118, 78, "No signal")) + G("nb", bars("on") + T("t", 92, 78, "Back online")) + rule(42, 358, 100) +
    rows.map((r, i) => G(`j${i}`, T("t", 44, 150 + i * 60, r) + rule(42, 358, 172 + i * 60)) + G(`k${i}`, tick(340, 142 + i * 60))).join("") +
    [1, 2, 3].map(n => T(`sm c${n}`, 44, 346, `${n} saved on this phone`)).join("") + G("c4", tick(44, 338) + T("t", 72, 346, "All synced")) +
    `<rect class="panel" x="404" y="120" width="212" height="160" rx="18"/><rect class="hl ohl" x="404" y="120" width="212" height="160" rx="18"/>` +
    T("sm", 428, 166, "Office") + T("t o0", 428, 218, "0 new jobs") + G("o3", T("h", 428, 220, "3 new jobs") + T("sm", 428, 254, "nothing lost"));
  const css = scene(L) +
    rows.map((_, i) => vis(`j${i}`, L, 1.0 + i * 1.3, null, { from: "opacity:0;transform:translateY(-10px)" })).join("") +
    vis("c1", L, 1.1, 2.3, { from: "opacity:0", to: "opacity:1" }) + vis("c2", L, 2.4, 3.6, { from: "opacity:0", to: "opacity:1" }) + vis("c3", L, 3.7, 6.8, { from: "opacity:0", to: "opacity:1" }) + vis("c4", L, 7.0) +
    vis("na", L, 0, 5.2, { from: "opacity:1", to: "opacity:1" }) + vis("nb", L, 5.35, null, { from: "opacity:0" }) +
    [0, 1, 2].map(i => vis(`k${i}`, L, 6.0 + i * 0.4, null, { from: "opacity:0;transform:scale(.8)" })).join("") +
    vis("o0", L, 0, 7.0, { from: "opacity:1", to: "opacity:1" }) + vis("o3", L, 7.15, null, { from: "opacity:0;transform:scale(.94)" }) + vis("ohl", L, 7.15, null, { from: "opacity:0" });
  return frame(t, v, { head: ["A CRM that works", "with no signal"], cueText: "Case study on zamankhan.dev", flip: false, body, css, title: "A CRM that keeps working with no signal",
    desc: "On a phone with no signal, a contractor adds three jobs: gutters, a roof leak, a quote. Each is saved on the phone. The signal comes back, each job ticks across, and the office panel goes from 0 to 3 new jobs. Nothing lost." });
}

// ---------------------------------------------------------------- AI pipeline
function ai(t, v) {
  const L = 19;
  const runs = [[0, "bad", 0.3, 1.25], [1, "bad", 1.3, 2.25], [2, "bad", 2.3, 3.25], [3, "bad", 3.3, 4.6], [0, "faint", 4.8, 7.3], [1, "faint", 7.4, null]];
  // the three steps sit in one plain row, each label followed by its tick at a fixed gap.
  // ponytail: widths measured in the browser at 26px in the body font; re-measure if the font or labels change
  let sx = 32;
  const steps = [["Research", 112], ["Write", 63], ["Second AI check", 199]].map(([l, w], i) => { const x = sx; sx += w + 64; return G(`st${i}`, T("sm dim", x, 244, l) + tick(x + w + 10, 236)); }).join("");
  const body =
    G("lb", T("t bad", 32, 54, "Before")) + G("ln", T("t", 32, 54, "Now")) +
    runs.map(([n, c], i) => T(`sm u${i}${c === "bad" ? " bad" : ""}`, 608, 54, `AI runs today: ${n}`, "end")).join("") +
    `<rect class="card" x="24" y="76" width="592" height="114" rx="16"/>` + T("t", 48, 118, "Case study: Hiring a backend team") +
    G("save", pill(48, 134, 104, 42, "Save")) + T("sm bad rw", 168, 164, "AI rewrote it") + T("sm sv", 168, 164, "saved") +
    G("gen", G("gp", pill(332, 134, 264, 42, "Write draft with AI", true))) +
    rule(24, 616, 206) + steps +
    G("dr", `<rect class="card" x="24" y="270" width="592" height="112" rx="16"/><rect class="hl" x="24" y="270" width="592" height="112" rx="16"/>` +
      T("h", 48, 306, "Draft ready") + T("sm", 48, 338, "Waits for an editor") + T("sm", 48, 370, "About 8 cents a draft, in testing") +
      pill(400, 294, 124, 42, "Approve", true) + pill(536, 294, 72, 42, "Edit"));
  const css = scene(L) +
    vis("lb", L, 0.3, 4.6, { from: "opacity:0" }) + vis("ln", L, 4.85, null, { from: "opacity:0" }) +
    runs.map(([, , on, off], i) => vis(`u${i}`, L, on, off, { from: "opacity:0", to: "opacity:1", d: 0.2 })).join("") +
    presses("save", L, [1.0, 2.0, 3.0, 5.4, 6.2]) + flashes("rw", L, [[1.1, 1.8], [2.1, 2.8], [3.1, 4.4]]) + flashes("sv", L, [[5.5, 6.0], [6.3, 6.9]]) +
    vis("gen", L, 4.95, null, { from: "opacity:0;transform:translateX(12px)" }) + presses("gp", L, [7.0]) +
    [0, 1, 2].map(i => vis(`st${i}`, L, 7.35 + i * 0.6)).join("") + vis("dr", L, 9.3, null, { from: "opacity:0;transform:translateY(14px)", d: 0.5 });
  return frame(t, v, { head: ["AI that spends", "money on purpose"], cueText: "Case study on zamankhan.dev", flip: true, body, css, title: "AI that only runs when an editor asks",
    desc: "Before: every Save made the AI rewrite the case study, and the count of AI runs climbs to 3. Now: Save just saves and the count stays at 0. One press of Write draft with AI runs once, through research, writing and a second AI check, and the draft waits for an editor to approve. About 8 cents a draft, in testing." });
}

// ---------------------------------------------------------------- Schools
function schools(t, v) {
  const L = 14.5;
  const counts = [[0, 0.3, 1.75], [18, 1.8, 2.55], [39, 2.6, 3.35], [61, 3.4, null]];
  const list = [["School 14, Kasur", 1.8], ["School 27, Okara", 2.6], ["School 31, Sahiwal", null], ["School 52, Multan", 3.4]];
  const body =
    G("va", T("h", 32, 60, "March reports") + counts.map(([n], i) => T(`t q${i}`, 608, 60, `${n} of 73 reported`, "end")).join("") +
      list.map(([name, done], i) => T("t", 32, 122 + i * 60, name) + rule(32, 608, 146 + i * 60) +
        G(`w${i}`, T("t faint", 608, 122 + i * 60, "waiting", "end")) + (done ? G(`y${i}`, status(608, 122 + i * 60, "8 of 8 reports in", "ok", true)) : "")).join("")) +
    G("vb", T("h", 32, 60, "Not reported yet") + T("t", 608, 60, "12", "end") +
      ["School 31, Sahiwal", "School 40, Jhang", "School 66, Gujranwala"].map((n, i) => T("t", 32, 122 + i * 60, n) + rule(32, 608, 146 + i * 60) +
        (i ? pill(488, 90 + i * 60, 120, 42, "Remind") : G("rm", G("ra", pill(488, 90, 120, 42, "Remind"))) + G("rb", status(608, 122, "Reminded", "ok", true)))).join("") +
      T("sm", 32, 340, "61 of 73 schools reported this month"));
  const css = scene(L) +
    vis("va", L, 0.3, 5.6, { out: "opacity:0;transform:translateY(-8px)" }) + vis("vb", L, 5.85, null, { d: 0.45 }) +
    counts.map(([, on, off], i) => vis(`q${i}`, L, on, off, { from: "opacity:0;transform:translateY(6px)", d: 0.2 })).join("") +
    list.map(([, done], i) => done ? vis(`w${i}`, L, 0, done, { from: "opacity:1", to: "opacity:1", d: 0.01 }) + vis(`y${i}`, L, done + 0.1, null, { from: "opacity:0;transform:translateX(8px)" }) : "").join("") +
    presses("rm", L, [7.0]) + vis("ra", L, 0, 7.3, { from: "opacity:1", to: "opacity:1" }) + vis("rb", L, 7.4, null, { from: "opacity:0;transform:translateX(8px)" });
  return frame(t, v, { head: ["73 schools,", "one monthly list"], cueText: "Case study on zamankhan.dev", flip: false, body, css, title: "Head office sees which schools have reported",
    desc: "March reports: the count climbs from 0 to 61 of 73 as schools in Kasur, Okara and Multan send all 8 reports. Then the list narrows to the 12 schools not reported yet, and head office reminds the school in Sahiwal." });
}

// ---------------------------------------------------------------- Towing pages
function towing(t, v) {
  const L = 18;
  const towns = [["Cedar Bluff", null], ["Pine Hollow", null], ["Marlow Heights", "week 2"], ["Ashford", "week 3"]];
  const body =
    T("h e1", 32, 56, "Release week 1 of 25") + T("h e9", 32, 56, "Release week 9 of 25") +
    T("t p4", 608, 56, "4 pages live", "end") + T("t p38", 608, 56, "38 pages live", "end") +
    towns.map(([n, wk], i) => T("t", 32, 104 + i * 48, `Towing in ${n}`) + rule(32, 608, 122 + i * 48) +
      (wk ? G(`wk${i}`, T("t faint", 608, 104 + i * 48, wk, "end")) + G(`lv${i}`, status(608, 104 + i * 48, "live", "ok", true)) : status(608, 104 + i * 48, "live", "ok", true))).join("") +
    G("gg", tick(32, 282) + T("sm", 62, 290, "Google keeps indexing them")) +
    // the payoff sits under the list as its own row, so the release list stays readable at rest
    G("call", `<rect class="card" x="24" y="306" width="592" height="86" rx="16"/><rect class="hl" x="24" y="306" width="592" height="86" rx="16"/>` +
      T("sm", 48, 338, "Incoming call") + T("t", 48, 376, "Found you on Google: towing in Ashford"));
  const css = scene(L) +
    vis("e1", L, 0, 4.0, { from: "opacity:1", to: "opacity:1", out: "opacity:0;transform:translateY(-8px)" }) + vis("e9", L, 4.15, null) +
    vis("p4", L, 0, 4.0, { from: "opacity:1", to: "opacity:1" }) + vis("p38", L, 4.15, null, { from: "opacity:0" }) +
    vis("wk2", L, 0, 4.3, { from: "opacity:1", to: "opacity:1" }) + vis("lv2", L, 4.45, null, { from: "opacity:0;transform:translateX(8px)" }) +
    vis("wk3", L, 0, 4.7, { from: "opacity:1", to: "opacity:1" }) + vis("lv3", L, 4.85, null, { from: "opacity:0;transform:translateX(8px)" }) +
    vis("gg", L, 5.4) + vis("call", L, 6.8, null, { from: "opacity:0;transform:translateY(16px)", d: 0.5 });
  return frame(t, v, { head: ["Pages released", "at Google’s pace"], cueText: "Case study on zamankhan.dev", flip: true, body, css, title: "Town pages released at Google's pace",
    desc: "Release week 1 of 25: Cedar Bluff and Pine Hollow are live, Marlow Heights and Ashford wait for weeks 2 and 3. By week 9, 38 pages are live and Google keeps indexing them. Then a call comes in: found you on Google, towing in Ashford." });
}

export const CARDS = { seo, delivery, crm, ai, schools, towing };
