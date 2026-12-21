import { StrictMode, useState, type CSSProperties } from "react";
import { createRoot } from "react-dom/client";
import "./home-variants.css";
import cover2 from "./assets/cover2.webp";
import cover3 from "./assets/cover3.webp";
import cover4 from "./assets/cover4.webp";
import cover5 from "./assets/cover5.webp";
import cover6 from "./assets/cover6.webp";
import ambTimberline from "./assets/amb-timberline.webp";
import moraLogo from "./assets/mora-glass.svg";
import moraLogoDark from "./assets/mora-glass-dark.svg";

/* TEST ONLY — finalised welcome screen (variant E standalone, 15 Dec 2026).
   Extracted from home-variants.tsx with markup/classes/styles identical to
   E (stylesheet shared verbatim): B halo-disc layout + D 5-card peek stack
   (peeks 47/40/30/40/47) + B hover straightening to translateY(-2%) so
   badge/title clear the bottom edge; production copy, Open -> dashboard
   home (/home-dash.html), no microline, theme toggle top-right persisted
   under dash-theme (shared with dashboard). Light mode: dark-glyph logo
   (height-matched in CSS) + cover3 halo; dark mode: light-glass logo +
   amb derivative halo. Cards are a non-interactive showcase.
   Not wired to core/. */

const ic = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
const IconBook = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>);
const IconSun = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
const IconMoon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>);

const HEADLINE_A = "Read a little.";
const HEADLINE_B = "Finish something every day.";
const SUB = "One short read a day, sized to what you can finish.";

interface CardStory {
  slug: string; title: string; genre: string; minutes: number; cover: string;
}
/* fan order left -> right; thematic Asset-cover assignment (see variants) */
const FIVE: CardStory[] = [
  { slug: "still-water-cabin", title: "Still Water Cabin", genre: "Mystery", minutes: 3, cover: cover4 },
  { slug: "letters-from-the-conservatory", title: "Letters from the Conservatory", genre: "Letters", minutes: 5, cover: cover2 },
  { slug: "first-light-on-the-timberline", title: "First Light on the Timberline", genre: "Nature", minutes: 4, cover: cover3 },
  { slug: "the-night-ferry", title: "The Night Ferry", genre: "Mystery", minutes: 4, cover: cover5 },
  { slug: "patience-of-wet-clay", title: "Patience of Wet Clay", genre: "Craft", minutes: 6, cover: cover6 },
];
/* halo follows Timberline (centre card): light = its cover, dark = amb */
const HALO = { cover: cover3, amb: ambTimberline, glow: "232,168,108" };

function App() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try { return localStorage.getItem("dash-theme") === "light" ? "light" : "dark"; } catch { return "dark"; }
  });
  const toggleTheme = () =>
    setTheme((t) => {
      const n = t === "dark" ? "light" : "dark";
      try { localStorage.setItem("dash-theme", n); } catch { /* private mode */ }
      return n;
    });

  const openDashboard = () => { window.location.href = "/home-dash.html"; };
  const haloSrc = theme === "light" ? HALO.cover : HALO.amb;

  return (
    <div className="hv-root" data-theme={theme} data-variant="e">
      <div className="ambient-stack" aria-hidden="true">
        <div className="ambient-layer on" style={{ "--glow": HALO.glow } as CSSProperties} />
      </div>
      <div className="hv-halo" aria-hidden="true"><img key={haloSrc} src={haloSrc} alt="" /></div>

      <button
        type="button"
        className="hv-theme-btn"
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        onClick={toggleTheme}
      >
        {theme === "dark" ? IconSun : IconMoon}
      </button>

      <div className="hv-welcome hv-e">
        <div className="hv-halo-disc" aria-hidden="true"><img src={haloSrc} alt="" /></div>
        <div className="hv-wm-copy">
          <img className="hv-wm-logo" src={theme === "light" ? moraLogoDark : moraLogo} alt="Mora" />
          <h1 className="hv-wm-h1">{HEADLINE_A}<br />{HEADLINE_B}</h1>
          <p className="hv-wm-sub">{SUB}</p>
          <button type="button" className="hv-begin-pill" onClick={openDashboard}>
            {IconBook}Open
          </button>
        </div>
        <div className="hv-e-fan" aria-hidden="true">
          {FIVE.map((s, i) => (
            <div key={s.slug} className={`hv-e-card p${i + 1}`}>
              <img src={s.cover} alt="" />
              <span className="hv-d-grad" />
              <span className="hv-d-cardfoot">
                <span className="hv-d-badge">{s.minutes} min · {s.genre}</span>
                <span className="hv-d-cardtitle">{s.title}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode><App /></StrictMode>,
);
