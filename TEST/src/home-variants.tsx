import { StrictMode, useState, type CSSProperties } from "react";
import { createRoot } from "react-dom/client";
import "./home-variants.css";
import cover2 from "./assets/cover2.webp";
import cover3 from "./assets/cover3.webp";
import cover4 from "./assets/cover4.webp";
import cover5 from "./assets/cover5.webp";
import cover6 from "./assets/cover6.webp";
import ambStill from "./assets/amb-still.webp";
import ambTimberline from "./assets/amb-timberline.webp";
import ambClay from "./assets/amb-clay.webp";
import moraLogo from "./assets/mora-glass.svg";
import moraLogoDark from "./assets/mora-glass-dark.svg";

/* TEST ONLY — four WELCOME-screen variants (A/B/C/D toggle, centred),
   15 Dec 2026. Site map: link → Welcome ("Open") → Dashboard home
   (home-dash.html) → Detail → Reader. All variants carry the production
   copy from morareading.vercel.app (core Desktop C): headline, sub,
   Open, microline. Cards are a non-interactive showcase (hover lift
   only). D is the Stitch "Warm Alabaster & Amber Halo" frame with five
   cards peeking halfway from the bottom; hovering pops them up with a
   smooth spring, cascading one by one. Tokens/glass mirror core.
   Not wired to core/. */

const ic = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
const IconBook = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>);
const IconArrowRight = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 12h15" /><path d="M13 5l7 7-7 7" /></svg>);
const IconSun = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
const IconMoon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>);

const HEADLINE_A = "Read a little.";
const HEADLINE_B = "Finish something every day.";
const SUB = "One short read a day, sized to what you can finish.";
const MICRO = "2 · 3 · 5 · 10 · 15 min — grows as you finish";

interface Story {
  slug: string; title: string; author: string; genre: string; minutes: number;
  cover: string; amb: string; glow: string; imgFilter?: string;
}
/* Card art: user's Asset covers, assigned thematically (Still=whale cover4,
   Letters=sun emblem cover2, Timberline=first-light windows cover3,
   Night Ferry=paper boats cover5, Clay=golden figure cover6; cover1 cats
   and cover7 portrait reserved for future stories). Same per-story art
   on home-dash. */
const STORIES: Story[] = [
  { slug: "still-water-cabin", title: "Still Water Cabin", author: "Maren Solberg", genre: "Mystery", minutes: 3, cover: cover4, amb: ambStill, glow: "70,110,160" },
  { slug: "first-light-on-the-timberline", title: "First Light on the Timberline", author: "Elena Rostova", genre: "Nature", minutes: 4, cover: cover3, amb: ambTimberline, glow: "232,168,108" },
  { slug: "patience-of-wet-clay", title: "Patience of Wet Clay", author: "Kenji Sato", genre: "Craft", minutes: 6, cover: cover6, amb: ambClay, glow: "214,156,92" },
];
/* D/E showcase fillers — "Letters from the Conservatory" is from the Stitch
   frame itself; "The Night Ferry" is invented placeholder copy. */
const EXTRA: Story[] = [
  { slug: "letters-from-the-conservatory", title: "Letters from the Conservatory", author: "—", genre: "Letters", minutes: 5, cover: cover2, amb: ambTimberline, glow: "232,168,108" },
  { slug: "the-night-ferry", title: "The Night Ferry", author: "—", genre: "Mystery", minutes: 4, cover: cover5, amb: ambStill, glow: "88,138,118" },
];
const FIVE: Story[] = [STORIES[0], EXTRA[0], STORIES[1], EXTRA[1], STORIES[2]];

type Variant = "a" | "b" | "c" | "d" | "e";

function glowShadow(s: Story, front: boolean): string {
  return front
    ? `0 34px 72px -16px rgba(${s.glow},.55), 0 10px 28px -10px rgba(0,0,0,.55)`
    : `0 18px 44px -16px rgba(${s.glow},.35), 0 8px 22px -8px rgba(0,0,0,.5)`;
}

/* Mobile D card internals: genre pill top-left, minutes top-right,
   author + serif title bottom over scrim. */
function CardInner({ s }: { s: Story }) {
  return (
    <>
      <img src={s.cover} alt="" style={s.imgFilter ? { filter: s.imgFilter } : undefined} />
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
    </>
  );
}

