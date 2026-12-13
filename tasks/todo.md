# Tasks: hetapatel.com V1

Spec: [SPEC.md](../SPEC.md) · Plan: [plan.md](plan.md)
Definition of done for every task: `npm run check` passes, no new lint suppressions or skipped tests, and the change is committed on a feature branch.
🧑 = needs an action or approval from Het.

## Phase 1: Foundation (target Dec 13–14)

- [x] **T1: Scaffold Astro project and tooling** (M). Done 2026-12-13: check green (Chromium + mobile WebKit). Note: 4 moderate `npm audit` findings in svgo→css-what (build-time only, own SVGs); the only "fix" downgrades Astro 7→5, so it is not applied.
  - Acceptance: Astro (pinned) + TS strict. Scripts `dev/build/preview/test/test:e2e/lint/format/check` exist as in the spec. `.gitignore` covers `node_modules`, `dist`, `.env*`, `.astro`. A Prettier + ESLint config is in place. Vitest and Playwright run with one smoke test each.
  - Verify: `npm ci && npm run check` passes, and `git check-ignore .env` matches.
  - Files: `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`, `eslint.config.js`, `.prettierrc`, `vitest.config.ts`, `playwright.config.ts`
- [x] **T2: Home page mockups** (S). Done 2026-12-13: Het picked **A**, with changes (global reduced-motion stop, short `$ whoami`, name and role as plain text). 375px screenshots in both themes are in `design/screenshots/`; tokens are in `design/tokens.md`. Git author switched to the GitHub noreply address.
  - Acceptance: static HTML mockups in `design/` (not shipped). Het picks one or requests changes. Tokens (colors, type scale, spacing) are written down from the chosen one.
  - Verify: Het approval recorded here. Contrast of every text pair ≥ 4.5:1 (≥ 3:1 for large text and UI) in both themes.
  - Files: `design/mockup-a.html`, `design/mockup-b.html`, `design/tokens.md`
- [x] **T3: Global styles, Base layout, header/nav, footer, theme, 404** (M). Done 2026-12-13: 22 e2e tests (Chromium + mobile WebKit) and 6 unit tests pass, axe shows 0 violations in both themes and with the mobile menu open. Per page: about 1.6 KB HTML + 1.7 KB CSS gzipped, plus a 40 KB font (preloaded, `font-display: optional`).
  - Acceptance: skip link, `<details>`-based mobile nav (no JS), current-page `aria-current`, and a résumé link in the header. Theme follows `prefers-color-scheme` with JS off. The toggle is `hidden` until JS runs, then overrides and persists. Self-hosted subset mono font. `/404` page.
  - Verify: Playwright checks that with JS off the nav opens and the theme matches the emulated color scheme, and with JS on the toggle persists across reload. axe on `/404` shows 0 violations.
  - Files: `src/styles/global.css`, `src/layouts/Base.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/ThemeToggle.astro`, `src/pages/404.astro`
