# Design tokens: Mockup A ("Terminal session"), chosen 2026-12-13

Source of truth for `src/styles/global.css` in T3.

## Color

| Token | Dark (default) | Light | Use |
|---|---|---|---|
| `--bg` | `#0f1115` | `#f7f6f2` | Page background |
| `--surface` | `#161a20` | `#ffffff` | Cards, menus |
| `--border` | `#2a303a` | `#d9d6cc` | Borders, dividers (decorative only) |
| `--fg` | `#e6e6e3` | `#1a1a1a` | Body text, headings |
| `--muted` | `#a3a9b3` | `#55595f` | Metadata, dates, tags |
| `--accent` | `#ffb454` | `#8a5300` | Links, role line, primary button fill |
| `--ok` | `#7fd88f` | `#1f7a35` | Results, availability dot, prompt `$` |

Every text token is ≥ 4.5:1 on both `--bg` and `--surface` in its theme. Button text (`--bg` on `--accent`): 10.7:1 dark, 5.9:1 light.

## Type

- Mono (headings, nav, UI, tags, metadata): JetBrains Mono, self-hosted subset woff2, with `ui-monospace` fallback.
- Body: system UI sans, 1rem / 1.6. Lede 1.075rem.
- h1: `clamp(2.4rem, 8vw, 4.75rem)` / 1.05, weight 700, tracking -0.03em.
- h2: 1.25rem mono 600, prefixed by a decorative `$ ` (aria-hidden).

## Layout and motion

- Container max 72rem, side padding 1.25rem. Single column below about 600px.
- Hero: a short decorative `$ whoami` prompt (aria-hidden). The name (`<h1>`) and role are plain text in the HTML, readable immediately with no JS and no typing effect.
- Cursor blink is the only animation. Under `prefers-reduced-motion: reduce`, a global rule sets every animation and transition to none, and the cursor shows solid.
- Verified at 375px in both themes with no horizontal overflow (`screenshots/`).
