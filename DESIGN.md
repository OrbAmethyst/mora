# Mora — Design Reference

> Single portable copy (`DESIGN.md`, repo root) generated 20 Dec 2026 for use
> in other AI tools and fresh sessions. Content is the full design spec from
> `docs/DESIGN_REFERENCE.md` plus the complete token values from
> `core/src/styles/tokens.css` (§4 Tokens, at the end). The repo originals
> are unchanged and remain canonical — if this file, the spec, and code
> disagree, code wins, then the spec. To get ideas from another AI tool:
> paste this whole file and ask for variants that honour the spec.

Last verified against code: 21 Dec 2026 (Shelf/floating UI/spacing notes updated 21 Dec 2026). If this doc and code disagree, code wins — then update this doc.

## 0.1 New-session brief (added 15 Dec 2026, commit `5ca0d85`) — read this first

Current shipped state (production = `main` on GitHub → Vercel `morareading.vercel.app`, rootDirectory `core`):
- Routes: `/` Welcome (variant E, Open → `/home`; no `/welcome` route) · `/home` desktop = dashboard (96px rail variant A immersive liquid glass + centred carousel), mobile = Mobile D unchanged · `/shelf` = approved V4 Shelf on both shells (desktop inside the dashboard rail; mobile Mobile D phone frame + floating header/dock; V3 kept reserved via `MoraState.shelfMode` for a future appearance toggle) · `/ritual`, `/profile` = desktop: inside the dashboard shell (rail stays, selected icon changes, in-progress placeholder in main column); mobile: phone-frame placeholders · `/story/:slug`, `/read/:slug(?version=full)`. Unknown path/bad slug silently replaces to `/home`.
- Mobile dock: Home circle + glass group Shelf/Ritual/**avatar** (placement E, approved from TEST `mobile-avatar.html`) → `/profile`; selected avatar = 2px inset ring overlay. Mobile `/profile` centre icon is the avatar photo (56px), not a glyph.
- Halo at full strength on dashboard shell screens (home/ritual/profile placeholders included); Shelf paints its own Paper Boats ambient (V4); Detail full blurred wash; Reader ambient faint by design + header wash. Welcome dark-mode halo = cover5 (Night Ferry boats) 320px derivative melted at blur 56px disc / 48px wash (accent colour only); light mode halo = Timberline cover.
- Dashboard Begin CTA: dark smoked primary in light theme (white text), light lens in dark — same polarity as Detail/Reader primaries.
- Welcome fan cards: hover-lift on fine pointers only (`@media (hover:hover)`); tap toggle on touch (tap again/outside lowers). Cards are showcase only — no navigation.
- Avatar is preloaded from `index.html` head (`fetchpriority=high`) at stable path `/avatar.webp` (`core/public/`; immutable cache — rename file if the avatar image ever changes). All avatar instances use `fetchPriority="high"` + async decoding.
- Theme default is light (`core/src/lib/stamina.ts:55`); choice persists per-origin in `localStorage mora-v1` (`store.ts`) — a phone starting dark means dark was toggled/saved there before, not an OS-theme default.
- Home icon path redrawn symmetric in `DashboardHome.tsx` + `components/icons.tsx` (old bottom geometry rendered a leaning house).
- Artwork: Asset covers mapped in place (Timberline=cover3, Wet Clay=cover6, Still=cover4; welcome-only Letters=cover2, Night Ferry=cover5); logos 256px WebP. Old Desktop C + `desktop-c.css` deleted.
- **Single-source tokens (15 Dec 2026; shipped in the 21 Dec 2026 V4 snapshot):** `core/src/styles/tokens.css` is the only definition site for shared themed values (light on `:root`, dark on `[data-theme="dark"]`); core sheets (`index.css`, `phone-d.css`, `dashboard-home.css`, `welcome.css`, `shelf.css`) and TEST living lab sheets (`index.css`, `mobile-avatar-base.css`, `home-dash.css`, `home-variants.css`, `navbar.css`, `shelf.css`, `ritual.css` via `@import`; TEST vite `fs.allow` covers `../`) consume it. `--glass-brd` renamed `--glass-border` (core + navbar); shelf/ritual `--label2` renamed `--p-label2`. Intentional local exceptions stay in sheets: dash/welcome `--ink`/`--ink2`/`--begin-*` (surface ink + CTA polarity), component-locals (`--fan`, `--glow`, `--rot/--peek`, `--logo-scale`), and frozen TEST experiments (`detail.css`, `gate.css`, `desktop.css`, `versions/*`). TEST `index.css` light glass aligned `.72`→`.62` (core/§3 canonical). Verified: core + TEST builds pass; 12 CDP captures (light/dark, desktop/mobile, core + TEST) show glass blur computing everywhere — `core/screenshots/tokens-check/`, `TEST/screenshots/tokens-*`. Committed and pushed to `main` → Vercel production (21 Dec 2026).

Standing rules:
- Experiments/tests go in `TEST/` only; never wire into `core/` until explicitly approved. Changes stay local/uncommitted until the user says commit/push. Any URL shown to the user goes on its own plain line.
- **Minifier trap:** declare standard `backdrop-filter` only in source — a `-webkit-` twin makes the minifier drop the standard declaration (Chrome then computes blur `none`).
- `phone-d.css` has unscoped `.fan-stage{width:280px}` — dashboard sheet pins it to 100% under `.dash-root`; do not "fix" it in phone-d.css (mobile depends on it).
- Headless Chrome verification must run with GPU enabled or computed `backdropFilter` falsely reads `none`.

Open items (worked 15 Dec 2026, committed in the 21 Dec 2026 V4 snapshot): DB/S3 → plan in `docs/FEATURE_PLAN.md` (verified feature inventory vs. industry reader baseline, gap priorities, backend triggers; no backend until a trigger fires). Shelf/Ritual contents → designed in TEST lab first: `TEST/shelf.html` (Bookstore⇄Shelf toggle; A List+segmented, B cover grid & plank, C collections) and `TEST/ritual.html` (A Ladder restyle of parked Progress, B guided Flow Settle→Read→Reflect, C Calendar/streaks/history); screenshots in `TEST/screenshots/shelf-*.png` + `ritual-*.png`; **Shelf V4 picked/promoted 21 Dec 2026; Ritual placeholder remains**. Shelf state-model change flagged in FEATURE_PLAN §3.1 (explicit saved set replaces `shelfRemoved` default-on). Profile → discussion only (three concepts + open questions in FEATURE_PLAN §4; no build). Safari sweep partially run 15 Dec 2026 then **deferred by user** (user spot-checked, works; will re-run later): both grants enabled (JS-from-Apple-Events + Allow remote automation); safaridriver session creation still times out at 30s despite grants, so the sweep ran via JavaScript-from-Apple-Events (AppleScript `do JavaScript` on a dedicated sweep window + screencapture; activate-before-capture required, occluded windows stall nav/captures). 18/40 combos verified clean in Safari 27.2 (desktop light 9 routes, desktop dark 8, mobile light welcome): `backdrop-filter` computes `blur(20px) saturate(2.1) brightness(1.04)` on glass, no h-overflow/broken images/invisible headings, unknown route → `/home`; captures in `core/screenshots/safari-sweep/` (valid 18 only). Remaining for a future sweep: desktop-light unknown, desktop-dark welcome/home, mobile-light home→unknown, all mobile-dark. Native KMP **deferred entirely by user decision 15 Dec 2026** (no toolchain install). `TEST/` lab + `Asset/` sources are committed in the 21 Dec 2026 V4 snapshot (cleanup deferred by user).
**Variant naming warning:** "Mobile A/B/C/D" and "Desktop A/B/C/D" are two separate series.
Desktop C ≠ Mobile C. Desktop build is locked to **Desktop C**. Mobile build is locked to **Mobile D**.

## 0. Where things live

| Thing | Location |
|---|---|
| Core web MVP (earlier loop: Today/Reader/Completion/Library/Progress) | `core/` (Vite app) |
| Canonical logic (stamina engine, pure TS) | `core/src/lib/stamina.ts` — ports 1:1 to Kotlin `:shared` later |
| Variant lab (all mobile + desktop variants) | `TEST/` (own Vite stack) |
| Mobile variants sheet | `TEST/src/App.tsx` (Phones A–D in frames) |
| Mobile single-screen entry | `TEST/src/mobile.tsx` → `/mobile.html` |
| Desktop variants | `TEST/src/versions/Desktop{A,B,C,D}.tsx` + `Desktop{A,B,C,D}.css`, host `TEST/src/desktop.tsx` → `/desktop.html` (defaults to **C**) |
| Story data (both sets) | `TEST/src/data/stories.ts` |
| Original Stitch artwork + screens | `TEST/stitch-assets/` (see its README) |
| Figma core file | `O6yDwW1CfMxQBym6lnlwDI` ("Mora") — D light frame `5:2`, D dark frame `8:2` |
| Figma kit reference | iOS 27 Builder `nUf5LcN7jcPewLYFoOWub1` (community; duplicate before editing) |

## 1. Mobile build — Variant D (locked)

Base content = B set, navbar = reference floating cluster. Light theme default, per-phone
theme toggle (top-right glass circle, sun in dark / moon in light).

- **Canvas:** fills device width edge-to-edge (no side gaps/cropping), whole page scrolls
  vertically as one page; **no horizontal scroll** (carousel keeps `touch-action: pan-y`).
- **Top:** "Daily Curated / Today" header and streak pill are removed on the mobile entry.
  (The A/B/C/D picker top-left in `mobile.html` is TEST harness only — never product UI.)
- **Horizon halo:** active artwork blurred/saturated across the top, fading into the
  background; plus a per-card ambient glow layer behind the carousel that crossfades
  with the active story (glow colour per story in `stories.ts`).
- **Carousel:** 280×410 cards, 32px continuous corners, no border (1px inset glass ring),
  fanned: centre card front, side cards ±118px, rotate ∓6°, scale .92, brightness .82,
  coloured glow shadow. Tap/dots/swipe to change. Card = artwork, smoked-glass pills
  (tag top-left, minutes top-right), dark bottom scrim, author (sans 12) + serif title (27px).
  **No** Essay/Craft/Journal kind pill anywhere.
- **Below cards:** position dots (active = elongated pill) + one-line excerpt, centred.
- **No Begin CTA and no stamina bar on Mobile D** (those existed only on Mobile A).
- **Navbar (the D signature):** floating cluster pinned to the **bottom** on mobile
  (fixed, safe-area padding, fade gradient behind, 128px clearance above it):
  - Today = 48px frosted circle (sun icon); Archive/Ritual = grouped glass pill with labels.
  - Selected item = lens glass per §3 (light: dark smoked vertical gradient;
    dark: bright white vertical gradient, dark text), gradient rim + gloss.
    (In core the dock selection follows §3; TEST keeps its earlier values.)
  - Taps switch the selected item (visual state demo in TEST).
- **Themes:** light `#F2F2F7` bg / dark `#0A0A0C`; glass swaps via `[data-theme]` tokens.

Mobile A/B/C for reference only: A = Obsidian set A + CTA + stamina capsule + glass dock;
B = Horizon set B + always-dark smoked dock (centre book button); C = B + A's glass dock
with HIG labels/44pt targets. Do not build on these.

## 2. Desktop build — Variant C (locked)

Minimal split layout, **everything fits one screen (100dvh, no scroll)** on desktop.
Opens by default in `/desktop.html` (toggle top-left A/B/C/D is TEST harness only).

- **Chrome:** wordmark "Mora" (Instrument Serif, plain text) top-left; theme circle
  (glass, icon uses theme ink — white in dark) top-right. No nav tabs, no pills.
- **Grid:** container max 1440px, side padding `clamp(16px, 2.5vw, 32px)` (right side
  +56px internal compensation for card overflow so *visible* outer strips are equal),
  columns `1fr / 1.05fr`, gap `clamp(40px, 6vw, 96px)` — freed side space goes to the middle.
- **Left (copy):** H1 "Read a little. / Finish something every day." (Instrument Serif,
  clamp 42–70px), one-line sub ("One short read a day, sized to what you can finish."),
  **Begin CTA** (smoked translucent glass pill, label = active story minutes, book icon),
  stamina microline ("2 · 3 · 5 · 10 · 15 min — grows as you finish"). Nothing else.
- **Right (carousel):** same fanned cards as mobile scaled by viewport
  (`width: min(330px, 31vw, 44dvh)`, aspect 340/505, ±185px/rotate 6°/scale .9),
  dots below, no excerpt paragraph.
- **Backdrop:** active artwork blurred full-bleed (opacity .45 light / .34 dark) +
  veil gradient (48%→90% page bg) so text stays legible.
- Under 900px: single column, stacked, page scrolls.

Desktop A (original fuller: nav cluster, stamina bar, shelf, ritual) and B (centred
minimal) and D (bottom-anchored vertical stack) are reference only — do not build on them.

## 3. Liquid Glass recipe (web, used by every variant above)

**Canonical = Mobile D (`TEST/src/index.css`, the `mobile.html` screen), per
user decision 13 Dec 2026.** Everything below is applied uniformly in
`core/` (index.css, styles/desktop-c.css, styles/phone-d.css).

1. Regular glass: `linear-gradient(155deg, white .62, white .30 50%, white .48)`
   light / `white .16, .06 50%, .11` dark; border `white .72` light / `.18`
   dark; `box-shadow: inset 0 1.5px 0 rgba(255,255,255,.92), inset 0 -1px 0
   rgba(255,255,255,.42), 0 8px 24px -8px rgba(20,20,20,.10)` light, and
   `inset 0 1px 0 .28, inset 0 -1px 0 .08, 0 10px 28px -8px rgba(0,0,0,.45)`
   dark. No rim ring on controls, no side lights, no volume layers.
   (Exception: home artwork cards carry the masked gradient rim ring —
   see §7, approved 13 Dec 2026.)
2. Primary / smoked: `165deg rgba(32,32,34,.88) -> rgba(16,16,18,.92)`,
   border `white .22`, `inset 0 1px 0 white .34` + `0 10px 24px -8px`.
   Dark theme inverts to the white lens `165deg rgba(252,251,249,.92) ->
   rgba(236,233,226,.88)`, border `white .65`, `inset 0 1px 0 white .9`.
3. Card pill: `155deg rgba(24,24,26,.72) -> rgba(16,16,18,.64)`, border
   `white .26`, `inset 0 1px 0 white .34` + `inset 0 -1px 0 white .10`.
4. Selected pill (dock / toggle / chips): light theme smoked
   `160deg rgba(32,32,36,.74) -> rgba(22,22,26,.62)`; dark theme white
   `160deg rgba(255,255,255,.88) -> .68`; `inset 0 1.5px 0 white .5/.95` +
   `0 12px 26px -10px`.
5. **Blur: `blur(20px)` on every control** (user-set 13 Dec 2026), keeping
   each control's saturate/brightness: regular glass
   `blur(20px) saturate(210%) brightness(1.04)`, primary / smoked / card pill
   `blur(20px) saturate(190%)`, dock + selected pill
   `blur(20px) saturate(190%) brightness(1.05)`, mobile toggle
   `blur(20px) saturate(180%)`. Apple publishes no numeric blur cap (HIG >
   Materials > Liquid Glass); 20px sits inside the community iPhone band
   (<=40px). Blur only reads where the backdrop has texture (artwork,
   ambient field) — over the flat `--bg` any radius looks identical, which is
   why the light fill was dropped from `.72` to `.62` so the frost shows.
   **Source rule (found 13 Dec 2026): declare the standard property only.**
   A `-webkit-backdrop-filter` twin makes the CSS minifier drop the standard
   declaration from dist, and Chrome ignores the prefixed one — computed
   `backdrop-filter` was `none` on every control until the twins were removed
   (the minifier then emits both forms itself). Detail screen ambient/veil
   run at home strength (0.45 light / 0.34 dark, veil 48%->90%) so Detail
   glass has texture to frost; reader/library/progress stay faint for text.
6. **Mobile viewport layout (fixed 13 Dec 2026 after on-device test):** the
   phone fills the real viewport height — `.mobile-root`/`.mobile-frame`/
   `.phone-col`/`.phone` form a `min-height: 100dvh` flex column (not the
   capped 852px test frame), `main.stage` is `flex: 1 1 auto` and centers the
   carousel, and the dock is in flow at the bottom (no fixed positioning).
   On short screens the column grows past 100dvh and the page scrolls as one
   page. Verified at 412x915 and 360x740: no horizontal overflow, no void
   between excerpt and dock.
7. Layers per control: backdrop + body + content (3). Glass is the control
   layer only. `prefers-reduced-transparency` -> solid fills (present).
   No SVG displacement lens.
   Native later: iOS system Liquid Glass (iOS 26+); Android Haze/Kyant with
   these values.
8. **Floating UI rule (21 Dec 2026 — standing rule for all future UI):**
   controls float as their own glass pills/circles over an edge-to-edge
   page — **never** add a full-width flat bar, strip, plate or opaque band
   behind header controls or the bottom dock. Header controls and the dock
   are transparent overlays above a full-height scroller; content scrolls
   behind them and gets matching top/bottom clearance so nothing is hidden
   at rest or at the end of scroll. The floating dock stays (Today glass
   circle + grouped glass pill + active lens on shared `DockNav`); only the
   full-bleed backing bar is banned. This matches the Reader's immersive
   floating header — apply it to every new or updated screen.

## 4. Tokens (canonical sources)

- **Type:** Instrument Serif (display/titles) + Plus Jakarta Sans (UI) on web.
  Native iOS: SF Pro/New York system text styles. Ramp (HIG Large): 34/41, 28/34, 22/28,
  20/25, 17/22 semibold headline, 17/22 body, 15/20, 13/18, 12/16, 11/13 (pt/leading).
- **Colour:** HIG system colours post-WWDC25 (systemBlue `#0088FF` light / `#0091FF` dark),
  referenced semantically (label, secondary label, fill, separator…), light/dark pairs.
  Verified via `hig-mcp` (`hig_get_tokens`) and iOS 27 Builder Figma variables.
- **Layout:** 8pt spacing grid (4/8/12/16/20/24/32/40/48), margins 16/20, 44pt min targets,
  continuous corners (concentric radii), card radius 32 (mobile) as in specs above.
- **Token source file:** `core/src/styles/tokens.css` (single source, 15 Dec 2026) —
  light values on `:root`, dark on `[data-theme="dark"]`; all sheets `@import` it and
  define no shared globals. Per-surface exceptions (`--ink`/`--ink2`/`--begin-*` on
  dashboard/welcome) stay local in their sheets.

## 5. Content (stories.ts, both sets)

Set B (mobile D + desktop C): *First Light on the Timberline* — Elena Rostova, 4 min ·
*Patience of Wet Clay* — Kenji Sato, 6 min · *Still Water Cabin* — Maren Solberg, 3 min.
Set A: *The Architecture of Quiet Attention* — Clara Vance, 3 min ·
*Letters from a Winter Lighthouse* — Julian Mercer, 5 min ·
*Why We Remember Rain on Stone* — Soren Lindqvist, 2 min.
Kind labels (Essay/Craft/Journal…) were removed everywhere by product decision
— superseded 13 Dec 2026 for home cards only: the top-left card pill now
shows the story's genre (see §7).

## 6. Product logic (from core app, unchanged by variants)

Stamina levels 2/3/5/10/15 min · 3 finishes at a level → up one · "too hard" → down one ·
missed days freeze (never reset) · one finished read per day is the win metric ·
reader resumes exact position · optional one-line reflection + difficulty feedback.

## 7. Main build (`core/`) — decisions locked 13 Dec 2026

Main implementation lives in `core/` (TEST remains the lab — do not ship from TEST).
**No onboarding screen.** Home is a verbatim copy of the locked TEST builds
(Desktop C ≥901px / Mobile D ≤900px; `core/src/styles/desktop-c.css` +
`phone-d.css` are copied files — only TEST host/body lines were neutralised).
Flow: Home → tap side card = shuffle only → Begin (desktop) opens Detail →
Begin there opens Reader → Completion. Mobile D has no Begin button (locked),
so tapping the CENTRE card opens Detail there. Archive/Ritual map to core
Library/Progress (reachable via the mobile navbar; pure Desktop C chrome has
no nav pill — adding one needs a new decision).

- **Detail:** reference layout in Mora glass (author → serif title → blurb →
  meta → CTA → ♥/shelf → About Author → illustration credit; large cover
  opposite on desktop, stacked on mobile). **No read counter** (removed).
  Genre on detail only. Secondary ♥/shelf are functional local toggles.
- **Reader body:** Inter Light 300 — 20px desktop / 19px mobile, fixed
  28px line-height both. No weight/size toggles in main.
- **Halfway gate (mini only):** at ~50% of mini words, remainder blurs inline
  (no popup, no reveal before it). Teaser in Newsreader Italic Light 300
  (400 on mobile only, raised 44px, both cuts loaded):
  “Are you enjoying the story? Would you like to…” Buttons: smoked
  “Continue {n} min read” vs glass “Read the full story” (no minute label).
- **Dynamic CTA:** Home desktop button reads simply “Open” (→ Detail).
  Detail/Reader: Begin {n} min read → Continue · {pct}% → Read again,
  from localStorage progress (per mini/full version). Finishing either
  version records finish + reflection/difficulty via the stamina engine.
  All buttons use the §3 recipe (gate base + rim/gloss/volume, hig-mcp
  guardrails) uniformly in both themes.
- **Stories:** texts verbatim in `core/src/content/*.md.txt` (metadata +
  mini + expanded full). Still Water full 7,828w; Timberline/Clay fulls are
  ~1.4k drafts (extend later if parity wanted).
- **Artwork:** all three cards are local files — Timberline
  (`thumb-timberline.jpg`), Clay (`thumb-clay.jpg`), Still Water
  (`thumb-still.jpg`). The old Google `lh3` "aida" URL for Still Water now
  302s to a login page, so the home card was black; it was replaced with the
  local cabin thumb on 13 Dec 2026. Detail covers are local
  (`still-water-cabin-cover.jpg` etc.). No remote artwork remains.
- **Home ambient follows the carousel (fixed 13 Dec 2026):** mobile halo was
  hardcoded to `stories[0]` in the TEST original — now bound to the active
  story with a keyed crossfade (`haloIn`). Desktop `.amb-img` was already
  keyed by `remoteImg` and verified switching.
- **Non-home ambient is always a blurred wash:** `.app-amb` carries
  `filter: blur(56px) saturate(1.55)` (same as home `.amb-img`), never a
  sharp photo. Detail veil stays home-level (48%->90%).
- **Full-story parsing (fixed 13 Dec 2026):** content files have two
  `\n---\n` separators (metadata | mini | full); `splitTxt` now joins all
  post-metadata parts before splitting on `### Full story`. Previously
  `fullParas` was empty for every story, so "Read the full story" rendered
  only the finish panel. Counts now: Timberline 24p/1442w, Clay 21p/1417w,
  Still Water 212p/7611w; mini parsing unchanged (gate positions preserved).
- **Reader finish panel gated on reaching the end:** "One line to keep" /
  reflection renders only once `atEnd` latches (>=98.5% scrolled, or content
  fits the viewport), for both mini-after-gate and full versions.
  "Read the full story" opens the full text at its top (or saved full
  position); nothing else appears mid-story.
- **Reader version toggle (added 13 Dec 2026):** segmented Liquid Glass pill
  in the reader header (`{minutes} min read` | `Full story`, dynamic per
  story 3/4/6) switches versions at any time — before the gate, after
  Continue, or after choosing Full (previously one-way, stuck). Unified
  `switchVersion`: each version restores its own saved position (top if
  none), resets finish/end latches, and returning to a pre-gate mini
  re-engages the halfway gate. The gate buttons remain as the contextual
  prompt; the toggle makes the choice freely reversible, so the gate is a
  soft nudge rather than a forced one-way decision.
- **TEST-only rule (user-set 13 Dec 2026): anything requested as a test is
  built and stored in `TEST/` only** (own `.html` entry + `src/` files +
  screenshots in `TEST/screenshots/`), never wired into `core/` until the
  user approves it.
- **Card rim ring (approved + applied 13 Dec 2026):** home cards (mobile
  `.fan-card`, desktop `.fan-card-d`) carry a masked 1.5px gradient
  `::after` rim ring (165deg white gradient, brighter top), replacing the
  flat 1px inset ring; glow/drop shadows unchanged inline. Source test:
  `TEST/rimring.html`. Controls keep the no-rim rule in §3.
- **Genre on home cards (13 Dec 2026, supersedes "genre on Detail only"):**
  top-left card pill shows the story genre — Timberline "Nature", Clay
  "Craft", Still Water "Mystery" — replacing the Featured / Up Next /
  Warm-up badges (the `tag` field is deleted from stories.ts). Minutes
  pill (top-right) unchanged. Detail page still shows genre too.
- **Persistent navbar (approved + applied 13 Dec 2026, source test
  `TEST/navbar.html`):** shared `DockNav` (`components/Dock.tsx`) pinned
  in-flow at the phone bottom across Home/Shelf/Ritual — smoked selection
  follows the screen. Archive renamed to Shelf; Shelf/Ritual render
  disconnected placeholders ("coming in the next build / in progress")
  via `PlaceholderScreen` in Screens.tsx; the real Library/Progress
  screens are parked there (not rendered) until contents are specced.
  Today circle keeps its Liquid Glass frame even when inactive
  (`.circle-item` glass base in phone-d.css). Detail/Reader stay
  immersive; desktop C has no dock.
- **Shipped (13 Dec 2026):** GitHub `OrbAmethyst/mora` (public, repo root =
  workspace; screenshots/node_modules/dist gitignored) connected to Vercel
  project `xero3/mora` with rootDirectory `core` — pushes auto-deploy.
  Production: https://morareading.vercel.app (deploy CLI from repo root,
  not from `core/`; rootDirectory resolves against the upload). Audits run
  same day: Impeccable critique + technical audit, mobile-native baseline
  fixes (tap-highlight, overscroll, safe-area dock padding, 44px targets,
  theme-color sync on toggle), verification 33/33 checks pass. Detector
  flags (brand fonts, --spring easing) accepted as intentional tokens.
  Open product calls: mobile Home primary action vs locked no-CTA
  Mobile D; Shelf/Ritual contents when specced.
- **Safari desktop veil fix (13 Dec 2026):** WebKit paints the z-auto ambient
  veil over the non-positioned `.c-main` grid, washing out headline/sub/
  microline (wordmark survived via `z-index: 30`). Fixed WebKit-only in
  `desktop-c.css`: `@supports (font: -apple-system-body)` raises `.c-main`
  to `position: relative; z-index: 10`. Probe-verified: query is true in
  Safari 27.2 (macOS+iOS), false in Chrome/Firefox; `-webkit-touch-callout`
  reads false on macOS Safari and must not be used as the gate. Chrome
  computed style unchanged (`static`/`auto`); verified visually in Safari
  light + dark.
- **Local promotion to core (15 Dec 2026, shipped same day):** `/` is now
  the Welcome screen (finalised variant E from TEST `home-final`: halo disc
  + 5-card peek fan; Open → `/home`; no `/welcome` route). `/home` desktop
  is the dashboard (96px rail, variant A immersive liquid glass, centred
  carousel) promoted from TEST `home-dash`; `/home` mobile remains the
  locked Mobile D layout (unchanged structure). Unknown paths/bad slugs
  replace to `/home`. `/shelf`, `/ritual` and new `/profile` are inside the
  desktop dashboard shell (rail stays, selected icon changes, main column
  shows the in-progress placeholder); on mobile they keep the phone-frame
  placeholders. Old Desktop C home and `desktop-c.css` removed.
- **Artwork refresh (15 Dec 2026):** user Asset covers mapped in place
  (same core filenames; Detail/Reader/mobile structure untouched):
  Timberline=cover3, Wet Clay=cover6, Still Water=cover4; welcome-only
  Letters=cover2, Night Ferry=cover5. Logos rebuilt as 256px WebP.
- **Mobile dock avatar (15 Dec 2026):** placement E approved from TEST
  `mobile-avatar.html` — avatar photo is the third item inside the glass
  dock group, opens `/profile`; selected state is a 2px inset ring overlay
  (dark ring light theme / light ring dark theme). Mobile `/profile`
  centre placeholder icon is the avatar photo, not a glyph.
- **Halo everywhere (15 Dec 2026):** the 18% dim on Shelf/Ritual/Profile
  placeholders removed on mobile and desktop — full-strength halo on every
  shell screen; Detail keeps its full wash; Reader ambient stays faint by
  design. Home icon path redrawn symmetric (old bottom-edge geometry
  rendered a leaning house) in `DashboardHome.tsx` + `icons.tsx`.
- **Shelf V4 promoted to core + floating UI (21 Dec 2026):** `/shelf`
  renders the approved V4 Shelf (`core/src/components/Shelf.tsx`,
  `data/shelf.ts`, `styles/shelf.css`) on mobile + desktop; V3 stays
  exported in the same component/styles as an inactive
  `MoraState.shelfMode: "v3"` mode for the future Profile → Settings
  appearance toggle (default `"v4"`, old saves migrate). Desktop My Shelf
  fan → collections gap 128px; mobile My Shelf fan → collections gap 86px
  with pane top padding 154px (doubled 21 Dec 2026 from 104/56, then bottom
  gap trimmed 30% from 132px → 86px) so the fan sits in ample negative
  space below the floating header and above the collection tiles (~100px /
  ~106px visual at 393×852; header and toggle stay fixed, grid top moves
  360→440px and the pane scrolls 81px at 393×852 so all four tiles clear
  the dock); Bookstore spacing unchanged (82px top, 12px gap). Mobile header
  and dock are
  transparent overlays over the edge-to-edge scroller
  (content passes behind the glass; no reserved flat strips). My Shelf
  and Bookstore sit side by side in a paged horizontal track: drags follow
  the finger 1:1 with edge rubber-banding and settle smoothly on distance
  or flick velocity (left = Bookstore, right = My Shelf; vertical scroll
  unaffected). The segmented toggle's lens is tethered to the pager for
  both swipes/snapbacks and taps: its **leading edge eases ahead** while
  its **trailing edge lags**, so the capsule stretches in the travel
  direction (~114px peak at 393px vs 77/90px rest; reference "stretches as
  it moves" look) and then contracts into the destination exactly as the
  page lands — the tap/swipe stretch is a pure function of pager travel,
  reversible, and fires no separate pop on mobile (desktop keeps the
  `--spring` + pop since it has no pager). Edge overshoot pulls both edges
  with a damped shift plus slightly longer leading edge, capped inside the
  pill. A duplicate label row in `--lens-ink` is clipped
  to the lens rect so text inverts as the glass passes under it (always
  readable at any mid-swipe position). Light-mode
  mobile dock active state now uses the shared `--lens-*` accent so Home
  and Shelf tabs match the segmented toggle (dark mode unchanged). TEST
  lab `shelf-final.html` keeps V1–V4 (V4 mirrors the new spacing and
  interactive lens; V1–V3 spacing untouched). Reduced motion snaps the
  pager/lens without stretch or pop. HIG touch targets (21 Dec 2026):
  the Shelf segmented toggle, the 38px Bookstore add circle and the
  Reader version switch extend transparent hit areas to 44px without
  changing visual geometry. Standing rule: §3 item 8 — no flat
  frames behind floating controls or the dock anywhere.

## Tokens — full values (`core/src/styles/tokens.css`)

Canonical §4 above designates this file as the single token source (light
on `:root`, dark on `[data-theme="dark"]`, dark block after light). Full
values, verbatim:

```css
/* Mora design tokens — SINGLE SOURCE OF TRUTH (created 15 Dec 2026).
   Every themed value that more than one surface uses lives here and only
   here. Sheets consume var(--…) and must not re-define these globals;
   they @import this file first so definitions win by order, and any
   remaining local definition in a sheet is an intentional surface
   exception (see bottom). Recipe values: docs/DESIGN_REFERENCE.md §3/§4.

   Scoping: light values on :root, dark values on [data-theme="dark"]
   (the element carrying the attribute — .mora-root, .phone, .dash-root,
   .hv-root, .nb-page — so per-phone/per-surface theme toggles keep
   working). Equal specificity (:root = [attr]) → dark block after light
   block is what makes dark win. Never add a `-webkit-backdrop-filter`
   twin anywhere in source (minifier trap, §3.5) — this file has none.

   Intentional local exceptions (NOT here, defined in their sheets):
   - dashboard-home/welcome/home-dash/home-variants: --ink, --ink2
     (surface ink alphas differ from the app-global pair below) and the
     --begin-* family (per-surface CTA polarity, §0.1).
   - TEST detail.css / gate.css / desktop.css / versions/*: earlier
     experimental glass recipes, frozen references — untouched.
   Component-local vars (--fan, --glow, --rot/--peek, --logo-scale,
   halo/ambient derivatives) also stay in their sheets by design. */

