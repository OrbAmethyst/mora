import { useLayoutEffect, useState } from "react";
import type { MoraState } from "../lib/stamina";
import { STORIES } from "../data/stories";
import { IconBack, IconBook, IconHome, IconLeaf, IconLibrary, IconMoon, IconSun } from "./icons";
import type { DockView } from "./Dock";
import { AvatarHero, FRAME_GEO } from "./AvatarHero";
import "../styles/profile-desk.css";

/* Profile — Reading Desk (promoted from TEST profile-desk, 27 Dec 2026;
   Stitch "Profile V3-A1: Scallop Cookie & Desk" adapted to Mora's
   system: floating app-head pattern + DockNav-pattern dock, token
   Liquid Glass, graphite-glass V2 cards, light-graphite sticky).
   Avatar frame shape + card shadow come from MoraState prefs
   (Settings page at /profile/settings — circular gear beside the stat
   pills). Mobile: standalone page (own ambient/header/dock). Desktop:
   embedded in the dashboard shell (rail stays; `embedded` hides this
   page's own chrome, the shell paints ambient/nav). Lab copy cycles
   (edge note / ambience / sticky) retained from the approved mock;
   stories/artwork are the real catalogue (Still Water open book). */

const avatarImg = "/avatar.webp"; /* public path, preloaded in index.html */
const still = STORIES[2];
const clay = STORIES[1];
const timberline = STORIES[0];

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
const IconGear = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
);
const IconSound = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke} strokeWidth="2"><path d="M4 10v4M8.5 7v10M13 4v16M17.5 7v10M21 10v4" /></svg>
);

const EDGE_NOTES = ["Quietly reading", "Tea & p. 48", "Unhurried", "Morning light"];
const SOUNDS = ["Harbor Rain", "Library Hum", "Morning Kettle", "Quiet Room"];
const STICKY_NOTES = ["“Read slowly.”", "“Keep the quiet.”", "“Page 48 next.”"];

const STATS = [
  { img: timberline.thumbImg, label: "6d Streak" },
  { img: clay.thumbImg, label: "5 min" },
  { img: still.thumbImg, label: "23 Reads" },
];

