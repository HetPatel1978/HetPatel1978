# Spec: hetapatel.com Portfolio — V1

Status: approved 2026-12-13 (with changes folded in)
Last updated: 2026-12-13

## Objective

Rebuild hetapatel.com, the personal portfolio of Het A Patel, as a fast, static, multi-page site with a new technical/terminal design.

**Primary audience:** recruiters and hiring managers filling AI/ML engineer roles. Het is open to full-time roles from January 2027 and finishes an M.S. in AI at Penn State in December 2026.

**What a visitor must be able to do in under 30 seconds:**
1. See who Het is, what role they want and when they're available (home page, above the fold on mobile).
2. Download the résumé PDF in one click from any page.
3. Scan projects, research and experience, with links to code and papers.
4. Find contact details (email, LinkedIn, GitHub).

**Why rebuild:** the current site is a single 426 KB HTML file on Porkbun Static Hosting. The résumé PDF and images are base64 inside it, so the résumé is a `blob:` URL that can't be linked or indexed. Sections are `#hash` anchors rather than pages, and Medium posts load in the browser through rss2json, a third-party proxy that leaves "Loading posts…" when it fails. The Porkbun hosting trial ends **2026-12-21** and costs $30/yr after that.

### User stories

- As a recruiter, I open hetapatel.com on my phone and immediately see "AI/ML Engineer", the availability date and a résumé button.
- As a hiring manager, I open /projects and see all 8 projects in the same format: what it is, the result, the stack, and links.
- As a hiring manager, I open /research and see papers with authors (Het highlighted), venue, status, year, abstract and DOI/link.
- As anyone, I open /writing and see Het's latest Medium posts without the page depending on Medium being up at that moment.
- As a screen-reader or keyboard user, I can reach and use everything on the site.

## Decisions made in the interview

| Topic | Decision |
|---|---|
| Approach | Full rebuild with a **fresh design**. Copy is reused from the live site and the résumé, then edited. |
| Design direction | **Technical / terminal**: dark by default, monospace for headings and UI, prompt-style details. |
| Pages | Separate routes: `/`, `/about`, `/experience`, `/projects`, `/research`, `/writing`, `/contact` (+ `/404`). |
| Medium | **Fetched at build time** from the RSS feed, with a **daily scheduled rebuild**. No client-side fetch. |
| Contact | `mailto:` email, LinkedIn, GitHub and Medium links, and a **résumé PDF download**. No form. |
| Projects | **All 8 shown the same way** on `/projects`; **3 featured on home**: NHTSA Defect Signal Agent, TULIP, TokenForge. Full list: NHTSA Defect Signal Agent, TULIP monocular pipeline, OfflineGPT, TokenForge, Sealed, TrueFlag AI, Aksibu Mini, Supply Chain Risk Cascade Detection. |
| Content source | Résumé PDF embedded in the live site (dated around 2026-12-09) plus the live site's copy. |
| Résumé | `/resume.pdf` is published **without the phone number**. The phone appears nowhere on the site. |
| Repo | **Public** GitHub repo. No secrets or `.env` files are ever committed. |
| Hosting | **Cloudflare Pages (free)**. Domain stays registered at Porkbun. Porkbun Static Hosting trial is left to expire. |

## Assumptions

1. Astro is the framework (it ships zero JS by default and suits a content site). Not stated by Het; picked to meet "fast + cheap".
2. Node 26 LTS (installed 26.15.0), npm. Astro 7.5.1.
3. The repo will be pushed to a GitHub repo owned by Het (`HetPatel1978/hetapatel-site`, **public**), and Cloudflare Pages builds from it.
4. Apex `hetapatel.com` on Cloudflare Pages needs the zone on Cloudflare, so the nameservers move from Porkbun to a free Cloudflare account. Registration stays at Porkbun. Het makes that change; see Boundaries.
5. The phone number is removed from the published résumé PDF (true redaction or a re-export from source, not a drawn box) and never appears as page text.
6. English only, modern evergreen browsers (last 2 versions of Chrome, Edge, Firefox and Safari, plus iOS Safari 16+).
7. No analytics in V1.

## Tech Stack

