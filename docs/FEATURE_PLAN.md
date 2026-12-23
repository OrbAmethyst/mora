# Mora — Essential Features Plan (what exists vs. industry-standard reader apps)

Status: planning doc, 15 Dec 2026 (user decisions same day). Not shipped features —
`core/` is unchanged by this doc. Decisions recorded in `docs/DESIGN_REFERENCE.md` §0.1.

Decisions this plan follows:
- **Plan first** on essential features for the DB/S3 question (this doc); no backend yet.
- **Shelf/Ritual designed in `TEST/` first** (`TEST/shelf.html`, `TEST/ritual.html`,
  variants A/B/C each); wire into `core/` only after a variant is picked.
- **Profile: discussion only** for now — concepts in §4, no build until specced.
- **Safari sweep**: user enables Safari → Develop → "Allow JavaScript from Apple
  Events"; sweep runs after the grant.
- **Native KMP deferred entirely** (no toolchain install, no `:shared` port yet).

## 1. What exists today (verified in code, 15 Dec 2026)

| Area | Present in `core/` | Evidence |
|---|---|---|
| Entry + Home | Welcome (`/` → Open → `/home`); carousel of 3 stories with genre/minutes pills, halo that follows the active card; desktop dashboard shell (96px rail) / mobile Mobile D layout | `App.tsx:34-41`, `Home.tsx`, `DashboardHome.tsx`, `PhoneD.tsx` |
| Detail | Blurb, meta, genre, dynamic CTA (Begin/Continue %/Read again), ♥ like toggle (count ±1), Add/Remove shelf toggle, About-author + credit placeholders | `Detail.tsx:65` (like), `Detail.tsx:73-76` (shelf), `lib/labels.ts` (`beginLabel`) |
| Reader | Mini→halfway blur gate→Continue/Full; version toggle (replace URL); exact-position resume per version (`progressById`/`progressFullById`); finish panel with one-line reflection + difficulty chips; stamina applied on finish | `Reader.tsx:33-175`, `lib/stamina.ts:93-139` |
| Stamina engine | Levels 2/3/5/10/15; 3 finishes → up; "too hard" → down; missed days freeze; `daysRead`, finishes, reflections recorded | `lib/stamina.ts:5-139` |
| Theme | Light default, dark toggle, persisted per origin | `lib/stamina.ts:55`, `lib/store.ts` (`mora-v1`) |
| Routing | Real per-screen URLs (`/home`, `/shelf`, `/ritual`, `/profile`, `/story/:slug`, `/read/:slug?version=`), unknown paths replace to `/home` | `App.tsx:45-60` |
| Shell screens | Shelf/Ritual/Profile are **placeholders** (mobile phone-frame + desktop dashboard column); dock avatar → `/profile` | `Screens.tsx:22-65`, `DashboardHome.tsx:48-53` |
| Parked implementations | Library (Shelf) and Progress (Ritual) screens are built but **not rendered**; styles exist | `Screens.tsx:87-201`, `index.css` (`sc-*`) |
| Catalogue | 3 routed stories (mini + full texts); `data/reads.ts` seed catalogue exists but is unused by any route | `data/stories.ts`, `data/reads.ts` (no importers) |
| Dead state | `textSize` ("s"/"m"/"l") is in state but has **no consumer** — reader type is fixed by design today | `lib/stamina.ts:39,56` |
| Platform | Static SPA on Vercel, immutable asset caching, `prefers-reduced-motion/transparency` handling | `vercel.json`, `index.css:557-560` |

Explicitly **not** present: accounts/sync, search (catalogue or in-book), bookmarks
in the reading-position sense (the Detail shelf toggle is saved-state, not in-text
bookmarks), highlights/inline notes (only the one-line finish reflection), reader
text-size/spacing controls, offline/PWA, notifications/reminders, recommendations,
ratings, TTS, dictionary lookup, purchases.

## 2. Industry-standard reader feature set (Apple Books / Kindle / Kobo / Libby baseline)

Grouped by what users of any mainstream reader app expect to exist:

