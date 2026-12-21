import { StrictMode, useRef, useState, type CSSProperties } from "react";
import { createRoot } from "react-dom/client";
import "./mobile-avatar-base.css";
import "./mobile-avatar.css";
import thumbTimberline from "./assets/ma-thumb-timberline.webp";
import thumbClay from "./assets/ma-thumb-clay.webp";
import thumbStill from "./assets/ma-thumb-still.webp";
import ambTimberline from "./assets/ma-amb-timberline.webp";
import ambClay from "./assets/ma-amb-clay.webp";
import ambStill from "./assets/ma-amb-still.webp";
import avatarImg from "./assets/ma-avatar.webp";

/* TEST ONLY — current Mobile D home (exact copy of the shipped core
   PhoneD layout + phone-d.css, 15 Dec 2026) with five candidate placements
   for the Profile avatar. Not wired into core/; no core files changed.
   Toggle (top-centre test bar): A Header left · B Header pair ·
   C Dock left · D Dock right · E Inside dock group.
   `?p=B` opens a placement directly, `?clean=1` hides the test bar.
   Theme toggle (☀/☾ top-right) is functional, shared `dash-theme` key. */

interface Story {
  slug: string;
  title: string;
  author: string;
  genre: string;
  minutes: number;
  excerpt: string;
  glow: string;
  thumb: string;
  amb: string;
}
/* same order + metadata + new artwork as core/src/data/stories.ts */
const STORIES: Story[] = [
  {
    slug: "first-light-on-the-timberline",
    title: "First Light on the Timberline",
    author: "Elena Rostova",
    genre: "Nature",
    minutes: 4,
    excerpt: "Why the quiet hour before sunrise above the tree line resets our sense of scale.",
    glow: "232,168,108",
    thumb: thumbTimberline,
    amb: ambTimberline,
  },
  {
    slug: "patience-of-wet-clay",
    title: "Patience of Wet Clay",
    author: "Kenji Sato",
    genre: "Craft",
    minutes: 6,
    excerpt: "What throwing stoneware by hand teaches an impatient mind about unhurried repetition.",
    glow: "214,156,92",
    thumb: thumbClay,
    amb: ambClay,
  },
  {
    slug: "still-water-cabin",
    title: "Still Water Cabin",
    author: "Maren Solberg",
    genre: "Mystery",
    minutes: 3,
    excerpt: "Three quiet evenings by a still mountain lake with only a lantern and a notebook.",
    glow: "70,110,160",
    thumb: thumbStill,
    amb: ambStill,
  },
];

const ic = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
const SunIcon = (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
);
const MoonIcon = (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>
);
/* same corrected Home glyph as core/components/icons.tsx */
const HomeIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4.5 10.8L12 3.8l7.5 7" /><path d="M6 9.5v9.3a1.7 1.7 0 0 0 1.7 1.7h8.6a1.7 1.7 0 0 0 1.7-1.7V9.5" /><path d="M9.8 20.5v-4.9a2.2 2.2 0 0 1 4.4 0v4.9" /></svg>
);
const LibraryIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 20V7a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2z" /><path d="M4 20a2 2 0 0 1 2-2h13" /><path d="M8 9h7" /></svg>
);
const LeafIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M5 19C5 10 12 4 20 4c0 8-6 15-15 15z" /><path d="M5 19c3-6 7-9.5 11-11" /></svg>
);

type Placement = "A" | "B" | "C" | "D" | "E";
const PLACEMENTS: { id: Placement; name: string }[] = [
  { id: "A", name: "Header left" },
  { id: "B", name: "Header pair" },
  { id: "C", name: "Dock left" },
  { id: "D", name: "Dock right" },
  { id: "E", name: "Inside dock group" },
];

function AvatarButton({ className = "" }: { className?: string }) {
  return (
    <button type="button" className={`ma-avatar ${className}`} aria-label="Profile">
      <img src={avatarImg} alt="" draggable={false} />
    </button>
  );
}

