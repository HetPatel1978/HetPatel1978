# Implementation Plan: hetapatel.com Portfolio — V1

Source spec: [SPEC.md](../SPEC.md) (approved 2026-12-13)
Task list: [tasks/todo.md](todo.md)

## Overview

Build a static Astro site with 7 pages plus a 404 and a dark-first terminal design, hosted free on Cloudflare Pages. Medium posts are fetched at build time with a daily rebuild. A redacted résumé is served at `/resume.pdf`. Accessibility and performance budgets are enforced in CI. Hard date: the new site serves hetapatel.com before the Porkbun hosting trial ends on **2026-12-21**.

## Architecture Decisions

- **Static Astro, zero JS by default.** Only two scripts ship, both as progressive enhancements: the theme toggle and copy-to-clipboard buttons. They meet the ≤ 5 KB JS budget, and every page works with JS off.
- **Theme in CSS.** `prefers-color-scheme` sets the default palette. The toggle only adds a `data-theme` override, and it is `hidden` until JS enhances it.
- **No-JS mobile nav** using `<details>/<summary>`. This avoids JS in the critical path.
- **Content collections with Zod schemas.** Content mistakes (a missing summary, a bad date) fail `astro check` instead of rendering broken cards. `featured: true` drives the home page.
- **Medium fetched in `lib/medium.ts` as pure functions.** The parse and normalize step is separate from the network call, so it can be unit-tested against fixtures. A committed `medium-cache.json` is the fallback, so a feed outage never fails a build.
- **Daily freshness:** a GitHub Actions cron POSTs the Cloudflare Pages deploy hook. Pages also rebuilds on push.
- **Résumé:** redacted with true text removal (PyMuPDF `apply_redactions`, or a re-export from source if Het provides one). A test greps the extracted PDF text and every built page for the phone number.
- **Deploy to the `*.pages.dev` preview early (after Phase 1).** This de-risks hosting and the cron before content work. The domain cutover happens last, so the old site stays live until the new one is verified.

## Dependency Graph

```
T1 scaffold + tooling ─┬─ T2 mockups (gate: Het approves)
                       │        │
                       │        └─ T3 tokens + Base layout + nav + theme + 404
                       │                 │
                       │                 ├─ T4 GitHub + Cloudflare Pages preview + CI (needs Het)
                       │                 │
                       ├─ T5 résumé redaction ──────────────┐
                       ├─ T6 content schemas + site.ts       │
                       │        ├─ T7 project content + /projects
                       │        │        └─ T9 home (featured 3, CTA) ◄── T8 (latest posts)
                       │        ├─ T10 publications + /research
                       │        ├─ T11 experience/honors + /experience + /about
                       │        └─ T12 /contact
                       └─ T8 medium lib + /writing
T13 SEO/meta/OG/sitemap/headers ─ T14 e2e + axe + no-JS + phone checks ─ T15 Lighthouse CI + perf
T16 daily cron ─ T17 launch prep ─ T18 DNS cutover (Het) ─ T19 post-launch verify
```

## Schedule against the 2026-12-21 deadline

| Day | Target |
|---|---|
| Dec 13–14 | Phase 1 (T1–T4): mockups approved, skeleton live on pages.dev |
| Dec 15–17 | Phase 2–3 (T5–T12): all pages with real content |
| Dec 18 | Phase 4 (T13–T16): quality gates green |
| Dec 19 | T17–T18: Het approves preview, cutover |
| Dec 20 | T19: verify. One day of buffer before the trial ends. |

If the timeline slips, the fallback is that Het extends Porkbun hosting by renewing ($30/yr) or the trial's toggle, and the old site keeps serving. Nothing changes at Porkbun until T18.

## Parallelization

- T2 (mockups) can run alongside T1.
- After T6, tasks T7, T10, T11 and T12 are independent page slices and could be built in parallel. T8 is independent of all of them.
- T13–T15 are sequential because each needs the full set of pages.

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Apex domain on Cloudflare Pages needs the zone on Cloudflare, so the nameservers must move. | High | Het adds the site to a free Cloudflare account, copies any MX/TXT records first (open question 3), then switches the NS at Porkbun. Keep the TTL low, and roll back by restoring the Porkbun NS. |
| Porkbun trial ends Dec 21, so there is a hard deadline. | High | Preview goes live early (T4), the schedule has a day of buffer, and the renewal fallback is above. |
| Medium blocks or rate-limits the CI fetch (Cloudflare build IPs). | Med | Cache fallback (T8). Fetch with a normal User-Agent and a timeout. Build never fails on it. |
| PDF "redaction" leaves the phone in the text layer. | High (privacy) | Use true redaction and verify the extracted text in a test (T5, T14). |
| Terminal aesthetic hurts readability or contrast. | Med | Sans body text, an AA-contrast check in both themes with axe, and mockup sign-off (T2). |
| Public repo leaks something. | High | `.gitignore` for `.env*`, gitleaks pre-launch and in CI, deploy hook only in Actions secrets, and the full git history is scanned before the first push. |
| NHTSA has no results yet. | Low | "In progress" badge, no result line. Add the result later as a content-only change. |

## Open Questions

None. (Resolved: the /research abstract omits the preliminary results.)

Resolved 2026-12-13: NHTSA has no results yet (in-progress badge, date 2026-10). The embedded résumé is the latest. Contact email is hetp2030@gmail.com. No MX/TXT records exist, so the NS move has no email risk.