export function ProfileDesk({ state, embedded = false, onToggleTheme, onNavigate, onOpenSettings, onOpenInProgress, onOpenDetail }: {
  state: MoraState;
  embedded?: boolean;
  onToggleTheme: () => void;
  onNavigate: (view: DockView) => void;
  onOpenSettings: () => void;
  onOpenInProgress: () => void;
  onOpenDetail: (slug: string) => void;
}) {
  const [edgeIdx, setEdgeIdx] = useState(0);
  const [soundIdx, setSoundIdx] = useState(0);
  const [noteIdx, setNoteIdx] = useState(0);
  const dark = state.theme === "dark";
  const frameGeo = state.avatarFrame === "pill" ? null : FRAME_GEO[state.avatarFrame];

  /* Open at the top: the previous page's scroll (window on mobile,
     the dashboard's .dash-main on desktop) otherwise carries into
     the desk — e.g. returning from a scrolled-to-bottom Settings. */
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector(".dash-main")?.scrollTo(0, 0);
  }, []);

  return (
    <div
      className="pd-root"
      data-theme={state.theme}
      data-variant="v2"
      data-shadow={state.cardShadow}
      data-frame={state.avatarFrame}
      data-embedded={embedded}
      data-page="desk"
    >
      {!embedded && (
        <div className="pd-amb" aria-hidden="true">
          <img src={avatarImg} alt="" draggable={false} />
          <span className="pd-amb-veil" />
        </div>
      )}

      <div className="pd-col">
        {!embedded && (
          <header className="pd-head">
            <button
              type="button"
              className="pd-icon-btn pd-glass"
              aria-label="Back"
              onClick={() => onNavigate("home")}
            >
              {IconBack}
            </button>
            <button
              type="button"
              className="pd-icon-btn pd-glass"
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              aria-pressed={dark}
              onClick={onToggleTheme}
            >
              {dark ? IconSun : IconMoon}
            </button>
          </header>
        )}

        <main className="pd-main">
          {/* Identity — framed avatar (Settings > Picture frame) with
              straddling glass tiles; note pill cycles lab copy. */}
          <section className="pd-hero" aria-labelledby="pd-name">
            <AvatarHero
              geo={frameGeo}
              clipId="pd-frame-clip"
              edgeNote={EDGE_NOTES[edgeIdx]}
              onEdgeNote={() => setEdgeIdx((edgeIdx + 1) % EDGE_NOTES.length)}
            />

            <h1 id="pd-name" className="pd-name">Clara Vance</h1>
            <div className="pd-stats-row">
              <ul className="pd-stats">
                {STATS.map((s) => (
                  <li key={s.label} className="pd-stat-pill pd-glass">
                    <img src={s.img} alt="" draggable={false} />
                    <span>{s.label}</span>
                  </li>
                ))}
              </ul>
              {/* Settings entry: circular gear (44px glass circle, not a
                  pill) beside the three stat cards; opens the separate
                  Settings sub-page (/profile/settings, history-pushed). */}
              <button
                type="button"
                className="pd-icon-btn pd-gear-btn pd-glass"
                aria-label="Settings"
                onClick={onOpenSettings}
              >
                {IconGear}
              </button>
            </div>
          </section>

          {/* On the Desk Mat — open book + coaster + sticky note. */}
          <section className="pd-mat pd-glass" aria-label="On the desk mat">
            <div className="pd-mat-head">
              <span className="pd-mat-label">On the Desk Mat</span>
              <button
                type="button"
                className="pd-sound-pill pd-glass"
                aria-label={`Ambient sound: ${SOUNDS[soundIdx]}. Activate to change sound.`}
                onClick={() => setSoundIdx((soundIdx + 1) % SOUNDS.length)}
              >
                {IconSound}
                <span>{SOUNDS[soundIdx]}</span>
              </button>
            </div>

            <div className="pd-mat-row">
              <button
                type="button"
                className="pd-open-book"
                aria-label="Still Water Cabin, 64 percent read. Open book"
                onClick={() => onOpenDetail(still.slug)}
              >
                <img src={still.coverImg} alt="" draggable={false} />
                <span className="pd-scrim" aria-hidden="true" />
                <span className="pd-open-copy">
                  <span className="pd-open-meta">64% · Open Book</span>
                  <span className="pd-open-title">Still Water Cabin</span>
                </span>
              </button>

              <div className="pd-mat-side">
                <div className="pd-coaster pd-glass" aria-hidden="true">
                  <img src={clay.coverImg} alt="" draggable={false} />
                </div>
                <button
                  type="button"
                  className="pd-sticky pd-glass"
                  aria-label={`Sticky note: ${STICKY_NOTES[noteIdx]} Activate for another note.`}
                  onClick={() => setNoteIdx((noteIdx + 1) % STICKY_NOTES.length)}
                >
                  {STICKY_NOTES[noteIdx]}
                </button>
              </div>
            </div>
          </section>

          {/* Desk accessories — Saved Notes postcard + open-count tile. */}
          <div className="pd-accessories">
            <button
              type="button"
              className="pd-postcard pd-glass"
              aria-label="Saved Notes. Open saved notes"
              onClick={() => onNavigate("library")}
            >
              <span className="pd-postcard-img">
                <img src={clay.coverImg} alt="" draggable={false} />
                <span className="pd-scrim" aria-hidden="true" />
                <span className="pd-postcard-label">Saved Notes</span>
              </span>
            </button>
            <button
              type="button"
              className="pd-notebook pd-glass"
              aria-label="3 Open. Open In Progress"
              onClick={onOpenInProgress}
            >
              {IconBook}
              <span className="pd-notebook-label">3 Open</span>
            </button>
          </div>
        </main>
      </div>

      {!embedded && (
        <nav className="pd-dock" aria-label="Primary">
          <div className="pd-dock-inner" role="tablist" aria-label="Primary">
            <button
              type="button"
              role="tab"
              aria-selected={false}
              aria-label="Home"
              className="pd-dock-item pd-dock-circle pd-glass"
              onClick={() => onNavigate("home")}
            >
              {IconHome}
            </button>
            <div className="pd-dock-group pd-glass">
              <button
                type="button"
                role="tab"
                aria-selected={false}
                className="pd-dock-item"
                onClick={() => onNavigate("library")}
              >
                {IconLibrary}Shelf
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={false}
                className="pd-dock-item"
                onClick={() => onNavigate("progress")}
              >
                {IconLeaf}Ritual
              </button>
              <button
                type="button"
                role="tab"
                aria-selected
                aria-label="Profile"
                className="pd-dock-item pd-dock-avatar on"
                onClick={() => onNavigate("profile")}
              >
                <img src={avatarImg} alt="" draggable={false} decoding="async" fetchPriority="high" />
              </button>
            </div>
          </div>
        </nav>
      )}
    </div>
  );
}
