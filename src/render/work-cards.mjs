// The SEO Supervisor card and five work cards: a title and one line on the left, and on the right a small
// diagram that plays the problem and the fix on a calm loop. The story itself is real text in README.md.
import { svgDoc, esc } from "../svg.mjs";
import { fontFaces, FAMILY } from "../fonts.mjs";

const W = 1200, H = 320, BAND = 36;
const T = (cls, x, y, s, anchor = "start") => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${esc(s)}</text>`;
const pct = n => `${n.toFixed(1)}%`;

/** Keyframes that fade a part in at `at`% of the loop and out near its end. */
const appear = (name, at, from = "translateX(24px)") =>
  `@keyframes ${name}{0%,${pct(at)}{opacity:0;transform:${from}}${pct(at + 6)},88%{opacity:1;transform:none}96%,100%{opacity:0;transform:none}}`;

function frame(t, { title, sub, diagram, css, desc }) {
  const style = fontFaces(["display", "body", "mono"]) +
    `.bg{fill:${t.bg}}.title{font:800 56px/1 ${FAMILY.display};fill:${t.ink};letter-spacing:-1.4px}` +
    `.sub{font:400 27px ${FAMILY.body};fill:${t.inkDim}}` +
    `.d path,.d rect,.d line,.d circle,.d polyline{fill:none;stroke:${t.inkDim};stroke-width:2;stroke-linecap:round;stroke-linejoin:round}` +
    `.d .soft{stroke:${t.line2}}.d .acc{stroke:${t.blue}}.d .dot{fill:${t.blue};stroke:none}.d .paper{fill:${t.bg}}.d .lab.ink{fill:${t.ink}}.d .lab.okt{fill:${t.blue}}` +
    `.d .lab{font:400 22px ${FAMILY.body};fill:${t.inkFaint}}.d .mono{font:400 24px ${FAMILY.mono};fill:${t.inkDim}}.d .mono.acc-t{fill:${t.blue}}` +
    `.d *{transform-box:fill-box;transform-origin:center}` + css;
  const top = sub.length ? 112 : 180 - (title.length - 1) * 31; // centre a title alone; with a subtitle, start high
  const body = `<g transform="translate(0 ${BAND})"><rect class="bg" width="${W}" height="${H}" rx="24"/>` +
    title.map((l, i) => T("title", 64, top + i * 62, l)).join("") +
    sub.map((l, i) => T("sub", 66, top + (title.length - 1) * 62 + 60 + i * 36, l)).join("") +
    `<g class="d">${diagram}</g></g>`;
  return svgDoc({ width: W, height: H + BAND, title: [...title, ...sub].join(" "), desc, css: style, body });
}

const CARDS = {
  seo: {
    title: ["SEO Supervisor"],
    sub: ["Open source, on npm. An SEO checker", "inside Claude Code and 20 other agents."],
    desc: "A report checked against 179 rules: a staging copy open to Google and unpublished pages still live are found and fixed; a noindex on a live page waits for the owner's yes.",
    diagram: () =>
      `<rect class="soft" x="672" y="40" width="470" height="240" rx="16"/>` + T("lab", 700, 88, "Checked against 179 rules") +
      `<line class="soft" x1="700" y1="110" x2="1114" y2="110"/>` +
      [["Staging copy open to Google","fixed"],["Unpublished pages still live","fixed"],["noindex on a live page","asks you first"]].map(([l, end], i) => {
        const y = 156 + i * 44, ok = end === "fixed";
        return `<g class="q q${i}">${T("lab", 700, y, l)}` +
          `<g class="sf f${i}">${T("lab", 1112, y, "found", "end")}</g>` +
          `<g class="sx x${i}">${ok ? `<polyline class="acc" points="1040,${y - 8} 1046,${y - 2} 1056,${y - 14}"/>` : ""}${T(ok ? "lab okt" : "lab ink", 1112, y, end, "end")}</g></g>`;
      }).join(""),
    // base styles are the last frame: every finding shown with its outcome
    css: `.sf{opacity:0}` + [0, 1, 2].map(i => {
      const a = 6 + i * 8, f = 42 + i * 12;
      return `.q${i}{animation:q${i} 10s cubic-bezier(.32,.72,0,1) infinite both}` + appear(`q${i}`, a) +
        `.f${i}{animation:f${i} 10s linear infinite both}@keyframes f${i}{0%,${pct(a)}{opacity:0}${pct(a + 6)},${pct(f)}{opacity:1}${pct(f + 2)},100%{opacity:0}}` +
        `.x${i}{animation:x${i} 10s ease-out infinite both}@keyframes x${i}{0%,${pct(f)}{opacity:0}${pct(f + 3)},88%{opacity:1}96%,100%{opacity:0}}`;
    }).join(""),
  },
  delivery: {
    title: ["Money that", "can’t drift"],
    desc: "A ledger: a delivery fee, a rider's earning and a platform fee post in turn, and their sum settles at 0.00.",
    diagram: () =>
      `<rect class="soft" x="672" y="40" width="470" height="240" rx="16"/>` +
      [["Delivery fee", "+12.40"], ["Rider earning", "-9.30"], ["Platform fee", "-3.10"]].map(([l, a], i) =>
        `<g class="row r${i}">${T("lab", 700, 96 + i * 44, l)}${T("mono", 1112, 96 + i * 44, a, "end")}</g>`).join("") +
      `<line class="soft" x1="700" y1="214" x2="1114" y2="214"/>` +
      `<g class="sum">${T("lab", 700, 254, "Sum of postings")}${T("mono acc-t", 1112, 254, "0.00", "end")}<line class="acc" x1="1052" y1="266" x2="1112" y2="266"/></g>`,
    css: [0, 1, 2].map(i => `.r${i}{animation:r${i} 8s cubic-bezier(.32,.72,0,1) infinite both}` + appear(`r${i}`, 6 + i * 9)).join("") +
      `.sum{animation:sum 8s cubic-bezier(.32,.72,0,1) infinite both}` + appear("sum", 38, "translateY(10px)"),
  },
  trade: {
    title: ["A CRM that works", "with no signal"],
    desc: "A phone with no signal queues three jobs. The signal comes back and each job moves into the account once.",
    diagram: () =>
      `<rect x="700" y="40" width="132" height="240" rx="22"/><line class="soft" x1="744" y1="58" x2="788" y2="58"/>` +
      [0, 1, 2, 3].map(i => `<line class="soft" x1="${712 + i * 9}" y1="${92}" x2="${712 + i * 9}" y2="${92 - 6 - i * 5}"/>`).join("") +
      `<g class="bars">${[0, 1, 2, 3].map(i => `<line class="acc" x1="${712 + i * 9}" y1="92" x2="${712 + i * 9}" y2="${92 - 6 - i * 5}"/>`).join("")}</g>` +
      [0, 1, 2].map(i => `<g class="job j${i}"><rect class="acc paper" x="722" y="${118 + i * 42}" width="88" height="28" rx="7"/></g>`).join("") +
      `<rect x="968" y="96" width="170" height="132" rx="16"/>` + T("lab", 1053, 260, "Account", "middle") +
      [0, 1, 2].map(i => `<circle class="dot got g${i}" cx="${1008 + i * 45}" cy="162" r="9"/>`).join(""),
    css: `.job{opacity:0}.bars{animation:bars 9s ease-out infinite both}@keyframes bars{0%,34%{opacity:0}40%,90%{opacity:1}100%{opacity:0}}` +
      [0, 1, 2].map(i => {
        const dx = 1008 + i * 45 - 766, dy = 162 - (132 + i * 42), at = 44 + i * 9;
        return `.j${i}{animation:j${i} 9s cubic-bezier(.32,.72,0,1) infinite both}` +
          `@keyframes j${i}{0%,${pct(4 + i * 8)}{opacity:0;transform:none}${pct(9 + i * 8)},${pct(at)}{opacity:1;transform:none}${pct(at + 8)}{opacity:0;transform:translate(${dx}px,${dy}px) scale(.3)}100%{opacity:0;transform:translate(${dx}px,${dy}px) scale(.3)}}` +
          `.g${i}{animation:g${i} 9s ease-out infinite both}@keyframes g${i}{0%,${pct(at + 7)}{opacity:0}${pct(at + 9)},92%{opacity:1}100%{opacity:0}}`;
      }).join(""),
  },
  ai: {
    title: ["AI that spends money", "on purpose"],
    desc: "Saves come and go without starting anything. A button press sends one request through research, writing and review to a draft that waits for an editor.",
    diagram: () =>
      [0, 1, 2].map(i => `<g class="save s${i}"><rect class="soft" x="${684 + i * 92}" y="52" width="78" height="38" rx="19"/>${T("lab", 723 + i * 92, 78, "save", "middle")}</g>`).join("") +
      `<g class="btn"><rect class="acc" x="972" y="48" width="168" height="46" rx="23"/>${T("lab", 1056, 79, "Generate", "middle")}</g>` +
      `<line class="soft" x1="730" y1="210" x2="1090" y2="210"/>` +
      [["research", 730], ["write", 850], ["review", 970], ["draft", 1090]].map(([l, x]) =>
        `<circle class="${l === "draft" ? "acc paper node-d" : "paper"}" cx="${x}" cy="210" r="22"/>${T("lab", x, 262, l, "middle")}`).join("") +
      `<circle class="dot packet" cx="1056" cy="104" r="8"/>`,
    css: [0, 1, 2].map(i => `.s${i}{animation:s${i} 10s ease-in-out infinite both}@keyframes s${i}{0%,${pct(3 + i * 8)}{opacity:.6}${pct(6 + i * 8)}{opacity:1}${pct(10 + i * 8)},100%{opacity:.6}}`).join("") +
      `.btn{animation:btn 10s cubic-bezier(.32,.72,0,1) infinite both}@keyframes btn{0%,32%{transform:scale(1)}34%{transform:scale(.92)}37%,100%{transform:scale(1)}}` +
      `.packet{transform:translate(34px,106px);animation:pk 10s cubic-bezier(.45,0,.55,1) infinite both}` +
      `@keyframes pk{0%,34%{opacity:0;transform:translate(0,0)}36%{opacity:1;transform:translate(0,0)}44%{opacity:1;transform:translate(-326px,106px)}54%{transform:translate(-206px,106px)}64%{transform:translate(-86px,106px)}74%,90%{opacity:1;transform:translate(34px,106px)}96%,100%{opacity:0;transform:translate(34px,106px)}}` +
      `.node-d{animation:nd 10s ease-in-out infinite both}@keyframes nd{0%,74%{opacity:.4}78%,92%{opacity:1}100%{opacity:.4}}`,
  },
  schools: {
    title: ["73 schools,", "one monthly list"],
    desc: "Seventy-three schools fill in as their monthly reports arrive; head office's list fills with them, and the schools still missing get a reminder pulse.",
    diagram: () => {
      let dots = "";
      const order = Array.from({ length: 73 }, (_, i) => (i * 37) % 73);
      for (let i = 0; i < 73; i++) {
        const x = 688 + (i % 13) * 26, y = 64 + Math.floor(i / 13) * 32, rank = order.indexOf(i);
        dots += `<circle class="soft" cx="${x}" cy="${y}" r="9"/><circle class="dot sc ${rank < 61 ? `in i${rank}` : "late"}" cx="${x}" cy="${y}" r="9"/>`;
      }
      return dots + `<rect x="1052" y="54" width="86" height="190" rx="12"/><rect class="dot meter" x="1064" y="66" width="62" height="166" rx="6"/>` + T("lab", 1095, 278, "Head office", "middle");
    },
    css: `.in{animation:in 10s cubic-bezier(.32,.72,0,1) infinite both}@keyframes in{0%{opacity:0;transform:scale(.4)}100%{opacity:1;transform:none}}` +
      Array.from({ length: 61 }, (_, r) => `.i${r}{animation-name:in${r}}@keyframes in${r}{0%,${pct(4 + r * 0.8)}{opacity:0;transform:scale(.4)}${pct(7 + r * 0.8)},90%{opacity:1;transform:none}100%{opacity:0}}`).join("") +
      `.late{opacity:0;animation:late 1.6s ease-in-out infinite both}@keyframes late{0%,100%{opacity:0}50%{opacity:.45}}` +
      `.meter{transform-origin:50% 100%;animation:meter 10s cubic-bezier(.32,.72,0,1) infinite both}@keyframes meter{0%,4%{transform:scaleY(0)}56%,90%{transform:scaleY(.84)}100%{transform:scaleY(0)}}.meter{transform:scaleY(.84)}`,
  },
  towing: {
    title: ["Pages released at", "Google’s pace"],
    desc: "A grid of town pages goes live column by column, week after week, the strongest first.",
    diagram: () => {
      let s = "";
      for (let c = 0; c < 12; c++) for (let r = 0; r < 5; r++) {
        const x = 684 + c * 38, y = 50 + r * 46;
        s += `<rect class="soft" x="${x}" y="${y}" width="26" height="34" rx="4"/>` +
          `<g class="wk w${c}"><rect class="acc paper" x="${x}" y="${y}" width="26" height="34" rx="4"/><line class="acc" x1="${x + 6}" y1="${y + 11}" x2="${x + 20}" y2="${y + 11}"/></g>`;
      }
      return s;
    },
    css: Array.from({ length: 12 }, (_, c) => `.w${c}{animation:w${c} 11s cubic-bezier(.32,.72,0,1) infinite both}@keyframes w${c}{0%,${pct(4 + c * 6)}{opacity:0;transform:translateY(6px)}${pct(8 + c * 6)},90%{opacity:1;transform:none}97%,100%{opacity:0}}`).join(""),
  },
};

export const WORK = Object.keys(CARDS);

export function renderCard(t, slug) {
  const c = CARDS[slug];
  return frame(t, { title: c.title, sub: c.sub || [], diagram: c.diagram(), css: c.css, desc: c.desc });
}
