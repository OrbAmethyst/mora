# Mora — screen inventory for design assessment (26 Dec 2026)

Upload with: `mora-design-review-pack.pdf` (printed from `TEST/design-review.html`)
and `DESIGN.md` (repo root: full design spec + all token values).
Production app: https://morareading.vercel.app/

## Routes captured (fresh captures, desktop 1440×900 / mobile 393×852)

| Screen | Route | Desktop | Mobile | Dark captures |
|---|---|---|---|---|
| Home | `/home` | light + dark | light | desktop |
| My Shelf | `/shelf` (fan hero → `/in-progress`) | light | light + dark | mobile |
| Bookstore | `/shelf` → Bookstore tab | light + dark | light | desktop |
| Detail | `/story/first-light-on-the-timberline` | light | light | — (tokens shared) |
| Reader (full) | `/read/first-light-on-the-timberline?version=full` | light + dark | light + dark | both |
| In Progress | `/in-progress` | light + dark | light | desktop |

Dark is representative: same glass/ambient token system in both themes
(light: white glass fills; dark: graphite/white-lens inversion per spec §3).

## What stills cannot show (spec states the values)

- Motion: pager settle, segmented lens stretch (tethered to pager progress),
  card press springs (`--spring`), halo crossfades.
- Gestures: mobile Shelf swipe between My Shelf/Bookstore, In Progress
  pan/pinch-zoom, 600ms long-press note/emoji menu, carousel swipe.
- Live backdrop blur performance; stills show the frosted result.
- Reduced-motion (snap) and reduced-transparency (solid fills) fallbacks.

## Intentional exceptions / known gaps (already logged upstream)

- Home artwork cards: masked gradient rim ring — approved exception to
  “no rim ring on controls”.
- Shelf collection glass: saturate(215%) vs regular 210% (minor drift).
- A few focus rings hardcode blue instead of the `--focus` token.
- Home carousel dots are small visual tap targets (known cleanup).
- `/ritual` and `/profile` are placeholders in production; a profile
  concept exists only as a TEST mock-up and is intentionally not captured.
- Bookstore catalogue: 3 real stories + 47 placeholder cards (tap → toast).

## Suggested NotebookLM prompts

See the prompts section at the end of the PDF pack (Liquid Glass
compliance, hierarchy/typography, dark-mode parity, HIG-from-stills,
strongest decisions + top-3 fixes with screen/rule citations).