- **Library organisation** — whole catalogue to browse; the user's own collection
  (saved, in-progress, finished); continue-reading; search/filter/sort; collections.
- **Reader comfort** — text size (and ideally family/spacing/margins), light/dark
  (often sepia) themes, full accessibility (Dynamic Type, screen reader, contrast).
- **Reading aids** — bookmarks, highlights + notes, in-book search, dictionary
  lookup, table of contents for long texts, progress (% and time-left), resume.
- **Progress & habit** — reading goals, streaks, statistics, reminders.
- **Discovery** — recommendations ("readers also finished"), author pages, samples.
- **Platform** — account, cross-device sync of progress/highlights/preferences,
  offline download, sharing/export of notes.

Mora deliberately shrinks some of this (short reads, no TOC need at 2–6 min except
fulls, one finished read/day is the win metric). The gap list below is therefore
Mora-sized: essentials a user would call "standard" without turning Mora into a
generic ebook warehouse.

## 3. Gap analysis (priority order)

### Essential-next (needed to meet the standard; next build)

1. **Bookstore ⇄ Shelf** (in TEST now). Bookstore = whole catalogue with
   search/filter and Add-to-shelf; Shelf = your books — saved, in-progress
   (Continue), and finished auto-included. *State-model change required:* today
   "shelved" means "not explicitly removed" (`shelfRemoved`, `lib/labels.ts:isShelved`).
   The new model is an explicit saved set plus the already-tracked
   finished/progress fields; Detail's existing toggle becomes the add/remove verb.
2. **Reader comfort settings** — wire the existing `textSize` state to S/M/L in the
   reader (persisted), keeping today's fixed sizes as the middle step. Spacing
   variants only if S/M/L proves insufficient.
3. **In-text bookmarks + highlights/notes** — the reader-standard pair. Bookmarks
   (jump list from Detail/Shelf) and highlights with an optional note, beyond the
   single finish reflection. New state maps keyed by story; sync candidates (§5).
4. **Catalogue search + filter/sort** in the Bookstore (title/author/genre/minutes),
   trivial at current scale, essential once the catalogue grows past Home's 3.
5. **Accessibility pass** — Dynamic Type scaling in reader/shells, visible focus,
   contrast audit. Reduced-motion/transparency handling already exists.

### Should (v1.x)

6. **Ritual screen** (§4) — habit surface: level, streak, stats, reflections.
7. **In-book search** and a contents jump-list for full versions (Still Water full
   is the long one).
8. **Continue Reading** prominence — covered by the Shelf "Continue" group; also
   candidates for a Home row once the catalogue grows.
9. **Share/export** — share a story or reflection; export highlights/reflections.
10. **Offline/PWA** — service-worker caching + installability (content is tiny text).
11. **Optional daily reminder** — local notification at a chosen time (Ritual-B
    "Settle" step gives it a natural home); opt-in only.

### Later / trigger-gated (see §5)

12. Accounts + cross-device sync (Postgres trigger).
13. CMS + media pipeline for a growing catalogue (S3+CDN trigger).
14. Recommendations, author pages, ratings.
15. TTS, dictionary lookup, purchases — only if the catalogue/format demands it.

## 4. Screen concepts

### Shelf — Bookstore ⇄ Shelf toggle (TEST: `TEST/shelf.html`)

Toggle at the top of the Shelf tab; counts on both segments. Lab sample state:
1 finished, 1 in-progress (43%), 3 saved, 2 liked, 6-book catalogue.

- **A · List + segmented** — Bookstore: genre chips + rows (cover, title,
  author · genre · minutes, ♥, status badge, +/✓ shelf button). Shelf: grouped
  Continue / Saved / Finished lists.
- **B · Cover grid & plank** — Bookstore: 2-column cover grid. Shelf: books
  standing on a plank, actions listed under it.
- **C · Collections** — Bookstore: large snap cards. Shelf: Continue / Saved /
  Finished as expandable collection cards with fanned cover stacks.

### Ritual — three directions (TEST: `TEST/ritual.html`)

Ritual content was unspecced; the lab explores what "ritual" could mean:

