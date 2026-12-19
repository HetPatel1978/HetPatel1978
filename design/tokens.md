# Design tokens: "Academic", approved 2026-12-18

Source of truth for `src/styles/global.css`. Replaces "Encyclopedia" (same day, below).
Layout after rishichaitanya.com; writing after karpathy.ai. Light only: no dark theme and no
theme toggle on any device (Het, 2026-12-18).

Layout: a top bar (cap and name left; pages and Résumé right; Menu below 900px). Then two
columns, max 1000px: a sticky profile column (round 190px portrait, name, "M.S. in AI @ Penn
State", icon links for location, email, résumé, LinkedIn, GitHub, Medium) and the main column.
On phones the profile shrinks to a row above the page. A light grey footer band.

Home, in order: a first-person bio and an open-to-work line with email and résumé, then
News (dated bullets), Experience & Education (a karpathy.ai-style year timeline, written as
"I was…"), Projects and Publications (bold title, body, italic meta, [bracketed] links),
Honors & Awards, Writing.

| Token | Value |
| --- | --- |
| --bg | #ffffff |
| --surface (footer, boxes) | #f6f7f8 |
| --line / --line-strong | #e3e5e8 / #c9cdd2 |
| --fg / --muted | #111111 / #555b61 |
| --accent (links) | #1a66d2 |
| --ok (current role dot, status) | #0f7a3d |

Type: system sans everywhere, 17px body, bold headings (h2 1.3rem over a thin rule). Links are
blue, underlined inside sentences.

---

# Design tokens: "Encyclopedia", approved 2026-12-18

Source of truth for `src/styles/global.css`. Replaces "Calm demos" (kept below for history).
Reference mockup: `design/wiki/home.html`. Influences: an encyclopedia article layout and
karpathy.ai (timeline, publication entries). No third-party logos, names or wordmarks.

Direction: the home page reads as an article about Het. Serif page titles and section headings
over a thin rule, system sans body text, plain blue links (underlined inside sentences), a
right-hand infobox with the portrait and contact links, a contents box, a career timeline and
citation-style publications. A top bar keeps the résumé, email, LinkedIn and GitHub one click
away on every page; a left menu lists the pages (folded into Menu below 900px).

| Token | Light | Dark |
| --- | --- | --- |
| --bg | #ffffff | #101418 |
| --surface (boxes) | #f8f9fa | #1b1f23 |
| --box-head | #eaecf0 | #27292d |
| --line / --line-strong | #c8ccd1 / #a2a9b1 | #3a3f44 / #54595d |
| --fg / --muted | #202122 / #54595d | #eaecf0 / #a2a9b1 |
| --accent (links, main button) | #3366cc | #88a3e8 |
| --ok (open to work, venues) | #0f7a63 | #4fbf9f |

Type: `--serif` Linux Libertine / Georgia for h1 and h2 (weight 400); `--sans` system UI for
everything else. No web fonts are loaded except Geist Mono for small code-like labels.
Corners are 2px; no shadows; no scroll reveals.

---

# Design tokens: "Calm demos" (home mockup 7), approved 2026-12-14

Source of truth for `src/styles/global.css`. Replaces Mockup A ("Terminal session").
Reference mockup: `design/redesign/home-7-calm.html`.

Direction: a calm white page, soft grey cards with no borders, big tight grotesk headings,
a serif name, and small "sticker" pills (dark outline plus a hard 2px bottom shadow) for
navigation and buttons. Visuals come from live-looking demos and SVG diagrams, not photos.

## Color

Light is the default. Dark comes from `prefers-color-scheme: dark` with no JS, and the
optional JS toggle sets `[data-theme]` to override either way.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#ffffff` | `#0e0e10` | Page background |
| `--surface` | `#f3f3f1` | `#17171a` | Cards, demo stages, menus |
| `--inset` | `#ffffff` | `#0e0e10` | Wells inside a card (diagrams, tags) |
| `--line` | `#e6e5e0` | `#26262b` | Dividers (decorative) |
| `--line-strong` | `#c4c2bb` | `#3a3a42` | Diagram strokes, dashed outlines |
| `--fg` | `#111113` | `#f2f2f3` | Text, sticker outlines |
| `--muted` | `#5c5c63` | `#a0a0a8` | Secondary text, metadata |
| `--soft` | `#64646b` | `#8f8f98` | Muted second clause in headings, labels |
| `--accent` | `#2343d1` | `#93a6ff` | Links on hover, statement pill, diagram focus |
| `--on-accent` | `#ffffff` | `#0c0c0e` | Text on accent |
| `--ok` / `--ok-bg` | `#18703c` / `#e3f4e8` | `#63d695` / `#163021` | Results, "above bar", availability dot |
| `--hot` / `--hot-bg` | `#b03a0a` / `#fdece3` | `#fb9b5c` / `#3a2014` | "In progress" badge, "below bar" |

Contrast (computed, WCAG 2.x), on `--bg` / `--surface`:

| Text token | Light | Dark |
|---|---|---|
| `--fg` | 18.9 / 17.0 | 17.2 / 16.0 |
| `--muted` | 6.6 / 6.0 | 7.4 / 6.9 |
| `--soft` | 5.9 / 5.3 | 6.0 / 5.6 |
| `--accent` | 7.5 / 6.8 | 8.4 / 7.8 |
| `--ok` | 6.1 / 5.5 | 10.6 / 9.9 |
| `--hot` | 6.1 / 5.5 | 9.1 / 8.5 |

Pairs: `--on-accent` on `--accent` 7.5 light, 8.5 dark. `--ok` on `--ok-bg` 5.4 / 7.8.
`--hot` on `--hot-bg` 5.3 / 7.1. Status is never shown by color alone: every badge has text.

## Type

Self-hosted woff2 (latin subset, OFL, licenses in `public/fonts/`), `font-display: optional`
so a late font never shifts the layout. Geist and Instrument Serif are preloaded.

- Sans (UI, body, headings): Geist variable, 29 KB.
- Serif (the name, post titles): Instrument Serif 400, 21 KB.
- Mono (labels, metadata, demo chrome): Geist Mono variable, 23 KB.

Scale (rem; 1rem = 16px). Nothing on the page is smaller than 12px.

| Token | Size | Use |
|---|---|---|
| `--text-xs` | 0.75 | Mono labels, tags, metadata |
| `--text-sm` | 0.875 | Nav, buttons, small print |
| `--text-base` | 1 | Body (line-height 1.6) |
| `--text-lg` | 1.125 | Lede, intros |
| `--text-xl` | 1.25 | Card titles (h3) |
| `--text-2xl` | 1.5 | Demo card titles, page section titles |
| `--display-name` | clamp(2rem, 3.4vw, 3rem) | Serif name on home (h1) |
| `--display-2` | clamp(2.25rem, 4vw, 4rem) | Section headings (h2), inner page h1 |
| `--display-1` | clamp(2.5rem, 5.6vw, 6rem) | Home statement |

Headings: Geist 700, line-height 1.02 to 1.25, tracking -0.04em for display sizes and
-0.025em for titles. A heading's optional second clause uses `--soft`.

## Space, layout, shape

- Spacing scale (4/8 rhythm): `--space-1` 0.25rem, `-2` 0.5, `-3` 0.75, `-4` 1, `-5` 1.5,
  `-6` 2, `-7` 3, `-8` 4, `-9` 6, `-10` 8.
- Section rhythm: `--section` clamp(4rem, 9vw, 8rem) between sections; section heading to
  content `--space-7` to `--space-8`.
- Container: max 1480px, centered, gutter clamp(1.5rem, 5vw, 5rem). Reading text max 42rem.
- Grids: two cards per row on desktop (one wide feature card first where it helps), one
  column below 760px. Three post cards per row above 1100px.
- Radius: `--r` 26px for cards, 18px for wells inside cards, 14px for demo windows,
  999px for pills.
- Shadows: none on cards at rest. Demo windows get one soft drop shadow. Hover lift uses
  `--lift`. Stickers use `0 2px 0 var(--fg)`.
- Touch targets ≥ 44×44px for links and buttons; small inline controls (citation chips,
  v1/v2) extend their hit area to at least 24px with padding.

## Figures

Every diagram and image uses one look, in both themes:

- Frame: `--surface` with radius `--r` and padding 12 to 24px. A card is the frame for the
  diagram inside it; a standalone image uses `.frame`.
- Diagram well: `--inset` (white in light, near-black in dark), radius `--r-well`, padding 24
  to 48px (16px on phones). Photos sit directly in the frame with radius `--r-well`.
- Diagram drawing: SVG with no fixed colors, only tokens: boxes `--surface` with a
  `--line-strong` stroke, the key step filled `--accent` with `--on-accent` text, outputs
  outlined in `--accent`, arrows `--muted`. Text is Geist 14px; small caps labels are Geist
  Mono 10px. They follow the theme automatically.
- Under 600px each diagram swaps to a narrow stacked layout (260 units wide, labels 12px,
  text 14px), so labels stay at least about 10px on a 320px phone instead of shrinking to 5px.
- Raster screenshots and old figures are redrawn as SVG in this style rather than embedded.

## Motion

Tokens: `--ease` cubic-bezier(.2, .8, .2, 1); `--dur-1` 150ms (color), `--dur-2` 250ms
(hover, press), `--dur-3` 500ms (reveal).

- Reveal: elements marked `.reveal` fade in and rise 16px once their top edge passes 90% of the viewport, staggered
  80ms. Only when JS ran (`html.js`), so without JS everything is simply visible.
- Home numbers count up once (1.2s, ease-out) when they scroll into view. The final value is in
  the HTML, so without JS or with reduced motion they are simply shown; screen readers always
  get the final value. Diagrams draw their boxes and arrows in once.
- Hover (pointer devices only): cards lift 4px with `--lift`; buttons and pills lift 2px
  and their sticker shadow grows; press drops 1px.
- `prefers-reduced-motion: reduce` turns off every animation and transition site-wide and
  shows all revealed content and finished demo states immediately.

## Budgets (unchanged from SPEC.md)

Per page: HTML + CSS + JS + fonts ≤ 120 KB transferred (gzip), JS ≤ 5 KB. No JS framework.