/* ---------- light (default) ---------- */
:root {
  --bg: #f2f2f7;
  --ink: #14161a;
  --ink2: rgba(20, 22, 26, 0.64);
  --ink3: rgba(17, 17, 20, .45);
  --hair: rgba(20, 22, 26, 0.14);
  --card: rgba(20, 22, 26, 0.045);
  --fill: rgba(120, 120, 128, 0.14);
  --fill-soft: rgba(17, 17, 20, .06);
  --line: rgba(17, 17, 20, .12);
  --body-text: rgba(17, 17, 20, .78);
  --p-label2: rgba(0, 0, 0, .55);
  --excerpt: #58585c;
  --focus: #2f6fed;

  /* Liquid Glass (§3): regular glass + smoked primary + selected lens */
  --glass-bg: linear-gradient(155deg, rgba(255,255,255,.62), rgba(255,255,255,.30) 50%, rgba(255,255,255,.48));
  --glass-border: rgba(255,255,255,.72);
  --glass-shadow: inset 0 1.5px 0 rgba(255,255,255,.92), inset 0 -1px 0 rgba(255,255,255,.42), 0 8px 24px -8px rgba(20,20,20,.10);
  --graphite-glass-bg: linear-gradient(155deg, rgba(255,255,255,.74), rgba(255,255,255,.46) 50%, rgba(255,255,255,.6));
  --graphite-glass-border: rgba(255,255,255,.72);
  --light-graphite-glass-bg: linear-gradient(155deg, rgba(255,255,255,.62), rgba(255,255,255,.30) 50%, rgba(255,255,255,.48));
  --light-graphite-glass-border: rgba(255,255,255,.72);
  --smoked: linear-gradient(165deg, rgba(32,32,34,.88), rgba(16,16,18,.92));
  --smoked-ink: #fff;
  --lens-bg: linear-gradient(165deg, rgba(32,32,34,.88), rgba(16,16,18,.92));
  --lens-border: rgba(255,255,255,.22);
  --lens-ink: #fff;
  --lens-shadow: inset 0 1px 0 rgba(255,255,255,.34), inset 0 -1px 0 rgba(255,255,255,.08), 0 10px 24px -8px rgba(20,20,20,.28);
  --card-ring: rgba(255,255,255,.45);
  --seg-on-bg: linear-gradient(160deg, rgba(32,32,36,.74), rgba(22,22,26,.62));
  --rail-bg: linear-gradient(to bottom, rgba(255,255,255,.55), rgba(255,255,255,.25) 45%, rgba(255,255,255,.4));

  /* chrome bits */
  --dot-off: rgba(0,0,0,.22);
  --halo-tint: rgba(242,242,247,.32);
  --spring: cubic-bezier(0.34, 1.45, 0.64, 1);
}

