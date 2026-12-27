# Mora — Patch Notes History

Running history of committed + pushed changes, newest first. Maintained
from 26 Dec 2026 (user direction): every approved commit/push updates
this file in the same batch — dated entry, short commit hashes, and
core / TEST / docs kept separate. Entries are written when work is
pushed; work in progress sits under **Unreleased** below until then.

## 2026-12-27 — pushed (`60f312d`)

- **core:** `60f312d` feat: unify tab chrome and add In Progress Stop
  reading — measured header/dock geometry across Home/Shelf/Ritual/
  Profile/Settings/Patch Notes (393×852 + desktop) and aligned every
  tab screen to the Home/Ritual Mobile D reference (`header.top`):
  theme button 30px top / 20px side everywhere (Shelf mobile head
  padding-top 22px→30px; profile `.pd-head` 16px→30px + safe-area),
  dock bottom inset 22px everywhere (profile `.pd-dock` 14px→22px =
  DockNav). Shelf mobile geometry otherwise unchanged (fan/pane
  positions identical; header controls bottom now 74px). Desk-page
  Back button removed on the mobile standalone (desktop embedded
  never had one) — Back now appears only on Settings and Patch
  Notes, theme-only right-aligned header on the desk. In Progress
  header aligned to the shared `.app-head` (Reader/Detail) 26px top
  inset on both shells (was a 14px override; side insets already
  matched). Long-press menu gains a third option, red **Stop
  reading** (prohibition icon; existing menu danger pair `#d92d20`
  light / `#ff7a6e` dark shared with Clear annotations): removes the
  book from the In Progress canvas — mini + full progress and any
  finish cleared, new `MoraState.readingStopped` flag hides it while
  progress stays 0, and beginning the book again (progress > 0)
  brings the card back automatically; annotations and stamina
  history untouched, book stays on shelf/Home. `InProgress` receives
  `setState` from App. Retail 27 Dec Fixes extended in the same
  commit (Stop reading + steady chrome/desk Back removal). Verified:
  geometry identical across tab screens (mobile + desktop), synthetic
  600ms holds on both shells (menu opens, stop removes + persists,
  re-begin restores), core build + lint clean. Auto-deploys.
- **docs:** this pushed-entry conversion; `AGENTS.md` Shelf metrics
  updated for the unified 30px header inset (controls bottom 74px,
  headroom ~92px at 393×852).

## 2026-12-27 — pushed (`7c412eb`, `ab6c621`)