- **A · Ladder** — parked Progress restyled: today-done card, stats, stamina
  ladder, 21-day dots, reflections. The safe baseline; reuses existing state.
- **B · Flow** — today's ritual as a guided 3-step sequence (Settle → Read →
  Reflect) with the next read sized to the current level. Most "ritual"-like;
  makes the reminder (§3.11) natural.
- **C · Calendar** — month heatmap, current/longest streak, weekly minutes,
  recent finishes. Most stats-forward; best if Ritual should motivate via record.

### Profile — discussion only, no build yet

Three candidate meanings, undecided:

1. **Reader card** — avatar, name, current level + streak, finished count,
   favourite genre. A quiet identity summary; optionally a shareable card.
2. **Settings hub** — avatar header over theme, text size, reminder time,
   data export/reset. Utilitarian; Profile becomes where preferences live.
3. **Account** — sign-in and sync status (only meaningful post-Postgres, §5).

Open questions for the user before any Profile build: Is a name/identity wanted at
all, or anonymous-local forever? Private-only, or a shareable finished-card?
Should settings live here, or stay contextual (theme toggle already floats on
every screen)? How deep should stats go here vs. Ritual?

## 5. Data/backend triggers (DB/S3 decision, deferred with triggers defined)

Recommendation stands, now with explicit triggers so the decision is mechanical:

| Move | Trigger | What it covers |
|---|---|---|
| Stay static + `localStorage` (today) | Single-device, catalogue in-repo, no accounts | Everything currently |
| **S3 + CDN for media** | Catalogue/artwork outgrows the repo, or non-developer publishing (CMS) is wanted | Covers, ambient derivatives, logos — served immutable, repo stays light |
| **Postgres** | Accounts, cross-device sync of progress/bookmarks/highlights/likes/shelf, or shared/community shelves | User state currently in `mora-v1`; `stamina.ts` stays pure and ports unchanged |

No backend work is justified before a trigger fires. When Postgres does land, the
migration is per-field (state maps are already plain JSON in `lib/store.ts`).

## 6. Sequence

1. Pick Shelf + Ritual variants from the TEST lab → wire into both shells
   (mobile phone-frame + desktop dashboard), replacing placeholders. (§3.1, §3.6)
2. Reader comfort (text size) + bookmarks/highlights. (§3.2–3.3)
3. Bookstore search/filter/sort. (§3.4) Accessibility pass. (§3.5)
4. Profile: answer §4 questions → spec → build (TEST first, per standing rule).
5. Offline/PWA, share/export, optional reminder. (§3.9–3.11)
6. Backend only on trigger (§5). Native KMP deferred by user decision (15 Dec).

## 7. Edge cases & notes (running)

Dated edge cases and deferred decisions to revisit. When asked what is
pending or next, check this section plus "Known gaps" in `AGENTS.md`.
Append new dated entries here; update status as they resolve.

### 2026-12-24 — In Progress: many in-progress books (density edge case)

- **Page:** `/in-progress` (`core/src/components/InProgress.tsx`), opened
  from the My Shelf fan hero.
- **Current behaviour:** the canvas has 4 fixed slots and assignment
  wraps modulo (`SLOTS[i % SLOTS.length]`), so a 5th in-progress book
  would land exactly on the 1st slot and overlap its card. Not
  triggered today — the catalogue has 3 stories, and the screen lists
  all of them (started → up-next → finished).
- **Planned direction (user, 24 Dec 2026):** let the canvas grow as
  the space densifies (more slots / rings around the centre); canvas
  dimensions, centre and min-zoom coverage math get recomputed then.
  Revisit the layout properly at that point rather than patching slots.
- **Product guardrail:** the screen should encourage *finishing* a
  book, not hoarding half-opened ones. To design alongside the layout:
  surface only books with real progress, demote or expire stale
  started-but-unread books, and consider a gentle "finish this one
  next" nudge instead of an ever-growing pile.
- **Revisit trigger:** before the catalogue grows beyond 4
  in-progress titles, or before designing the density layout.
- **Status:** open, deferred by design.
