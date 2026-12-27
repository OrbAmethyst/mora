# AGENTS.md — Mora

Mora is a calm reading web app built with **Vite + React + TypeScript**. Production UI lives in `core/`; `TEST/` is the design lab.

## Start here (read in order)

1. **`docs/DESIGN_REFERENCE.md`** — canonical design spec, decisions, Liquid Glass recipe, floating-UI rule, HIG notes, spacing values. Read §0.1, §3, §4 and the dated decision log before changing `/shelf` or any UI.
2. **`core/src/styles/tokens.css`** — single source of truth for shared runtime token values. Light values are on `:root`; dark values are on `[data-theme="dark"]`. It contains values, not layout rules.
3. **The nearest existing screen/component/CSS** — reuse the existing classes, recipes and tokens rather than inventing new styles.
4. `git log -1 --stat` and `git status` — know what is already shipped and what is uncommitted.
5. **`docs/FEATURE_PLAN.md`** — feature backlog + running edge-case notes (§7). Read it (and "Known gaps" below) whenever the user asks what is pending or next; append dated entries there instead of storing notes in code comments or new files.

If code and docs disagree, code wins — then update the docs. Do not rely on memory or old chat summaries.

## Repo map

- `core/` — production Vite app. Entry: `core/src/App.tsx`, `core/src/components/`, `core/src/styles/`, `core/src/data/`.
- `core/src/styles/tokens.css` — shared token values (32 variables: 31 themed + `--spring`; `--graphite-glass-*` + `--light-graphite-glass-*` added 27 Dec 2026). Imported first by every active core stylesheet.
- `docs/DESIGN_REFERENCE.md` — canonical, detailed design reference.
- `DESIGN.md` — portable copy of the spec + token values for external AI tools. It is updated manually alongside `docs/DESIGN_REFERENCE.md`.
- `TEST/` — experimental variant lab (separate Vite app on port 5174). `TEST/shelf-final.html?variant=4` mirrors the production shelf interactions/spacing. V1–V3 are older lab variants and must stay untouched unless asked.
- `docs/FEATURE_PLAN.md` — product/feature backlog notes.
- `Asset/` — raw source artwork.
- `core/screenshots/`, `TEST/screenshots/` — local verification captures, gitignored.

## Working agreements

- **Never commit, push, or deploy without explicit user approval.** Wait for the user to ask.
- **No backend/DB/S3/native KMP work** unless explicitly requested. Native KMP is deferred.
- Experiments go in `TEST/`; only approved designs are promoted into `core/`.
- Do not change `core/src/styles/tokens.css` values casually. If a new shared token is genuinely needed, add it for **both** themes, update the docs, and use it through `var(--…)`.
- Never add a `-webkit-backdrop-filter` twin in active stylesheets; the minifier drops the standard property. Use standard `backdrop-filter` only.
- Cannot stress this enough: **the header UI and floating dock are fixed reference points.** Do not move them unless the user explicitly asks.
- **Always include the URL(s) where the user can check the result** in the final answer for every completed task (core app `http://192.168.29.228:5173/…` / `http://localhost:5173/…`, TEST lab `http://192.168.29.228:5174/…` / `http://localhost:5174/…`, with the specific route/tab/scroll position needed to see the change). Verify the server is actually responding before sending the URL.
- **Patch notes:** maintain `PATCH_NOTES.md` (repo root, internal technical history). On every user-approved commit/push, add/convert a dated entry there in the same batch (short hashes; core / TEST / docs separated; unreleased work stays under its Unreleased heading until pushed). `retail-patch-notes.md` (canonical copy in `core/src/content/`, 27 Dec 2026) is the simplified reader-facing copy derived from it — the source for the in-app Patch Notes page; keep both in step (plain language, no hashes/jargon in retail). Never commit or push without explicit approval — recording the rule does not authorize a push.

## Design system rules (non-negotiable)

### Liquid Glass

- Glass is the **control layer only**: backdrop + body + content (3 layers).
- Standard `backdrop-filter` only; regular controls use `blur(20px) saturate(210%) brightness(1.04)` via tokens. Never another blur radius. `prefers-reduced-transparency` falls back to `backdrop-filter: none` + solid fill.
- Use token recipes: `--glass-bg`, `--glass-border`, `--glass-shadow`, `--smoked`, `--lens-*`, `--seg-on-bg`, `--rail-bg`.
- No rim ring on controls (artwork cards are the approved exception).
- Glass needs texture behind it (ambient/artwork), not a flat solid background.

