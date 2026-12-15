import { useState, type CSSProperties } from "react";
import { getStory } from "../data/stories";
import thumbTimberline from "../assets/thumb-timberline.webp";
import thumbClay from "../assets/thumb-clay.webp";
import thumbStill from "../assets/thumb-still.webp";
import coverLetters from "../assets/cover-letters.webp";
import coverNightFerry from "../assets/cover-night-ferry.webp";
import moraLogo from "../assets/mora-glass.webp";
import moraLogoDark from "../assets/mora-glass-dark.webp";
import welcomeHaloDark from "../assets/welcome-halo-dark.webp";
import "../styles/welcome.css";

/* Welcome — entry screen at `/` (finalised variant E, promoted locally
   15 Dec 2026 from TEST home-final). B halo-disc layout + 5-card peek
   fan (showcase only — no navigation; hover on fine pointers, or a tap
   toggle on touch, straightens the card and rises it to -2% so
   badge/title clear the bottom edge; tapping the same card again, or
   anywhere else, lowers it back). Open -> /home. There is no
   /welcome route; `/` IS this screen. Theme is App-controlled. */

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
/* fan order left -> right; thematic Asset-cover assignment */
const FIVE: CardStory[] = [
  { slug: "still-water-cabin", title: "Still Water Cabin", genre: "Mystery", minutes: 3, cover: thumbStill },
  { slug: "letters-from-the-conservatory", title: "Letters from the Conservatory", genre: "Letters", minutes: 5, cover: coverLetters },
  { slug: "first-light-on-the-timberline", title: "First Light on the Timberline", genre: "Nature", minutes: 4, cover: thumbTimberline },
  { slug: "the-night-ferry", title: "The Night Ferry", genre: "Mystery", minutes: 4, cover: coverNightFerry },
  { slug: "patience-of-wet-clay", title: "Patience of Wet Clay", genre: "Craft", minutes: 6, cover: thumbClay },
];

interface Props {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onOpen: () => void;
}

export function Welcome({ theme, onToggleTheme, onOpen }: Props) {
  const [openCard, setOpenCard] = useState<string | null>(null);
  const haloStory = getStory("first-light-on-the-timberline");
  /* light mode: halo background is the Timberline story cover itself;
     dark mode: dedicated halo artwork (Asset cover.jpeg, 15 Dec) */
  const haloSrc = theme === "light" ? haloStory.coverImg : welcomeHaloDark;

  return (
    <div className="hv-root" data-theme={theme} data-variant="e" onClick={() => setOpenCard(null)}>
      <div className="ambient-stack" aria-hidden="true">
        <div className="ambient-layer on" style={{ "--glow": haloStory.glow } as CSSProperties} />
      </div>
      <div className="hv-halo" aria-hidden="true"><img key={haloSrc} src={haloSrc} alt="" /></div>

      <button
        type="button"
        className="hv-theme-btn"
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        onClick={onToggleTheme}
      >
        {theme === "dark" ? IconSun : IconMoon}
      </button>

      <div className="hv-welcome hv-e">
        <div className="hv-halo-disc" aria-hidden="true"><img src={haloSrc} alt="" /></div>
        <div className="hv-wm-copy">
          <img className="hv-wm-logo" src={theme === "light" ? moraLogoDark : moraLogo} alt="Mora" />
          <h1 className="hv-wm-h1">{HEADLINE_A}<br />{HEADLINE_B}</h1>
          <p className="hv-wm-sub">{SUB}</p>
          <button type="button" className="hv-begin-pill" onClick={onOpen}>
            {IconBook}Open
          </button>
        </div>
        <div className="hv-e-fan">
          {FIVE.map((s, i) => (
            <button
              key={s.slug}
              type="button"
              className={`hv-e-card p${i + 1}${openCard === s.slug ? " is-open" : ""}`}
              aria-pressed={openCard === s.slug}
              aria-label={`${s.title}, ${s.minutes} min, ${s.genre}`}
              onClick={(e) => {
                e.stopPropagation();
                setOpenCard((cur) => (cur === s.slug ? null : s.slug));
              }}
            >
              <img src={s.cover} alt="" decoding="async" draggable={false} />
              <span className="hv-d-grad" />
              <span className="hv-d-cardfoot">
                <span className="hv-d-badge">{s.minutes} min · {s.genre}</span>
                <span className="hv-d-cardtitle">{s.title}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
