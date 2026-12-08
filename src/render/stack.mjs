// The stack, set like a menu: three columns, each holding two groups, each tool a Simple Icons mark and a name.
// Narrow on purpose (760 wide), so the names stay readable when a phone shrinks the image.
import { readFileSync } from "node:fs";
import { svgDoc, esc } from "../svg.mjs";
import { fontFaces, FAMILY } from "../fonts.mjs";

const COLUMNS = [
  [["Frontend", [["typescript", "TypeScript"], ["react", "React"], ["nextdotjs", "Next.js"], ["tailwindcss", "Tailwind CSS"]]],
   ["Mobile", [["react", "React Native"], ["expo", "Expo"]]]],
  [["Backend", [["nodedotjs", "Node.js"], ["fastapi", "FastAPI"], ["rubyonrails", "Ruby on Rails"]]],
   ["Data", [["postgresql", "PostgreSQL"], ["supabase", "Supabase"], ["prisma", "Prisma"]]]],
  [["Content and AI", [["strapi", "Strapi"], ["sanity", "Sanity"], ["openai", "OpenAI"], ["anthropic", "Anthropic"]]],
   ["Ship", [["docker", "Docker"], ["vercel", "Vercel"], ["githubactions", "GitHub Actions"]]]],
];
const icon = slug => readFileSync(new URL(`../icons/${slug}.txt`, import.meta.url), "utf8");

export function renderStack(t) {
  const W = 760, X = 40, COL = (W - 2 * X) / 3, ROW = 42, GROUP_GAP = 60, TOP = 64;
  let body = "", css = "", tallest = 0, n = 0;
  COLUMNS.forEach((groups, c) => {
    let y = TOP;
    const x = X + c * COL;
    groups.forEach(([group, tools], g) => {
      if (g) y += GROUP_GAP;
      body += `<text class="group" x="${x}" y="${y}">${esc(group)}</text>`;
      y += 16;
      for (const [slug, name] of tools) {
        y += ROW;
        body += `<g class="tool k${n}"><g transform="translate(${x} ${y - 20})"><path class="mark" d="${icon(slug)}"/></g>` +
          `<text class="name" x="${x + 36}" y="${y}">${esc(name)}</text></g>`;
        css += `.k${n}{animation-delay:${(0.1 + n * 0.05).toFixed(2)}s}`;
        n++;
      }
    });
    tallest = Math.max(tallest, y);
  });
  const H = tallest + 44;
  const style = fontFaces(["body"]) +
    `.bg{fill:${t.bg}}.group{font:400 22px ${FAMILY.body};fill:${t.inkFaint}}` +
    `.name{font:400 24px ${FAMILY.body};fill:${t.ink}}.mark{fill:${t.ink}}` +
    `.tool{animation:arrive .8s cubic-bezier(.32,.72,0,1) both}@keyframes arrive{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}` + css;
  const all = COLUMNS.flat().flatMap(([, tools]) => tools.map(([, name]) => name));
  return svgDoc({ width: W, height: H, title: "Stack", desc: `Tools he builds with: ${all.join(", ")}.`, css: style,
    body: `<rect class="bg" width="${W}" height="${H}" rx="24"/>` + body });
}