### Floating / immersive chrome (standing rule, 21 Dec 2026)

- Navigational controls, headers and docks **float as their own glass pills/circles** above an edge-to-edge scroller.
- **Never** put a full-width flat bar, strip, plate, opaque band or backing frame behind header controls or the bottom dock. No glass/solid cover wrapping them — they sit directly over content so it scrolls behind them.
- Content must clear floating controls at rest and at the end of scroll (matching top/bottom padding + `env(safe-area-inset-*)`).
- This applies to every new or updated screen; `Reader`, `Shelf` and the floating `DockNav` are the reference patterns.

### HIG / accessibility baseline

- **44px minimum touch targets.** Prefer invisible hit-area expansion (`::after`) when the approved visual is smaller than 44px (e.g. Shelf toggle, Bookstore add button, Reader version switch).
- Every interactive element needs an accessible name/role/state. Respect reduced motion and reduced transparency. Keep both light and dark themes first-class.
- Mobile first: verify at **393×852** and **360×740**, plus **800×900** and desktop **1440×900**. No horizontal overflow, no console errors, no broken images.
- Use the `--focus` intent for focus rings (currently drift exists — see Known gaps), and keep labels legible over translucent surfaces.

### Tokens / styling

- Shared themed values must come from `tokens.css`; component-local values are allowed only as documented surface exceptions (e.g. dashboard/welcome `--ink`, `--ink2`, `--begin-*`; shelf tile/scrim tuning).
- Typography: Instrument Serif (display), Plus Jakarta Sans (UI), Inter/Newsreader for long-form reader text. 8pt spacing grid, 20px page margins, continuous radii.
- Motion: shared `--spring` for taps/transitions; mobile pager settle uses `transform .46s cubic-bezier(.22, 1, .36, 1)`. Reduced motion snaps without stretch/pop.
- Check computed styles with headless Chrome using GPU enabled; otherwise `backdropFilter` can falsely read `none`.

## Current `/shelf` implementation (approved V4, commit `979dbfd`)

- V4 (Standard) is the default on both shells. V3 (Minimal — frameless collection tiles, covers float on the ambient) is selectable in Profile → Settings → Shelf appearance via `MoraState.shelfMode: "v3"` (`core/src/lib/stamina.ts`, `data-shelf-mode="v3"`). Default is `"v4"`.
- **Mobile My Shelf spacing:** `padding-top: 154px` on `.shx-pane-shelf`, `gap: 86px` on `.shx-view`, hero height `200px`.
  - At 393×852: header controls bottom `74px` (30px top inset unified with Home/Ritual header.top on 27 Dec; was 66px), fan artwork visible `166.3–333.7px`, collections grid top `440px`, bottom `~839px`; visible headroom `~92px`, visible fan→grid gap `~106px`; pane scrolls `81px` at 393×852 (`166px` at 360×740), and at scroll end the grid clears the dock by `~6px`.
  - **Bookstore unchanged:** top padding `82px`, view gap `12px`.
  - **Desktop unchanged:** hero `330px` (`300px` ≤1080), view gap `128px`.
- **Pager:** My Shelf and Bookstore sit side-by-side in a 1:1 draggable horizontal track with edge rubber-band and distance/velocity settle. Vertical scroll is independent; `.shx-pager` must stay `position: absolute; inset: 0`.
- **Toggle lens:** mobile tap and swipe both drive the pager; the lens is tethered to pager progress with leading edge `1 - (1-p)^1.65` and trailing edge `p^1.65`, stretching mid-travel and contracting exactly as the page lands. No separate pop on mobile (desktop keeps `--spring` + pop). Edge overshoot is damped and capped inside the outer pill. Duplicate label row in `--lens-ink` is clipped to the lens rect via `clip-path`. Reduced motion snaps instantly.
- HIG hit areas added transparently: `.shx-seg-btn::after` (44px vertical), `.shx-add::after` (3px inset ring), `.rd-version button::after` (44px vertical).
- TEST V4 mirrors these values and the two-edge lens; V1–V3 spacing/lens are untouched.

