import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./buttons.css";
import cover from "./assets/still-water-cabin-cover.jpg";

/* TEST ONLY — button A/B.
   Left  = Mobile D exactly as locked in TEST (mobile.html, src/index.css).
   Right = what core/ ships today (gate base + reduced rim/gloss/volume).
   Same markup, same backdrop, only the glass recipe differs. Pick one. */

const ic = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const BackIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M15 5l-7 7 7 7" /></svg>
);
const SunIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
const HeartIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M12 20s-7-4.4-7-9a4 4 0 017-2.6A4 4 0 0119 11c0 4.6-7 9-7 9z" /></svg>
);
const TrashIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" /></svg>
);
const LibraryIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M4 9h16" /></svg>
);
const LeafIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M5 19C5 10 12 4 20 4c0 8-6 15-15 15z" /><path d="M5 19c3-6 7-9.5 11-11" /></svg>
);

type Recipe = "test" | "core";

function Specimen({ recipe }: { recipe: Recipe }) {
  const core = recipe === "core";
  return (
    <section className={`cmp-col${core ? " rimmed" : ""}`} data-recipe={recipe}>
      <header className="cmp-head">
        <h2>{core ? "Current · core/" : "Mobile D · TEST"}</h2>
        <p>{core ? "gate base + reduced rim / gloss" : "mobile.html as locked"}</p>
      </header>

      <div className="cmp-stage">
        <img className="cmp-bg" src={cover} alt="" />
        <div className="cmp-scrim" />

        <div className="cmp-stack">
          <div className="cmp-row cmp-row--tight">
            <button type="button" className="cmp-icon cmp-glass" aria-label="Back">{BackIcon}</button>
            <button type="button" className="cmp-icon cmp-glass" aria-label="Theme">{SunIcon}</button>
          </div>

          <div className="cmp-row cmp-row--tight">
            <span className="cmp-cardpill">Featured</span>
            <span className="cmp-cardpill">4 min</span>
          </div>

          <button type="button" className="cmp-primary">Begin 4 min read</button>

          <button type="button" className="cmp-glass cmp-wide">Read the full story</button>

          <div className="cmp-row">
            <button type="button" className="cmp-glass cmp-half">{HeartIcon}214</button>
            <button type="button" className="cmp-glass cmp-half">{TrashIcon}Remove from shelf</button>
          </div>

          <div className="cmp-dock">
            <button type="button" className="cmp-dock-item cmp-dock-active" aria-label="Today">{SunIcon}</button>
            <div className="cmp-dock-group cmp-glass">
              <button type="button" className="cmp-dock-item">{LibraryIcon}Archive</button>
              <button type="button" className="cmp-dock-item">{LeafIcon}Ritual</button>
            </div>
          </div>

          <span className="cmp-chip cmp-glass">6d · 4m</span>
        </div>
      </div>
    </section>
  );
}

function App() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  return (
    <div className="cmp-page" data-theme={theme}>
      <header className="cmp-top">
        <div>
          <p className="cmp-kicker">TEST · not wired to core</p>
          <h1 className="cmp-title">Buttons, side by side</h1>
        </div>
        <div className="cmp-switch" role="group" aria-label="Theme">
          <button type="button" aria-pressed={theme === "dark"} onClick={() => setTheme("dark")}>Dark</button>
          <button type="button" aria-pressed={theme === "light"} onClick={() => setTheme("light")}>Light</button>
        </div>
      </header>

      <div className="cmp-grid">
        <Specimen recipe="test" />
        <Specimen recipe="core" />
      </div>

      <footer className="cmp-notes">
        <p><b>Left (Mobile D)</b> — white inner light up to <code>.92</code>, no rim ring, no volume layer, blur 28px.</p>
        <p><b>Right (core)</b> — inner light <code>.13–.20</code>, masked 1.5px rim ring, top gloss ≤.09, blur 24px.</p>
        <p className="cmp-dim">Same markup, same backdrop. Toggle theme to compare both states.</p>
      </footer>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
