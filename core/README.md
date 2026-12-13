# Mora — web prototype (v1)

One short read a day, sized to your stamina. Rebuild a reading habit in
finished minutes instead of feeds. This web build is the *product validation*
slice: same design system and loop as the planned native apps, fastest to test.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

Test on your phone: run dev with `--host` and open your Mac's LAN address
(e.g. `npm run dev -- --host`), or deploy `dist/` anywhere static.

## The loop

1. **Onboard** — pick a starting stamina (2 / 3 / 5 / 10 min). No account.
2. **Today** — one read sized to your stamina, glass hero card, level-up dots.
3. **Reader** — calm serif typography, live progress, resume-from-exact-spot,
   text-size S/M/L. Scroll back anytime; position auto-saves.
4. **Finish** — optional one-line reflection ("the line I want to keep") +
   difficulty feedback (Too easy / Just right / Too hard).
5. **Stamina** — 3 finishes at a level moves you up (2→3→5→10→15 min).
   "Too hard" steps down one. **Missed days never reset anything.**
6. **Library / Progress** — catalogue with read state, finishes/minutes/days
   stats, last-21-days dots, and your saved reflections.

All state persists in `localStorage` (`mora-v1` key). No backend yet.

## Design system — Liquid Glass on web (85–95% emulation)

Tokens come from Apple HIG via `hig-mcp` (system colors refreshed WWDC25,
e.g. systemBlue `#0088FF` light / `#0091FF` dark; type ramp 34/41 → 11/13;
44pt hit targets; 8pt spacing grid) cross-checked against the iOS 27 Builder
Figma kit's variable names (semantic roles: label, fill, separator…).

Glass recipe (`src/index.css`):
- Base (all browsers): translucent gradient + `backdrop-filter: blur(18px)
  saturate(170%)` + inset specular highlights + hairline border.
- Refraction (Chromium only): SVG `feDisplacementMap` lens chained into
  `backdrop-filter: url(#mora-lens)` behind `@supports`. Safari/Firefox keep
  the blur base. `prefers-reduced-transparency` swaps glass for solid fills.
- Glass lives only on the control layer: floating tab bar, reader top bar,
  hero card, primary surfaces. Content layer stays opaque paper.

Known web limits vs native iOS 26+: no system glass sampling/morphing
(`GlassEffectContainer`), no vibrancy adaptation, refraction absent in
Safari/Firefox. Those arrive free with SwiftUI `TabView`/`.glass` later.

## Code map

- `src/lib/stamina.ts` — **pure logic, no DOM/React.** This is the module that
  ports 1:1 to Kotlin `:shared` for Android/iOS. Keep it that way.
- `src/lib/store.ts` — localStorage load/save + date helpers.
- `src/data/reads.ts` — 7 original seed reads (2/3/5 min, ~200 wpm).
- `src/App.tsx` — screens: Onboard, Today, Library, Progress, Reader.
- `src/index.css` — tokens + glass + layout.

## Deliberately not here yet

Accounts/sync · notifications · home widget · highlights export ·
iOS Safari refraction · store submission. Native next steps: scaffold
KMP `:shared` (port `stamina.ts`), Compose Android UI, SwiftUI iOS UI
(`TabView`, `.toolbar`, `.buttonStyle(.glass)`) from the Figma kit descriptions.