## Commands

```bash
# Core production app
cd core
npm run dev      # http://localhost:5173
npm run build    # tsc -b && vite build
npm run lint     # oxlint (exit 0; existing warnings only)

# TEST design lab
cd TEST
npm run dev      # http://localhost:5174
npm run build
```

- Production: `main` on GitHub (`OrbAmethyst/mora`) auto-deploys to Vercel project `xero3/mora` (root directory `core`): https://morareading.vercel.app
- Deploy CLI (only with approval): run from **repo root**, not `core/`. Vercel CLI currently 68.6.0 (69.2.0 available).
- After changes, verify key routes: `/`, `/home`, `/shelf`, `/ritual`, `/profile`, `/story/:slug`, `/read/:slug?version=full`, unknown path → `/home`.

## Shipped state (through commit `979dbfd`, 21 Dec 2026)

- Shelf V4 promoted to `/shelf` on mobile + desktop; V3 reserved.
- Floating glass header/dock on Shelf (transparent overlays, content scrolls behind).
- Paged My Shelf ⇄ Bookstore; two-edge elastic toggle lens; Bookstore add/genre interactions; toast feedback.
- Single-source `tokens.css` introduced and consumed by core + TEST sheets; last verified md5 `7967cff2013ce15de29c91e3a758f9de` (will change only if tokens are deliberately updated).
- Mobile spacing doubled above the fan (`154px` padding) and fan→grid gap trimmed 30% to `86px`; header/toggle/dock positions unchanged.
- HIG invisible 44px hit areas added; production build/deploy verified with matching asset hashes and clean `/shelf` geometry.
- `AGENTS.md` added as the agent entry point.

## Known gaps / deferred cleanup

- **Token check script is not implemented.** It was designed (`npm run check:tokens`: token imports, light/dark parity, no `-webkit-backdrop-filter`, blur must be `blur(20px)` or `none`, no global token redefinition outside tokens, typo check) but the user asked to defer it. Rules are currently enforced by docs + review only.
- **Token drift to fix later:** `--focus` is defined but unused — `button:focus-visible` hardcodes `#0088ff` while the token is `#2f6fed` light / `#8ab8ff` dark; `--fill` and `--card-ring` are unused; `--seg-on-bg` / `--ink3` are used only in TEST; `--ink` / `--ink2` / `--begin-*` are duplicated in both `dashboard-home.css` and `welcome.css`; `body` hardcodes `#f2f2f7`; shelf collection glass uses `saturate(215%)` vs regular `210%`; many intentional local scrims/shadows remain raw rgba/hex.
- **Missing token categories proposed:** glass filter recipes, spacing scale + semantic spacing, radii, typography ramp, motion durations/easings, z-index scale, interaction tokens (`--tap-min`, focus ring, pressed states), and a formal floating-UI rule section in the token doc.
- **Frozen TEST experiments** still contain legacy `-webkit-backdrop-filter` declarations (`TEST/src/versions/DesktopC.css`, etc.). Keep excluded from active enforcement unless the user asks to clean them.
- **Home carousel dots** (`/home`, desktop + mobile) are tiny visual tap targets; known cleanup item.
- **Product gaps:** `/ritual` is still a placeholder; Profile (Reading Desk) + `/profile/settings` are promoted (27 Dec, pushed same day) with the Shelf appearance toggle wired (Standard = V4, Minimal = V3 frameless tiles — both selectable since 27 Dec) — reminder/export/sync settings rows are future-trigger placeholders; backend/DB/S3 and native KMP are deferred; Safari sweep is partial (desktop light/unknown and several dark/mobile combos remain); `DESIGN.md` sync and historical doc notes need cleanup; `TEST/` + `Asset/` are currently committed in the snapshot (user deferred cleanup).

## If you are starting a new session

1. Read `docs/DESIGN_REFERENCE.md` → `core/src/styles/tokens.css` → this file.
2. Check `git status` and `git log -1`; inspect the relevant component before editing.
3. Follow the current rules above; ask before committing/pushing/deploying.
4. When done with UI work, verify both themes, mobile/desktop, reduced motion, and runtime console/network cleanliness before reporting.
