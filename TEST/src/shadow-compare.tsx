import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./shadow-compare.css";
import coverTimberline from "./assets/cover3.webp";
import coverClay from "./assets/cover6.webp";
import coverStill from "./assets/cover4.webp";

/* TEST ONLY — desktop In Progress shadow toggle (24 Dec 2026).
   One full desktop-pool screen (production composition) with a top
   toggle: "No shadow" = current production frame shadow only;
   "Visible shadow" = proposed stronger bottom drop — black in light
   mode, soft white in dark mode (black is invisible on the dark pool).
   Toggle in/out on the same screen to judge. Mock only — not wired
   into core/; promote the winning values after review. */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
const IconSun = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4 1.4M17.7 6.3l1.4 1.4" /></svg>
);
const IconMoon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>
);

const CARDS = [
  { id: "timberline", cover: coverTimberline, pill: "59% · 2m", pillSide: "right" as const, genre: "Nature · 4 min", title: "First Light on the Timberline", cls: "sc-pos-a", rot: "-6deg" },
  { id: "clay", cover: coverClay, pill: "Up Next", pillSide: "left" as const, genre: "Craft · 6 min", title: "Patience of Wet Clay", cls: "sc-pos-b", rot: "5deg" },
  { id: "still", cover: coverStill, pill: "Up Next", pillSide: "left" as const, genre: "Mystery · 3 min", title: "Still Water Cabin", cls: "sc-pos-c", rot: "-4deg" },
];

function ShadowCompare() {
  const [dark, setDark] = useState(false);
  const [shadow, setShadow] = useState(true);
  return (
    <div className="sc-root" data-theme={dark ? "dark" : "light"}>
      <header className="sc-head">
        <div className="sc-head-copy">
          <h1 className="sc-h1">In Progress — card shadow</h1>
          <p className="sc-sub">Toggle the shadow on and off on the same desktop screen to compare.</p>
        </div>
        <div className="sc-controls">
          <div className="sc-seg sc-glass" role="group" aria-label="Card shadow">
            <button
              type="button"
              className={`sc-seg-btn${!shadow ? " on" : ""}`}
              aria-pressed={!shadow}
              onClick={() => setShadow(false)}
            >
              No shadow
            </button>
            <button
              type="button"
              className={`sc-seg-btn${shadow ? " on" : ""}`}
              aria-pressed={shadow}
              onClick={() => setShadow(true)}
            >
              Visible shadow
            </button>
          </div>
          <button
            type="button"
            className="sc-theme sc-glass"
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            aria-pressed={dark}
            onClick={() => setDark(!dark)}
          >
            {dark ? IconSun : IconMoon}
          </button>
        </div>
      </header>

      <main className="sc-stage" aria-label="In Progress desktop pool preview">
        <p className="sc-centre">
          <span className="sc-centre-title">In Progress</span>
          <span className="sc-centre-sub">Long-press a book to add a note or emoji</span>
        </p>
        {CARDS.map((c) => (
          <div key={c.id} className={`sc-card ${c.cls}`} style={{ ["--sc-rot" as string]: c.rot }}>
            <div className={`sc-frame${shadow ? " sc-frame-shadow" : ""}`}>
              <div className="sc-art">
                <img src={c.cover} alt="" draggable={false} />
                <span className="sc-scrim" aria-hidden="true" />
                <span className={`sc-pill sc-pill-${c.pillSide}`}>{c.pill}</span>
                <span className="sc-copy">
                  <span className="sc-genre">{c.genre}</span>
                  <span className="sc-title">{c.title}</span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </main>

      <p className="sc-foot">TEST toggle preview only · TEST/shadow-compare.html · Production unchanged until you pick a version</p>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ShadowCompare />
  </StrictMode>,
);
