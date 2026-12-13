# Mora — workspace layout

**Canonical builds:** Desktop = Variant C · Mobile = Variant D.
See [`docs/DESIGN_REFERENCE.md`](docs/DESIGN_REFERENCE.md) before changing any UI.

- `core/` — the main Mora web app (Vite + React + TS). Run: `cd core && npm install && npm run dev`
- `TEST/` — temporary Liquid Glass trial/example (own stack, installed).
  Rebuilds the two Stitch "Today" screens with per-card glow, ring-not-border
  cards, and per-phone light/dark switching. Run: `cd TEST && npm run dev`

The native direction (unchanged): KMP `:shared` logic ported from
`core/src/lib/stamina.ts`, native Compose/SwiftUI UI per platform.