/* ---------- dark ---------- */
[data-theme="dark"] {
  --bg: #0a0a0c;
  --ink: #f5f5f2;
  --ink2: rgba(245, 245, 242, 0.64);
  --ink3: rgba(255,255,255,.45);
  --hair: rgba(255, 255, 255, 0.16);
  --card: rgba(255, 255, 255, 0.06);
  --fill: rgba(120, 120, 128, 0.24);
  --fill-soft: rgba(255,255,255,.1);
  --line: rgba(255,255,255,.14);
  --body-text: rgba(255,255,255,.78);
  --p-label2: rgba(255,255,255,.6);
  --excerpt: rgba(242,242,247,.6);
  --focus: #8ab8ff;

  /* Liquid Glass (§3): dark theme inverts smoked → white lens (§3.2) */
  --glass-bg: linear-gradient(155deg, rgba(255,255,255,.16), rgba(255,255,255,.06) 50%, rgba(255,255,255,.11));
  --glass-border: rgba(255,255,255,.18);
  --glass-shadow: inset 0 1px 0 rgba(255,255,255,.28), inset 0 -1px 0 rgba(255,255,255,.08), 0 10px 28px -8px rgba(0,0,0,.45);
  --graphite-glass-bg: linear-gradient(155deg, rgba(36,38,43,.78), rgba(17,18,21,.86) 55%, rgba(22,23,26,.82));
  --graphite-glass-border: rgba(255,255,255,.15);
  --light-graphite-glass-bg: linear-gradient(155deg, rgba(255,255,255,.16), rgba(255,255,255,.06) 50%, rgba(255,255,255,.11));
  --light-graphite-glass-border: rgba(255,255,255,.18);
  --smoked: linear-gradient(165deg, rgba(252,251,249,.92), rgba(236,233,226,.88));
  --smoked-ink: #111;
  --lens-bg: linear-gradient(165deg, rgba(252,251,249,.94), rgba(236,233,226,.9));
  --lens-border: rgba(255,255,255,.65);
  --lens-ink: #111114;
  --lens-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 10px 26px -8px rgba(0,0,0,.45);
  --card-ring: rgba(255,255,255,.30);
  --seg-on-bg: linear-gradient(160deg, rgba(255,255,255,.88), rgba(255,255,255,.68));
  --rail-bg: linear-gradient(to bottom, rgba(255,255,255,.03), rgba(255,255,255,.008) 40%, rgba(255,255,255,.02));

  --dot-off: rgba(255,255,255,.35);
  --halo-tint: rgba(10,10,12,.45);
}
```