- [x] **T4: Public GitHub repo + Cloudflare Pages preview + CI** (S). Done 2026-12-13: repo is `HetPatel1978/HetPatel1978` (Het's profile repo, with its history merged in and no force-push). gitleaks found no leaks in 22 commits. Cloudflare Pages project `hetapatel` is live at https://hetapatel.pages.dev (Node 26.15.0, live Medium fetch). The GitHub app is limited to this one repo. `ci.yml` runs check + gitleaks.
  - Acceptance: gitleaks passes over the full history *before* the first push. Het creates the public `HetPatel1978/hetapatel-site` repo and connects Cloudflare Pages (build `npm run build`, output `dist`, Node 26). `ci.yml` runs `npm run check` + gitleaks on PRs and pushes.
  - Verify: the skeleton is served at `*.pages.dev`, and the CI run is green.
  - Files: `.github/workflows/ci.yml`, `.nvmrc`

### Checkpoint A: skeleton live on pages.dev, CI green, design approved 🧑

## Phase 2: Content and core pages (target Dec 15–16)

- [x] **T5: Redacted résumé at /resume.pdf** (S). Done 2026-12-13: the contact line was removed with true redaction and rewritten without the phone (same position, metric-identical Times, 4 links re-created). The pdf.js text test passes and fails on the unredacted original (negative control). Source: the PDF embedded in the live site (confirmed latest)
  - Acceptance: the phone number is removed with true redaction, and the rest of the PDF is unchanged. The file is served at `/resume.pdf` with `Content-Type: application/pdf`. A unit test extracts the PDF text and asserts there is no phone pattern.
  - Verify: `npm test`. Open the PDF in a browser and confirm it looks right with no black box artifacts beyond the line.
  - Files: `public/resume.pdf`, `tests/unit/resume.test.ts`, `scripts/redact-resume.py` (run once, kept for re-use)
- [x] **T6: Content schemas + site.ts** (S). Done 2026-12-13: Zod 4 schemas in `src/content/schemas.ts` (strict, so typos fail), wired in `src/content.config.ts` (the Astro 7 location). `featured` is a home-page rank (1–3). 17 schema unit tests cover the rejection cases.
  - Acceptance: Zod schemas for projects (incl. `featured`), publications, experience and honors per the spec. `site.ts` holds name, tagline, availability and links (no phone).
  - Verify: `astro check` fails on a deliberately invalid fixture and passes on valid ones (unit test on the schemas).
  - Files: `src/content/config.ts`, `src/data/site.ts`, `tests/unit/schemas.test.ts`
- [x] **T7: Project content (8) + ProjectCard + /projects** (M). Done 2026-12-13: dates come from GitHub repo creation and the résumé, newest first (ties by title). E2E checks the 8 cards, that the TULIP card has no results or code link, the NHTSA badge, and axe in both themes. honors.yaml was added early because the collection needs it.
  - Acceptance: all 8 projects with copy from the résumé and live site. The TULIP card has no metrics and no code link and links to `/research`. Exact copy (Het, 2026-12-13): summary "Research on single-camera 3D motion analysis for Parkinson's disease motor assessment. Paper in preparation." Tags: "3D pose estimation", "Computer vision", "PyTorch". The NHTSA card uses the given summary, stack and repo, with an "In progress" badge and no result line (date 2026-10). Same card format for all 8, newest first.
  - Verify: Playwright checks that `/projects` shows 8 `article`s, each with an `h2/h3`. axe shows 0 violations.
  - Files: `src/content/projects/*.md`, `src/components/ProjectCard.astro`, `src/pages/projects.astro`
- [x] **T8: Medium feed lib + /writing** (M). Done 2026-12-13: 23 unit tests, 100% statement and branch coverage of `medium.ts` (enforced as a Vitest threshold in `npm run check`). A build with an unreachable feed logs a warning and renders 10 posts from `medium-cache.json`. The cache is rewritten only when posts change. `MEDIUM_FEED_URL` overrides the feed (for tests).
  - Acceptance: `lib/medium.ts` fetches with a timeout, parses the feed, strips `?source=` from URLs, and gives a plain-text excerpt of ≤ 200 chars. It falls back to `medium-cache.json` on error, non-200, malformed XML or an empty feed, without failing the build. `/writing` lists ≤ 10 posts with `<time datetime>` and a profile link.
  - Verify: Vitest with fixtures (good feed, 500, timeout, malformed, empty) and 100% branch coverage of `medium.ts`. Build with the network blocked still renders posts.
  - Files: `src/lib/medium.ts`, `src/data/medium-cache.json`, `tests/unit/medium.test.ts`, `tests/fixtures/feed.xml`, `src/pages/writing.astro`, `src/components/PostList.astro`
- [x] **T9: Home page** (M). Done 2026-12-13: hero, 3 featured projects by rank, latest 3 posts, links to the other pages. The résumé CTA is above the fold at 375×667. `build.format: 'file'` removes the pages.dev 308 trailing-slash redirect.
  - Acceptance: hero with name, role, availability ("full-time AI/ML Engineer roles from January 2027") and a résumé CTA, all visible above the fold at 375×667. Exactly 3 featured projects (NHTSA, TULIP, TokenForge), the latest 3 posts, and links to the other pages.
  - Verify: Playwright checks for 3 featured cards with the correct titles, the résumé link above the fold on a mobile viewport, and 0 axe violations.
  - Files: `src/pages/index.astro`, `src/components/Hero.astro`

### Checkpoint B: home, projects, writing complete on preview; Het reviews copy 🧑

## Phase 3: Remaining pages (target Dec 16–17)

- [x] **T10: Publications content + /research** (S). Done 2026-12-13: 4 entries; the Parkinson's abstract has no preliminary results. **Figure left out:** the pipeline diagram from the live site contains a 2D/3D results table, so it waits for Het's decision.
  - Acceptance: 4 entries, newest first. Het's name is highlighted with `<strong>` rather than color alone. Each entry shows status, venue, year and a DOI/link where one exists. The abstract is in `<details>`. The Parkinson's figure goes through `astro:assets` with alt text. The Parkinson's abstract omits the preliminary results (50% / 31%), and a test asserts they are absent.
  - Verify: Playwright + axe. Image has width and height, and CLS < 0.05.
  - Files: `src/content/publications/*.md`, `src/components/PublicationEntry.astro`, `src/pages/research.astro`, `src/assets/research/*`
- [x] **T11: Experience/honors content + /experience + /about** (M). Done 2026-12-13: current role first. The Think Lab bullets have no results. The portrait goes through astro:assets (WebP, 240/480w).
  - Acceptance: 4 roles in reverse chronological order, with semantic `<time>` elements. Education and honors are included. `/about` has the bio and an optimized portrait (AVIF/WebP, with alt text).
  - Verify: Playwright + axe on both routes.
  - Files: `src/content/experience/*.md`, `src/content/honors.yaml`, `src/components/ExperienceItem.astro`, `src/pages/experience.astro`, `src/pages/about.astro`
- [x] **T12: /contact** (S). Done 2026-12-13: copy buttons appear only with JS and the Clipboard API, and announce via a polite live region.
  - Acceptance: mailto, LinkedIn, GitHub and Medium links plus the résumé download, with no phone. Copy buttons render only with JS and announce "Copied" via `aria-live`.
  - Verify: Playwright with JS off (no copy buttons, links work) and JS on (the button copies and announces). axe shows 0 violations.
  - Files: `src/pages/contact.astro`, `src/components/CopyButton.astro`

### Checkpoint C: all 8 routes complete with real content 🧑

## Phase 4: Quality gates (target Dec 18)

- [ ] **T13: SEO + headers** (S)
  - Acceptance: a unique title and description per page, canonical URL, OG/Twitter tags, a 1200×630 OG image, `@astrojs/sitemap`, `robots.txt`. `_headers` sets long-cache immutable for hashed assets and fonts, plus CSP, `X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy`. The CSP must allow the two inline scripts (the theme early-apply in Base.astro and the bundled toggle) by sha256 hash, not with `unsafe-inline`. Replace the placeholder inline `style` on index.astro in T9.
  - Verify: html-validate passes on `dist/`. A test asserts unique titles. The OG card previews in a validator after deploy.
  - Files: `src/layouts/Base.astro`, `public/robots.txt`, `public/_headers`, `public/og.png`, `astro.config.mjs`
- [ ] **T14: Full e2e + accessibility + privacy suite** (M)
  - Acceptance: every route returns 200 and has 1 `<h1>`. axe shows 0 violations on every route in both color schemes. Keyboard tab-order and focus-visible checks pass. JS-off render works. Internal link check passes. A scan of every `dist/**/*.html` and `resume.pdf` finds no phone pattern.
  - Verify: `npm run test:e2e` is green on Chromium and mobile WebKit.
  - Files: `tests/e2e/*.spec.ts`
- [ ] **T15: Lighthouse CI budgets + perf fixes** (S/M)
  - Acceptance: `lighthouserc.json` asserts the spec budgets (Performance ≥ 95; A11y, BP and SEO = 100; LCP < 1.8s; CLS < 0.05; TBT < 50ms; ≤ 120 KB; JS ≤ 5 KB). All routes pass.
  - Verify: `npm run lhci` passes in CI.
  - Files: `lighthouserc.json`, `.github/workflows/ci.yml`, plus any perf fixes
- [ ] **T16: Daily rebuild cron** (XS). 🧑 Het adds the `CF_PAGES_DEPLOY_HOOK` secret.
  - Acceptance: `daily-rebuild.yml` runs on `0 11 * * *` and `workflow_dispatch` and POSTs the hook. It fails loudly if the secret is missing.
  - Verify: a manual `workflow_dispatch` run triggers a Pages deployment.
  - Files: `.github/workflows/daily-rebuild.yml`

### Checkpoint D: all spec success criteria met on pages.dev; Het approves for launch 🧑

## Phase 5: Launch (target Dec 19–20, hard stop Dec 21)

- [ ] **T17: Launch prep** (XS)
  - Acceptance: gitleaks is clean. The DNS record inventory has been re-checked at Porkbun (on 2026-12-13 there were no MX/TXT records; only the hosting A/AAAA records, which are replaced).
  - Verify: checklist reviewed with Het.
- [ ] **T18: Domain cutover** 🧑 (Het performs; Claude gives step-by-step guidance)
  - Acceptance: hetapatel.com zone is on a free Cloudflare account with MX/TXT copied. Nameservers are switched at Porkbun. `hetapatel.com` and `www` are added as Pages custom domains, with `www` redirecting 301 to the apex.
  - Verify: `curl -I https://hetapatel.com` shows Cloudflare and 200, `https://www.hetapatel.com` returns a 301 to the apex, and no MX exists, so no mail test is needed.
- [ ] **T19: Post-launch verification** (XS)
  - Acceptance: Lighthouse and axe re-run against production. The next cron rebuild succeeds. Porkbun Static Hosting auto-renew is confirmed off (Het).
  - Verify: results recorded here.