function MobileAvatarHome() {
  const params = new URLSearchParams(window.location.search);
  const p0 = params.get("p");
  const clean = params.get("clean") === "1";
  const [placement, setPlacement] = useState<Placement>(
    p0 === "A" || p0 === "B" || p0 === "C" || p0 === "D" || p0 === "E" ? p0 : "A",
  );
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try { return localStorage.getItem("dash-theme") === "dark" ? "dark" : "light"; } catch { return "light"; }
  });
  const [active, setActive] = useState(0);
  const touchX = useRef<number | null>(null);
  const story = STORIES[active];

  const toggleTheme = () =>
    setTheme((t) => {
      const n: "light" | "dark" = t === "light" ? "dark" : "light";
      try { localStorage.setItem("dash-theme", n); } catch { /* private mode */ }
      return n;
    });
  const advance = (dir: 1 | -1) => setActive((a) => (a + dir + STORIES.length) % STORIES.length);

  /* identical to core PhoneD.cardStyle */
  const cardStyle = (idx: number, s: Story): CSSProperties => {
    let off = idx - active;
    if (off > 1) off -= STORIES.length;
    if (off < -1) off += STORIES.length;
    const center = off === 0;
    return {
      transform: center
        ? "translateX(0) translateY(0) rotate(0deg) scale(1)"
        : `translateX(${off * 118}px) translateY(14px) rotate(${off * 6}deg) scale(.92)`,
      opacity: 1,
      zIndex: center ? 30 : 10,
      boxShadow: `0 ${center ? 30 : 16}px ${center ? 64 : 36}px -14px rgba(${s.glow},${center ? ".60" : ".38"}), 0 8px 22px -8px rgba(0,0,0,.30)`,
    };
  };

  const info = PLACEMENTS.find((p) => p.id === placement)!;

  return (
    <div className={`ma-root${clean ? " ma-clean" : ""}`} data-theme={theme}>
      {!clean && (
        <div className="ma-test" role="group" aria-label="Avatar placement">
          <div className="ma-test-pill">
            {PLACEMENTS.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={placement === p.id}
                onClick={() => setPlacement(p.id)}
              >
                {p.id}
              </button>
            ))}
          </div>
          <span className="ma-test-cap"><b>{info.id}</b> · {info.name}</span>
        </div>
      )}

      {/* exact current core mobile home markup (PhoneD + DockNav) */}
      <div className="phone ma-phone" data-theme={theme} data-variant="d">
        <div className="ambient-stack" aria-hidden="true">
          {STORIES.map((s, i) => (
            <div
              key={s.slug}
              className={`ambient-layer${i === active ? " on" : ""}`}
              style={{ "--glow": s.glow } as CSSProperties}
            />
          ))}
        </div>
        <div className="halo" aria-hidden="true"><img key={story.amb} src={story.amb} alt="" /></div>

        <header className={`top no-title${placement === "A" ? " ma-head-split" : ""}`}>
          {placement === "A" && <AvatarButton className="icon-circle glass" />}
          <div className="head-pills">
            {placement === "B" && <AvatarButton className="icon-circle glass" />}
            <button
              type="button"
              className="icon-circle glass glass-refract"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              onClick={toggleTheme}
            >
              {theme === "dark" ? SunIcon : MoonIcon}
            </button>
          </div>
        </header>

        <main className="stage">
          <section
            className="carousel"
            aria-label="Today's curated reads"
            onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > 48) advance(dx < 0 ? 1 : -1);
              touchX.current = null;
            }}
          >
            <div className="fan-stage">
              {STORIES.map((s, i) => (
                <button
                  key={s.slug}
                  type="button"
                  className="fan-card"
                  style={cardStyle(i, s)}
                  aria-label={`${s.title}, ${s.minutes} min read`}
                  onClick={() => (i === active ? undefined : setActive(i))}
                >
                  <img src={s.thumb} alt="" draggable={false} decoding="async" />
                  <span className="card-dim" style={{ opacity: i === active ? 0 : 0.18 }} />
                  <span className="card-top">
                    <span className="tag card-pill">{s.genre}</span>
                    <span className="tag card-pill">{s.minutes} min</span>
                  </span>
                  <span className="card-bottom">
                    <span>
                      <span className="card-author" style={{ display: "block" }}>{s.author}</span>
                      <span className="card-title" style={{ display: "block" }}>{s.title}</span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </section>

          <div className="dots" role="tablist" aria-label="Story position">
            {STORIES.map((s, i) => (
              <button
                key={s.slug}
                type="button"
                className={`dot${i === active ? " on" : ""}`}
                aria-label={`Story ${i + 1}: ${s.title}`}
                aria-current={i === active || undefined}
                onClick={() => setActive(i)}
              />
            ))}
          </div>
          <p className="excerpt">{story.excerpt}</p>
        </main>

        <nav className="dock-wrap" aria-label="Primary">
          <div className="dock-d" role="tablist" aria-label="Primary">
            {placement === "C" && <AvatarButton className="dock-item-d circle-item" />}
            <button
              type="button"
              role="tab"
              aria-selected="true"
              aria-label="Home"
              className="dock-item-d circle-item dock-active"
            >
              {HomeIcon}
            </button>
            <div className="dock-group glass glass-refract">
              <button type="button" role="tab" aria-selected="false" className="dock-item-d">
                {LibraryIcon}Shelf
              </button>
              <button type="button" role="tab" aria-selected="false" className="dock-item-d">
                {LeafIcon}Ritual
              </button>
              {placement === "E" && (
                <AvatarButton className="dock-item-d ma-dock-avatar-item" />
              )}
            </div>
            {placement === "D" && <AvatarButton className="dock-item-d circle-item" />}
          </div>
        </nav>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode><MobileAvatarHome /></StrictMode>,
);
