import { StrictMode, useState, type CSSProperties } from "react";
import { createRoot } from "react-dom/client";
import "./navbar.css";
import thumbTimberline from "./assets/thumb-timberline.jpg";
import thumbClay from "./assets/thumb-clay.jpg";
import thumbStill from "./assets/thumb-still.jpg";

/* TEST ONLY — persistent navbar (13 Dec 2026, user request).
   Proposal: the Mobile D dock (Today circle + Shelf/Ritual group) stays
   pinned at the bottom on Home, Shelf AND Ritual. Shelf and Ritual are
   disconnected placeholders for now — tapping either shows a small
   "coming in the next build" system message, no screen content. The Today
   circle keeps its Liquid Glass frame even when inactive. Detail/Reader
   stay immersive (not shown here). Not wired to core/. */

const ic = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const SunIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
const MoonIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>
);
const HomeIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 10.5L12 3.8l8 6.7" /><path d="M6.2 9.2V19a1.8 1.8 0 0 0 1.8 1.8h8A1.8 1.8 0 0 0 17.8 19V9.2" /><path d="M9.8 20.8v-5.6a2.2 2.2 0 0 1 4.4 0v5.6" /></svg>
);
const LibraryIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M4 9h16" /></svg>
);
const LeafIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M5 19C5 10 12 4 20 4c0 8-6 15-15 15z" /><path d="M5 19c3-6 7-9.5 11-11" /></svg>
);

interface Story {
  img: string;
  genre: string;
  minutes: number;
  author: string;
  title: string;
  excerpt: string;
  glow: string;
}

const STORIES: Story[] = [
  { img: thumbTimberline, genre: "Nature", minutes: 4, author: "Elena Rostova", title: "First Light on the Timberline", excerpt: "Why the quiet hour before sunrise above the tree line resets our sense of scale.", glow: "232,168,108" },
  { img: thumbClay, genre: "Craft", minutes: 6, author: "Kenji Sato", title: "Patience of Wet Clay", excerpt: "What throwing stoneware by hand teaches an impatient mind about unhurried repetition.", glow: "196,120,84" },
  { img: thumbStill, genre: "Mystery", minutes: 3, author: "Maren Solberg", title: "Still Water Cabin", excerpt: "Three quiet evenings by a still mountain lake with only a lantern and a notebook.", glow: "88,138,118" },
];

type Screen = "today" | "shelf" | "ritual";
type Theme = "dark" | "light";