- **Astro** (latest stable at scaffold time, pinned exactly in `package.json`), static output (`output: 'static'`).
- **TypeScript** in strict mode.
- **Plain CSS** with custom properties (design tokens) in one global stylesheet plus component-scoped `<style>`. No CSS framework.
- **Astro content collections** with Zod schemas for projects, experience, publications and honors.
- **fast-xml-parser** to parse the Medium RSS at build time. **sanitize-html** (or plain-text extraction) for post excerpts.
- **Fonts:** self-hosted, subset `woff2`. JetBrains Mono (or IBM Plex Mono) for headings and UI, system UI sans for body text. No Google Fonts requests.
- **Images:** `astro:assets` for the portrait and research figures (AVIF/WebP, explicit width and height).
- **Hosting:** Cloudflare Pages, Git integration on `main`, plus a deploy hook triggered daily by a GitHub Actions cron.
- **Testing:** Vitest (unit), Playwright + `@axe-core/playwright` (e2e and accessibility), Lighthouse CI (performance budgets), html-validate.

## Commands

```
Install:      npm ci
Dev:          npm run dev              # astro dev, http://localhost:4321
Build:        npm run build            # astro check && astro build -> dist/
Preview:      npm run preview          # serve dist/ locally
Unit tests:   npm test                 # vitest run
E2E + a11y:   npm run test:e2e         # playwright test (builds + previews first)
Lighthouse:   npm run lhci             # lhci autorun against dist/
Lint/format:  npm run lint             # eslint . && prettier --check .
Fix format:   npm run format           # prettier --write .
Full check:   npm run check            # lint + test + build + test:e2e (what CI runs)
```

## Project Structure

```
SPEC.md                    → this file
astro.config.mjs
public/
  resume.pdf               → redacted résumé (no phone), served at /resume.pdf; built by scripts/redact-resume.py
  _redirects               → Cloudflare Pages redirects (if any are needed)
  _headers                 → cache + security headers
  fonts/                   → self-hosted subset woff2
  favicon.svg
src/
  pages/                   → one file per route (index, about, experience, projects, research, writing, contact, 404)
  layouts/Base.astro       → <head>, skip link, header/nav, footer
  components/              → Header, Footer, ProjectCard, PublicationEntry, ExperienceItem, PostList, ThemeToggle, ...
  content/
    schemas.ts             → Zod schemas (unit-tested); wired up in src/content.config.ts
    projects/*.md          → one file per project (8)
    experience/*.md        → one file per role
    publications/*.md      → one file per paper/report
    honors.yaml
  data/
    site.ts                → name, tagline, availability, links (single source)
    medium-cache.json      → last good Medium fetch, committed; fallback when the feed fails
  lib/
    medium.ts              → fetch + parse + normalize the RSS feed (pure, unit-tested)
  styles/global.css        → tokens, reset, typography
tests/
  unit/                    → vitest (medium.ts, schema edge cases)
  e2e/                     → playwright: navigation, résumé link, a11y scan per page, theme toggle, no-JS render
.github/workflows/
  ci.yml                   → npm run check on PRs and pushes
  daily-rebuild.yml        → cron, POSTs the Cloudflare Pages deploy hook
lighthouserc.json          → budgets
```

## Content Model

```ts
// src/content/schemas.ts (shape; see the file for the exact Zod schemas)
projects: {
  title: string;            // "TokenForge"
  summary: string;          // one sentence: what it is
  status?: 'in-progress';   // shown as a badge, e.g. NHTSA (no results yet)
  featured?: 1 | 2 | 3;     // home-page rank: NHTSA 1, TULIP 2, TokenForge 3; absent = not featured
  result?: string;          // "7.8× faster generation", "Winner, Best Use of MongoDB"
  context?: string;         // "c0mpiled-15 Hackathon", "Built at ISRO", "Penn State Think Lab"
  stack: string[];          // shown as tags
  links: { label: 'Code' | 'Paper' | 'Demo' | 'Write-up' | 'Site'; href: string }[];
  date: string;             // "2026-10", used for ordering (newest first)
  image?: ImageMetadata;    // optional diagram/screenshot
}
publications: { title, authors: string[], venue, status: 'published'|'in-preparation'|'internal', year, abstract?, doi?, url?, figure? }
experience:   { role, org, location, start, end?: string /* 'present' if absent */, bullets: string[] }
```

`site.ts` is the only place name, tagline, availability text, email and profile URLs are defined.

### Medium integration

- At build time, `lib/medium.ts` GETs `https://medium.com/feed/@hetp2030`, parses it, and maps each item to `{ title, url, date, excerpt (≤ 200 chars, plain text), tags }`. Tracking params like `?source=rss-…` are stripped from URLs.
- On success, it writes `src/data/medium-cache.json` during the build so the deployed copy shows the fresh result. CI does not commit it back.
- On failure (network error, non-200, parse error, 0 items), it uses the committed `medium-cache.json`, logs a warning, and **does not fail the build**.
- `/writing` lists up to 10 posts (the RSS maximum), newest first. The home page shows the latest 3.
- Every post links to Medium in the same tab, and the "All posts on Medium →" link points to the profile.
- `daily-rebuild.yml`: `cron: '0 11 * * *'` (about 6 am ET) plus `workflow_dispatch`. It POSTs `secrets.CF_PAGES_DEPLOY_HOOK`.

