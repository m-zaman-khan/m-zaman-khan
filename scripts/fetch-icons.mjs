// Fetches the stack's logos once from Simple Icons (CC0) and keeps only each path, in src/icons/<slug>.txt.
import { writeFileSync } from "node:fs";
const SLUGS = ["typescript", "react", "nextdotjs", "tailwindcss", "expo", "nodedotjs", "rubyonrails", "fastapi", "postgresql", "supabase", "prisma", "strapi", "sanity", "openai", "anthropic", "docker", "githubactions", "vercel"];
for (const slug of SLUGS) {
  const res = await fetch(`https://cdn.jsdelivr.net/npm/simple-icons@15/icons/${slug}.svg`);
  if (!res.ok) { console.log(`${slug}: ${res.status} (no icon, name only)`); continue; }
  const d = (await res.text()).match(/ d="([^"]+)"/)?.[1];
  writeFileSync(new URL(`../src/icons/${slug}.txt`, import.meta.url), d);
  console.log(`${slug}: ok`);
}