function HomeScreen({ active, setActive }: { active: number; setActive: (i: number) => void }) {
  const cardStyle = (idx: number, s: Story): CSSProperties => {
    let off = idx - active;
    if (off > 1) off -= STORIES.length;
    if (off < -1) off += STORIES.length;
    const center = off === 0;
    return {
      transform: center
        ? "translateX(0) translateY(0) rotate(0deg) scale(1)"
        : `translateX(${off * 118}px) translateY(14px) rotate(${off * 6}deg) scale(.92)`,
      filter: center ? "none" : "brightness(.82)",
      zIndex: center ? 30 : 10,
      boxShadow: `0 ${center ? 30 : 16}px ${center ? 64 : 36}px -14px rgba(${s.glow},${center ? ".60" : ".38"}), 0 8px 22px -8px rgba(0,0,0,.30)`,
    };
  };

  return (
    <div className="nb-home">
      <div className="nb-fan" aria-label="Today's curated reads">
        {STORIES.map((s, i) => (
          <button
            key={s.title}
            type="button"
            className="nb-card"
            style={cardStyle(i, s)}
            aria-label={`${s.title}, ${s.minutes} min read`}
            onClick={() => setActive(i)}
          >
            <img src={s.img} alt="" draggable={false} />
            <span className="nb-card-top">
              <span className="nb-pill">{s.genre}</span>
              <span className="nb-pill">{s.minutes} min</span>
            </span>
            <span className="nb-card-bottom">
              <span className="nb-author">{s.author}</span>
              <span className="nb-card-title">{s.title}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="nb-dots" aria-hidden="true">
        {STORIES.map((s, i) => (
          <span key={s.title} className={`nb-dot${i === active ? " on" : ""}`} />
        ))}
      </div>
      <p className="nb-excerpt">{STORIES[active].excerpt}</p>
    </div>
  );
}

function PlaceholderScreen({ tab }: { tab: "shelf" | "ritual" }) {
  const copy = {
    shelf: {
      icon: LibraryIcon,
      title: "Shelf is coming in the next build",
      body: "Your saved books will live here. This step is in progress right now.",
    },
    ritual: {
      icon: LeafIcon,
      title: "Ritual is coming in the next build",
      body: "Your reading progress will live here. This step is in progress right now.",
    },
  }[tab];
  return (
    <div className="nb-placeholder">
      <div className="nb-ph-icon nb-glass" aria-hidden="true">{copy.icon}</div>
      <h1 className="nb-ph-title">{copy.title}</h1>
      <p className="nb-ph-body">{copy.body}</p>
    </div>
  );
}

function App() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [screen, setScreen] = useState<Screen>("today");
  const [active, setActive] = useState(0);

  return (
    <div className="nb-page" data-theme={theme}>
      <header className="nb-top">
        <div>
          <p className="nb-page-kicker">TEST · not wired to core</p>
          <h1 className="nb-page-title">Persistent navbar</h1>
        </div>
        <div className="nb-switch" role="group" aria-label="Theme">
          <button type="button" aria-pressed={theme === "dark"} onClick={() => setTheme("dark")}>Dark</button>
          <button type="button" aria-pressed={theme === "light"} onClick={() => setTheme("light")}>Light</button>
        </div>
      </header>

      <div className="nb-phone" data-screen={screen}>
        <img key={screen === "today" ? STORIES[active].img : screen} className="nb-halo" src={screen === "today" ? STORIES[active].img : STORIES[2].img} alt="" aria-hidden="true" />
        <div className="nb-col">
          <header className="nb-head">
            <button
              type="button"
              className="nb-icon-btn nb-glass"
              aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            >
              {theme === "light" ? MoonIcon : SunIcon}
            </button>
          </header>

          <div className="nb-scroll">
            {screen === "today" && <HomeScreen active={active} setActive={setActive} />}
            {screen === "shelf" && <PlaceholderScreen tab="shelf" />}
            {screen === "ritual" && <PlaceholderScreen tab="ritual" />}
          </div>

          {/* THE persistent navbar — same element on all three screens */}
          <nav className="nb-dock-wrap" aria-label="Primary">
            <div className="nb-dock">
              <button
                type="button"
                className={`nb-dock-item nb-circle-item${screen === "today" ? " dock-active" : ""}`}
                aria-label="Home"
                aria-current={screen === "today" ? "page" : undefined}
                onClick={() => setScreen("today")}
              >
                {HomeIcon}
              </button>
              <div className="nb-dock-group nb-glass">
                <button
                  type="button"
                  className={`nb-dock-item${screen === "shelf" ? " dock-active" : ""}`}
                  aria-current={screen === "shelf" ? "page" : undefined}
                  onClick={() => setScreen("shelf")}
                >
                  {LibraryIcon}Shelf
                </button>
                <button
                  type="button"
                  className={`nb-dock-item${screen === "ritual" ? " dock-active" : ""}`}
                  aria-current={screen === "ritual" ? "page" : undefined}
                  onClick={() => setScreen("ritual")}
                >
                  {LeafIcon}Ritual
                </button>
              </div>
            </div>
          </nav>
        </div>
      </div>

      <footer className="nb-notes">
        <p><b>One dock, three screens.</b> Tap Shelf / Ritual / Today below — the navbar never moves; only the content above it swaps, and the smoked selection follows you. The Today circle keeps its Liquid Glass frame even when inactive.</p>
        <p><b>Shelf &amp; Ritual are disconnected placeholders</b> (“coming in the next build”) until their contents are specced. No Back buttons anywhere — the dock is the navigation; headers keep just the theme toggle.</p>
        <p className="nb-dim">Detail and Reader would stay immersive with their own back buttons — say the word if you want the dock there too. Desktop C has no dock today, so this test is the mobile frame; desktop can stay as-is or gain the pill later.</p>
      </footer>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