## Design Requirements (technical / terminal)

- Theme with **no JS by default**: CSS `@media (prefers-color-scheme)` picks dark or light, and the terminal palette is designed dark-first. The **toggle is a progressive enhancement**. It renders only when JS runs (`hidden` until enhanced), sets `data-theme` on `<html>` to override the media query, and persists the choice in `localStorage`. A tiny inline `<head>` script applies a stored override early to avoid a flash. With JS off, the site follows the OS setting and shows no toggle.
- Monospace headings, nav, tags and metadata. Body copy in a readable sans at ≥ 16px with line-height ≥ 1.5. No all-monospace paragraphs.
- Terminal motifs are decoration only, such as a prompt glyph before headings (`$ projects`, `>`) and a blinking cursor in the hero. Animation is disabled under `prefers-reduced-motion`. A real `<h1>`/`<h2>` with the actual text is always present.
- One accent color. All text and UI pairs meet WCAG AA contrast in **both** themes, and the accent alone never carries meaning.
- Layout is a single column on mobile (≥ 320px wide with no horizontal scroll) and a max content width of about 72ch on desktop.
- Before building, Het approves 1–2 static mockups of the home page (mobile + desktop) as the first implementation task.

## Code Style

- Astro components in PascalCase, one component per file. Props are typed with an `interface Props`.
- Data lives in content collections or `site.ts`, never hard-coded in pages.
- Semantic HTML first (`<nav>`, `<main>`, `<article>`, `<time datetime>`, lists for lists). ARIA only where HTML can't do the job.
- Prettier defaults (2 spaces, single quotes in TS), with `prettier-plugin-astro`.

```astro
---
// src/components/ProjectCard.astro
import type { CollectionEntry } from 'astro:content';
interface Props { project: CollectionEntry<'projects'> }
const { title, summary, result, context, stack, links } = Astro.props.project.data;
---
<article class="project">
  <h3><span aria-hidden="true">&gt; </span>{title}</h3>
  {context && <p class="meta">{context}</p>}
  <p>{summary}</p>
  {result && <p class="result">{result}</p>}
  <ul class="tags" aria-label="Tech stack">{stack.map((s) => <li>{s}</li>)}</ul>
  <ul class="links">
    {links.map((l) => <li><a href={l.href}>{l.label}<span class="sr-only">: {title}</span></a></li>)}
  </ul>
</article>
```

## Testing Strategy

| Level | Tool | What it covers |
|---|---|---|
| Unit | Vitest, `tests/unit/` | `medium.ts`: parses a fixture feed, strips tracking params, truncates and sanitizes excerpts, falls back to cache on 500/timeout/malformed XML/empty feed. Target: 100% branch coverage of `lib/medium.ts`. |
| Build | `astro check` | Type errors and content-schema violations fail the build (e.g. a project missing `summary`). |
| E2E | Playwright (Chromium + WebKit mobile viewport) | Every route returns 200 and has exactly one `<h1>`. Nav reaches every page. `/resume.pdf` returns `application/pdf`. All 8 projects render. `/writing` shows ≥ 1 post. The theme toggle persists. Pages render fully with JS disabled. |
| Accessibility | `@axe-core/playwright` on every route, both themes | Zero violations at WCAG 2.2 A/AA. Plus a keyboard check: skip link works, focus is always visible, tab order follows the visual order. |
| Performance | Lighthouse CI (mobile preset) | Budgets in Success Criteria, and CI fails if they're exceeded. |
| HTML / links | html-validate, plus a link check in CI | Valid HTML and no broken internal links. External links are checked weekly and only warn. |

## Boundaries

- **Always:** run `npm run check` before committing. Keep every page working without JS. Add a test with any change to `lib/medium.ts`. Keep content in collections or `site.ts`. Give images alt text (or `alt=""` if decorative). Keep budgets green.
- **Ask first:** adding any runtime/client-side JS beyond the theme toggle and copy-to-clipboard. Adding a dependency. Adding analytics, third-party embeds or external fonts. Changing the content schema. Changing the hosting/CI setup. Any DNS or nameserver change, and any change in the Porkbun or Cloudflare dashboards (Het does these).
- **Never:** commit secrets or `.env` files (the deploy hook URL lives only in GitHub Actions secrets). Show a phone number anywhere, including in the résumé PDF. Embed the résumé or images as base64. Fetch Medium from the browser. Remove or skip a failing test or lower a budget without approval. Publish claims or metrics not in the résumé or confirmed by Het.