- **core:** `7c412eb` feat: Reading Desk profile, Settings and in-app
  Patch Notes — `/profile` renders the desk (standalone on mobile,
  embedded in the desktop dashboard shell); `/profile/settings` and
  nested `/profile/settings/patch-notes` are history-pushed sub-pages
  (in-app Back and browser/phone gesture return one level; cold
  deep-link Back falls back a level instead of exiting). New
  `AvatarHero.tsx` (MaterialShapes Pill/Cookie/Ghost/Pixel/Bun geometry
  + shared hero and exact Settings preview replica), `ProfileDesk.tsx`,
  `ProfileSettings.tsx`, `PatchNotes.tsx`, `styles/profile-desk.css`,
  `styles/patch-notes.css`. Prefs persisted in `MoraState`:
  `avatarFrame` (Pill default), `cardShadow` (Standard default,
  app-wide live on desk cards, graphite stat pills/gear, avatar, and
  Settings + Patch Notes panels), `reminderOn` (off; scheduling is
  future-trigger). Stitch V3-A1 adapted under Mora rules with V2 baked
  (graphite-glass fills on Desk Mat/postcard/notebook, centre pill
  removed, Medium renamed Standard in UI); Still Water Cabin
  substituted for the TEST-only Paper Boats artwork. Graphite glass
  tokenized (`--graphite-glass-bg`/`--graphite-glass-border` for dark
  graphite surfaces; `--light-graphite-glass-*` pair for the sticky
  note — 32 token vars total; TEST desk + core `.shx-genre` consume
  them, computed values verified unchanged). Profile halo sourced
  from `/avatar.webp` (standalone ambient wash + desktop dashboard
  halo, calmer tuning; embedded `.pd-root` transparency fixed so the
  halo shows through; halo/glow viewport-fixed while cards scroll;
  embedded hero 192px top clearance; mobile dot-paper layer removed
  for desktop consistency). Settings settled in the lab: shapes-only
  frame picker (blank thumbs + labels, Names variant removed),
  lens-token selected state (smoked light / white dark; blue `--focus`
  keyboard-only), Subtle/Standard shadows only, dark panels graphite
  glass, Desk ambience row removed (Desk Mat pill stays). Retail
  patch notes canonical copy lives in
  `core/src/content/retail-patch-notes.md` (grouped by release date
  back to the 13 Dec 2026 first build; intro copy user-worded 27 Dec;
  27 Dec section added at push — desk/Settings/Patch Notes now live,
  Coming soon now covers invite-only accounts + real reminders).
  Follow-up fixes same day: sub-pages and the desk reset scroll on
  open (previous page's offset otherwise carried in — Patch Notes
  opened halfway; desk inherited Settings' bottom on Back); embedded
  Settings/Patch Notes Back hugs the main area's left edge at the
  theme button's 24px right inset, vertically centred on it
  (Reader-style symmetric header); Shelf appearance Minimal enabled
  (Standard = V4 framed tiles / Minimal = V3 frameless tiles, both
  selectable + persisted — V3 CSS and `data-shelf-mode` plumbing
  pre-existed; the button was reserved-disabled until 27 Dec).
  Auto-deploys to production on push.
- **TEST:** `ab6c621` test: add Reading Desk, Patch Notes preview and
  design-review pack — `TEST/profile-desk.html` (Stitch V3-A1 rebuilt
  under Mora rules and iterated entirely in the lab: V2 toggle then
  baked defaults, shadow harness settled to Subtle/Standard, frame
  shapes ported from MaterialShapes at natural aspect with the
  shaped-frame drop-shadow fix, accessories row restored as Saved
  Notes, Settings reworked from a foot panel into its own gear-opened
  page), `TEST/patch-notes.html` preview rendering the core retail
  copy via `?raw` import (grouped-by-date layout, tight-group /
  generous-gap spacing tune, dark graphite panels),
  `TEST/design-review.html` NotebookLM/Gemini research pack (18 fresh
  production captures under `TEST/src/assets/design-review/`,
  `TEST/research-pack/` printed PDF + screen inventory); all
  registered in `TEST/vite.config.ts`. Existing `TEST/profile.html`
  mock-up untouched.
- **docs:** this pushed-entry conversion + the patch-notes process
  agreement in `AGENTS.md` (update this file and the retail copy in
  the same batch on every approved commit/push); `AGENTS.md`,
  `DESIGN.md` (token copy), `docs/DESIGN_REFERENCE.md` and
  `docs/FEATURE_PLAN.md` synced to the promoted desk/Settings/
  Patch Notes and the both-selectable shelf appearance.

## 2026-12-25 — pushed (`51bae13`, `2c3e7d6`)

- **core:** `51bae13` feat: subtle bottom shadow on In Progress cards —
  black contact+drop in light mode appended to `--glass-shadow`; soft
  white contact+drop (reduced alpha) in dark mode. Auto-deployed.
- **TEST:** `2c3e7d6` test: add In Progress shadow toggle preview —
  single desktop screen, No shadow / Visible shadow toggle + theme
  toggle (`TEST/shadow-compare.html`), matching preview values in
  `TEST/src/in-progress.css`, registered in `TEST/vite.config.ts`.

## 2026-12-24 — pushed (`6fabf1b`, `0eee99e`, `873111e`, `0c516db`, `b86e96e`)

- **core:** `b86e96e` feat: promote In Progress screen from TEST V1
  (canvas, routing, origin-aware Back; mobile pan/zoom, desktop fixed
  composition).
- **core:** `6fabf1b` fix: In Progress 600ms long-press and desktop tap.
- **core:** `0eee99e` feat: Bookstore search, Trending, Categories
  section and fixed ambient — search above banner, Trending (2 rows) +
  remaining catalogue (3 real stories + 47 placeholder cards),
  Categories title grouped with genre tiles, Detail Back restores the
  Bookstore tab, desktop Shelf ambient viewport-fixed, My Shelf
  collection renamed to My Notes. Auto-deployed.
- **TEST:** `873111e` test: add Bookstore 2 and profile mock-ups —
  Bookstore 2 lab page + 50 thumbnail cuts (source design for the
  production carry-over), invite-only magic-link Profile mock-up
  (`TEST/profile.html`, TEST-only, revisit later).
- **docs:** `0c516db` docs: log invite-only profile decisions and URL
  rule — `AGENTS.md` check-URL rule; `FEATURE_PLAN.md` §4/§7 profile,
  auth/database, and book-sourcing decisions.

Earlier history: see `git log` (e.g. `de6a112` 2026-12-23 AGENTS.md
entry point).

## Entry template (copy for each push)

```
## YYYY-MM-DD — pushed (`<hash>[, <hash>…]`)

- **core:** `<hash>` <type>: <summary> — user-visible effect.
- **TEST:** `<hash>` test: <summary> (lab only, not deployed).
- **docs:** `<hash>` docs: <summary>.
- Verified: <builds/captures/checks>. Deployed: production URL state.
```