function App() {
  const [variant, setVariant] = useState<Variant>("e"); // winning combo: B layout + D stack + A hover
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
  const haloStory = STORIES[1];
  /* light mode: halo background is the story cover itself (cover3);
     dark mode keeps the soft 320px amb derivative */
  /* C dark mode: golden cover6 halo (yellow hue); E dark: amb derivative */
  const haloSrc = variant === "c" && theme === "dark" ? cover6 : theme === "light" ? haloStory.cover : haloStory.amb;

  const themeBtn = (
    <button
      type="button"
      className="hv-theme-btn"
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggleTheme}
    >
      {theme === "dark" ? IconSun : IconMoon}
    </button>
  );

  const copyBlock = (
    <>
      <img className="hv-wm-logo" src={theme === "light" ? moraLogoDark : moraLogo} alt="Mora" />
      <h1 className="hv-wm-h1">{HEADLINE_A}<br />{HEADLINE_B}</h1>
      <p className="hv-wm-sub">{SUB}</p>
      <button type="button" className="hv-begin-pill" onClick={openDashboard}>
        {IconBook}Open
      </button>
      {variant !== "e" && variant !== "c" && <p className="hv-wm-micro">{MICRO}</p>}
    </>
  );

  /* A — Editorial centre: logo, headline, Open, fully-visible mini fan */
  const viewA = (
    <div className="hv-welcome hv-a2">
      <div className="hv-wm-copy">{copyBlock}</div>
      <div className="hv-wm-fan" aria-hidden="true">
        {STORIES.map((s, i) => {
          const off = i - 1;
          const front = off === 0;
          const tr = front
            ? "translate(-50%, 0) rotate(0deg) scale(1)"
            : `translate(calc(-50% + ${off * 198}px), 0) rotate(${off * 4}deg) scale(.93)`;
          return (
            <div key={s.slug} className="hv-wm-fanwrap" style={{ transform: tr, zIndex: front ? 3 : 2 }}>
              <div className="hv-wm-card" style={{ boxShadow: glowShadow(s, front) }}>
                <CardInner s={s} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  /* B — Halo ring: giant blurred disc behind the copy, arc of cards
     peeking from the bottom edge, straightening on hover */
  const viewB = (
    <div className="hv-welcome hv-b2">
      <div className="hv-halo-disc" aria-hidden="true"><img src={haloSrc} alt="" /></div>
      <div className="hv-wm-copy">{copyBlock}</div>
      <div className="hv-arc" aria-hidden="true">
        {STORIES.map((s, i) => (
          <div key={s.slug} className={`hv-arc-card arc-${["l", "f", "r"][i]}`} style={{ boxShadow: glowShadow(s, i === 1) }}>
            <CardInner s={s} />
          </div>
        ))}
      </div>
    </div>
  );

  /* C (new, 15 Dec) — exact E clone (layout, fan, B hover, logo, no
     microline) except the halo background: light mode = D's alabaster
     amber horizon (.hv-c2new-horizon, disc/wash hidden); dark mode =
     cover6 golden halo via haloSrc. */
  const viewC = (
    <div className="hv-welcome hv-e hv-c2new">
      <div className="hv-c2new-horizon" aria-hidden="true" />
      <div className="hv-halo-disc" aria-hidden="true"><img src={haloSrc} alt="" /></div>
      <div className="hv-wm-copy">{copyBlock}</div>
      <div className="hv-e-fan" aria-hidden="true">
        {FIVE.map((s, i) => (
          <div key={s.slug} className={`hv-e-card p${i + 1}`}>
            <img src={s.cover} alt="" style={s.imgFilter ? { filter: s.imgFilter } : undefined} />
            <span className="hv-d-grad" />
            <span className="hv-d-cardfoot">
              <span className="hv-d-badge">{s.minutes} min · {s.genre}</span>
              <span className="hv-d-cardtitle">{s.title}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  /* D — Stitch alabaster: brand + production headline, 5 cards peeking
     halfway from the bottom; hover pops them up (fan cascade + single-card
     spring). Non-interactive showcase. */
  const viewD = (
    <div className="hv-d">
      <div className="hv-d-horizon" aria-hidden="true" />
      <header className="hv-d-head">
        <h1 className="hv-d-brand">Mora.</h1>
        <p className="hv-d-h1">{HEADLINE_A} {HEADLINE_B}</p>
        <p className="hv-d-sub">{SUB}</p>
        <button type="button" className="hv-d-cta" onClick={openDashboard}>
          Open
          <span className="hv-d-cta-arrow" aria-hidden="true">{IconArrowRight}</span>
        </button>
        <p className="hv-wm-micro hv-d-micro">{MICRO}</p>
      </header>
      <div className="hv-d-fan" aria-hidden="true">
        {FIVE.map((s, i) => (
          <div key={s.slug} className={`hv-d-card p${i + 1}`}>
            <img src={s.cover} alt="" style={s.imgFilter ? { filter: s.imgFilter } : undefined} />
            <span className="hv-d-grad" />
            <span className="hv-d-cardfoot">
              <span className="hv-d-badge">{s.minutes} min · {s.genre}</span>
              <span className="hv-d-cardtitle">{s.title}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  /* E — combo: B's halo-disc layout + D's 5-card peek stack + B's
     per-card hover (straighten + rise to 10%, individual spring) */
  const viewE = (
    <div className="hv-welcome hv-e">
      <div className="hv-halo-disc" aria-hidden="true"><img src={haloSrc} alt="" /></div>
      <div className="hv-wm-copy">{copyBlock}</div>
      <div className="hv-e-fan" aria-hidden="true">
        {FIVE.map((s, i) => (
          <div key={s.slug} className={`hv-e-card p${i + 1}`}>
            <img src={s.cover} alt="" style={s.imgFilter ? { filter: s.imgFilter } : undefined} />
            <span className="hv-d-grad" />
            <span className="hv-d-cardfoot">
              <span className="hv-d-badge">{s.minutes} min · {s.genre}</span>
              <span className="hv-d-cardtitle">{s.title}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="hv-root" data-theme={theme} data-variant={variant}>
      {variant !== "d" && (
        <>
          <div className="ambient-stack" aria-hidden="true">
            <div className="ambient-layer on" style={{ "--glow": haloStory.glow } as CSSProperties} />
          </div>
          <div className="hv-halo" aria-hidden="true"><img key={haloSrc} src={haloSrc} alt="" /></div>
        </>
      )}
      {themeBtn}
      {variant === "a" && viewA}
      {variant === "b" && viewB}
      {variant === "c" && viewC}
      {variant === "d" && viewD}
      {variant === "e" && viewE}

      <div className="hv-toggle glass-btn" role="tablist" aria-label="Welcome layout variant">
        {(["a", "b", "c", "d", "e"] as Variant[]).map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={variant === v}
            aria-label={`Variant ${v.toUpperCase()}`}
            className={`hv-toggle-btn${variant === v ? " on" : ""}`}
            onClick={() => setVariant(v)}
          >
            {v.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode><App /></StrictMode>,
);