## Success Criteria

1. All 7 routes plus `/404` exist and are linked from the primary nav (with a mobile menu that works without JS, e.g. `<details>` or a CSS-only pattern).
2. **Lighthouse (mobile, simulated throttling) ≥ 95 for Performance and ≥ 100 for Accessibility, Best Practices and SEO** on every route.
3. **LCP < 1.8s, CLS < 0.05, TBT < 50ms** (Lighthouse mobile) on every route.
4. **Weight per page:** HTML + CSS + JS + fonts ≤ 120 KB transferred (gzip), JS ≤ 5 KB. The résumé and images are excluded, and images are lazy-loaded below the fold.
5. Zero axe violations (WCAG 2.2 AA) on every route in both themes, and full keyboard operability.
6. `/resume.pdf` is a real, linkable PDF and is reachable in ≤ 1 click from every page.
7. `/writing` shows the latest Medium posts, updated within 24h of publishing, through the daily rebuild. If the feed is down, the build still succeeds and shows the last cached posts.
8. All 8 projects appear in the same card format on `/projects`, ordered newest first. The home page shows exactly the 3 featured projects (NHTSA Defect Signal Agent, TULIP, TokenForge). The TULIP card is high-level, with **no metrics** and no code link, and it links to `/research` until the paper is published.
9. Each page has a unique `<title>` and meta description, Open Graph tags plus a 1200×630 OG image, a canonical URL, `sitemap.xml` and `robots.txt`.
10. Hosting cost is $0/month (Cloudflare Pages free tier). The domain renewal at Porkbun is the only cost.
11. `https://hetapatel.com` and `https://www.hetapatel.com` (redirecting to the apex) serve the new site over HTTPS **before the Porkbun trial ends on 2026-12-21**, or Het knowingly renews or extends Porkbun to bridge the gap.
12. The published `/resume.pdf` contains no phone number (verified by text extraction in a test), and no built page contains it.
13. The public repo contains no secrets: `.env*` is gitignored, and a secret scan (gitleaks) runs in CI and passes on full history.

## Rollout

1. Build and verify on the `*.pages.dev` preview URL. The old site stays live meanwhile.
2. Het approves the preview.
3. Het moves the nameservers to Cloudflare (re-creating any existing MX/TXT records first) and adds `hetapatel.com` + `www` as custom domains in Pages.
4. Verify HTTPS and redirects, then let the Porkbun Static Hosting trial lapse.
5. Rollback: until step 4, switching the nameservers back to Porkbun restores the old site.

## Out of Scope (Deferred to V2)

- Individual project detail pages (`/projects/[slug]`): V1 uses cards only to limit content writing. The schema already supports adding them later.
- "Skills over time" interactive chart from the current site: heavy JS for little recruiter value.
- Project search/tag filtering: unnecessary with 8 projects.
- Contact form: `mailto:` covers it with no backend or spam handling.
- Analytics (e.g. Cloudflare Web Analytics): privacy and consent decision deferred.
- Medium post thumbnails: hot-linking Medium CDN images adds weight and a third-party dependency.
- Blog hosted on-site (Markdown posts): Medium remains the source of truth.

## Open Questions

None.

## Resolved (2026-12-13)

- Repo visibility: public.
- TULIP card: pipeline-focused, links to /research, no code link, no results.
- Phone: removed from all pages and from the published PDF.
- Theme: CSS-only default via `prefers-color-scheme`; toggle is JS progressive enhancement.
- Home features NHTSA, TULIP, TokenForge; /projects lists all 8.
- NHTSA Defect Signal Agent: **no results yet**. The card is marked in progress with no result line. Date `2026-10` (repo created 2026-10-22). Summary: agentic AI platform that analyzes NHTSA vehicle complaints to flag emerging safety defects. Stack: Databricks (Spark, Delta Lake, Unity Catalog, Vector Search), LangGraph, MLflow. Repo: github.com/HetPatel1978/nhtsa-defect-signal-agent.
- Résumé: the PDF embedded in the live site is the latest. Ship it with the phone redacted.
- Research page: the Parkinson's/TULIP abstract on `/research` **omits the preliminary results** (50% / 31%) until publication, matching the card.
- Email: contact email is **hetp2030@gmail.com** (mailto). No custom-domain email. DNS check on 2026-12-13 found no MX or TXT records on hetapatel.com, so nothing needs migrating before the NS move.
