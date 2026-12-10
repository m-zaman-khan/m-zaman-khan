<a href="https://zamankhan.dev">
<picture>
  <source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="assets/header-dark.svg">
  <source media="(min-width: 1012px)" srcset="assets/header-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/header-m-dark.svg">
  <img alt="Muhammad Zaman Khan, software engineer in Lahore. He built a ledger that can’t drift, a CRM that works with no signal, an SEO tool that lives inside AI agents: whole products, end to end." src="assets/header-m-light.svg" width="100%">
</picture>
</a>

I build whole products, from the database to the screen, mostly with TypeScript, React, Next.js, React Native and Postgres. I put the rules into the system itself, where no one has to remember them.

Most of my work is for clients, so the code is private. Below is what I’ve built and why; the full case studies are on [zamankhan.dev](https://zamankhan.dev).

I work from Lahore (UTC+5) with teams in any time zone, and I’m open to remote full-time roles and contract projects. To talk about one, [book a 15-minute call](https://cal.com/zaman-khan/intro).

## Open source

<a href="https://github.com/m-zaman-khan/seo-supervisor">
<picture>
  <source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="assets/seo-dark.svg">
  <source media="(min-width: 1012px)" srcset="assets/seo-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/seo-m-dark.svg">
  <img alt="SEO Supervisor in a coding agent: /seo-audit checks a sample site of 1,240 pages, the score lands on 49, Poor, the agent fixes the home page hidden from Google (59), and after the owner's yes the near-identical town pages are fixed too: 86, Good." src="assets/seo-m-light.svg" width="100%">
</picture>
</a>

AI coding agents build a lot of websites now, and most of them don’t check SEO unless asked. One stray noindex or bad redirect can quietly drop a site from Google.

So I built [SEO Supervisor](https://github.com/m-zaman-khan/seo-supervisor), which puts an SEO checker inside the agent. It crawls a site the way Google and Bing do and checks it against 179 rules taken from their own documentation.

It writes one report an owner can follow, with the evidence for every problem. Then it fixes what’s safe in code and asks before anything risky.

On real sites it has caught a staging copy that Google could still index, and a publish switch that didn’t actually hide pages.

```
npx seo-supervisor
```

Then run `/seo-audit` in Claude Code, Cursor, Codex or one of 18 other agents. See the [website](https://seo-supervisor.zamankhan.dev) and a [sample report](https://seo-supervisor.zamankhan.dev/report).

## Selected work

<a href="https://zamankhan.dev/projects/last-mile-delivery-platform">
<picture>
  <source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="assets/work-delivery-dark.svg">
  <source media="(min-width: 1012px)" srcset="assets/work-delivery-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/work-delivery-m-dark.svg">
  <img alt="A rider taps Mark delivered; the example order's £12.40 splits into £9.30 for the rider and £3.10 for the platform, adds up to the penny, and the rider's day total rises by exactly £9.30." src="assets/work-delivery-m-light.svg" width="100%">
</picture>
</a>

**A delivery platform for a UK startup**, built largely on my own. React, React Native, Supabase, Postgres.<br>
Five apps move money and share one database, so I put the rules in the database instead of trusting every app to get them right. A balance is the sum of a ledger that refuses any entry that doesn’t add up, so every payout matches to the penny.

Row-level security decides what each franchise can see, so a missed check in an app returns nothing instead of someone else’s customers. The rider app saves each action on the phone first, so a dropped signal never loses a pickup.

<a href="https://zamankhan.dev/projects/trade-contractor-seo-platform">
<picture>
  <source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="assets/work-trade-dark.svg">
  <source media="(min-width: 1012px)" srcset="assets/work-trade-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/work-trade-m-dark.svg">
  <img alt="With no signal, a contractor adds three jobs, each saved on the phone. When the signal returns each job ticks across and the office sees 3 new jobs. Nothing lost." src="assets/work-trade-m-light.svg" width="100%">
</picture>
</a>

**An SEO and lead platform for US trade contractors**, built from scratch on my own. Next.js, Strapi, Prisma, Postgres.<br>
In Search Console, Google showed it 1.13 million times in 28 days. Its free CRM runs in the browser first, on the same code as the server, so a contractor can use it on a job site with no signal and no account, and nothing is lost when they sign up.

When template pages got too heavy for phones, I made each page load only its own builder. That cut about 2.2 MB of JavaScript to 0.5 MB.

<a href="https://zamankhan.dev/projects/talent-platform-ai-content">
<picture>
  <source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="assets/work-ai-dark.svg">
  <source media="(min-width: 1012px)" srcset="assets/work-ai-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/work-ai-m-dark.svg">
  <img alt="Before, every Save made the AI rewrite the page. Now Save just saves; one press of Write draft with AI runs once through research, writing and a second AI check, and the draft waits for an editor." src="assets/work-ai-m-light.svg" width="100%">
</picture>
</a>

**Content pipelines for Softaims’ developer-hiring platform.** Next.js, Strapi, OpenAI Batch API.<br>
AI rewrote a case study every time an editor saved, and editors save constantly. I moved generation behind a button, ran the writing and an independent AI review as batch jobs at half the price, and made every draft wait for an editor.

The same design now drafts blog posts for about 8 cents each in testing.

<a href="https://zamankhan.dev/projects/academia-connect">
<picture>
  <source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="assets/work-schools-dark.svg">
  <source media="(min-width: 1012px)" srcset="assets/work-schools-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/work-schools-m-dark.svg">
  <img alt="Head office's March list fills as schools send all 8 reports, then narrows to the 12 not reported yet, and one gets a reminder." src="assets/work-schools-m-light.svg" width="100%">
</picture>
</a>

**A school platform for 73 schools and 50,000+ students.** React, React Native, Supabase.<br>
I led the team of three and took the requirements straight from the welfare fund’s director. It won 1st place as our final-year project.

Head office needed to know which schools had sent their monthly reports, so each school sends all eight together, built from its live records, and head office sees one list of who has reported and who hasn’t.

<a href="https://zamankhan.dev/projects/local-business-seo-sites">
<picture>
  <source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="assets/work-towing-dark.svg">
  <source media="(min-width: 1012px)" srcset="assets/work-towing-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/work-towing-m-dark.svg">
  <img alt="Town pages go live week by week, Google keeps indexing them, and a call comes in: found you on Google, towing in Ashford." src="assets/work-towing-m-light.svg" width="100%">
</picture>
</a>

**A local SEO site for a towing company.** Next.js, Sanity.<br>
The company needed a page for every service in every town it covers: 21 services across 134 towns, 2,814 pages. I didn’t want Google meeting all of them at once, so I built a 25-week release.

The strongest pages go first, small towns follow only while Google keeps indexing, and the client’s team moves each week forward by changing one number. It’s live on the client’s domain, and it brings the business a steady flow of inbound calls.

## A year on GitHub

<a href="https://zamankhan.dev">
<picture>
  <source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="assets/activity-dark.svg">
  <source media="(min-width: 1012px)" srcset="assets/activity-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/activity-m-dark.svg">
  <img alt="A year of GitHub activity as 53 weekly columns, each split into the work account at the base and the personal account on top, with the busiest month and the longest run marked." src="assets/activity-m-light.svg" width="100%">
</picture>
</a>

<!--YEAR:START-->
More than half of this year’s GitHub activity is on my work account, and November was the busiest month. Updated 10 December 2026.
<!--YEAR:END-->

## Stack

<a href="https://zamankhan.dev">
<picture>
  <source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="assets/stack-dark.svg">
  <source media="(min-width: 1012px)" srcset="assets/stack-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/stack-m-dark.svg">
  <img alt="Stack, from the screen to the data. Web screens: TypeScript, React, Next.js, Tailwind CSS. Phone apps: React Native, Expo. Servers: Node.js, FastAPI, Ruby on Rails. Content and AI: Strapi, Sanity, OpenAI, Anthropic. Data: PostgreSQL, Supabase, Prisma. Ships with Docker, GitHub Actions and Vercel." src="assets/stack-m-light.svg" width="100%">
</picture>
</a>

## Contact

Email [zamankhanofficialzk@gmail.com](mailto:zamankhanofficialzk@gmail.com), read the case studies on [zamankhan.dev](https://zamankhan.dev), find me on [LinkedIn](https://www.linkedin.com/in/mzamankhan), or [book a 15-minute call](https://cal.com/zaman-khan/intro).

<sub>Every picture here is drawn by [this repo](src/), in plain SVG with no outside services. The year on GitHub, and the sentence under it, redraw themselves every day from both of my GitHub accounts.</sub>
