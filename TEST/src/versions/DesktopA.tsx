import { useState, type CSSProperties } from "react";
import "./DesktopA.css";
import { SET_B } from "../data/stories";

/* Version A — original fuller desktop (restored reference): two-column hero,
   interactive stamina bar, shelf + ritual sections. Deliberately the "before"
   state for comparing against the minimal B/C. */

const ic = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const SunIcon = (<svg className="dic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
const MoonIcon = (<svg className="dic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>);
const BookIcon = (<svg className="dic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>);
const LibraryIcon = (<svg className="dic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 20V7a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2z" /><path d="M4 20a2 2 0 0 1 2-2h13" /><path d="M8 9h7" /></svg>);
const LeafIcon = (<svg className="dic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M5 19C5 10 12 4 20 4c0 8-6 15-15 15z" /><path d="M5 19c3-6 7-9.5 11-11" /></svg>);

function LensFilter() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <filter id="mora-lens" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="2" seed="7" result="noise" />
        <feGaussianBlur in="noise" stdDeviation="2.5" result="soft" />
        <feDisplacementMap in="SourceGraphic" in2="soft" scale="26" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

const LEVELS = [2, 3, 5, 10, 15];
type NavTab = "today" | "archive" | "ritual";

export function DesktopA() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [active, setActive] = useState(0);
  const [nav, setNav] = useState<NavTab>("today");
  const [level, setLevel] = useState(1);
  const story = SET_B[active];

  const cardStyle = (idx: number): CSSProperties => {
    let off = idx - active;
    if (off > 1) off -= SET_B.length;
    if (off < -1) off += SET_B.length;
    const center = off === 0;
    const s = SET_B[idx];
    return {
      transform: center
        ? "translateX(0) translateY(0) rotate(0deg) scale(1)"
        : `translateX(${off * 178}px) translateY(20px) rotate(${off * 6}deg) scale(.9)`,
      opacity: 1, filter: center ? "none" : "brightness(.84)", zIndex: center ? 30 : 10,
      boxShadow: `inset 0 0 0 1px rgba(255,255,255,.32), 0 ${center ? 36 : 20}px ${center ? 80 : 44}px -18px rgba(${s.glow},${center ? ".65" : ".4"}), 0 10px 28px -10px rgba(0,0,0,.35)`,
    };
  };
  const goStory = (i: number, top = false) => { setActive(i); if (top) window.scrollTo({ top: 0, behavior: "smooth" }); };

  return (
    <div className="desktop-root desktop-a" data-theme={theme}>
      <LensFilter />
      <img key={story.img} className="amb-img" src={story.img} alt="" aria-hidden="true" />
      <div className="amb-veil" aria-hidden="true" />

      <header className="d-nav">
        <div className="wordmark d-glass glass-refract">Mora</div>
        <div className="nav-cluster" role="tablist" aria-label="Primary">
          <button type="button" role="tab" aria-selected={nav === "today"} aria-label="Today" className={`nav-circle${nav === "today" ? " d-seg-on" : " d-glass glass-refract"}`} onClick={() => setNav("today")}>{SunIcon}</button>
          <div className="nav-group d-glass glass-refract">
            <button type="button" role="tab" aria-selected={nav === "archive"} className={`nav-item${nav === "archive" ? " d-seg-on" : ""}`} onClick={() => setNav("archive")}>{LibraryIcon}Archive</button>
            <button type="button" role="tab" aria-selected={nav === "ritual"} className={`nav-item${nav === "ritual" ? " d-seg-on" : ""}`} onClick={() => setNav("ritual")}>{LeafIcon}Ritual</button>
          </div>
        </div>
        <button type="button" className="theme-btn d-glass glass-refract" aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"} onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}>
          {theme === "light" ? MoonIcon : SunIcon}
        </button>
      </header>

      <section className="hero">
        <div>
          <p className="kicker">Daily curated · One read a day</p>
          <h1 className="h1">Read a little.<br />Finish something<br />every day.</h1>
          <p className="lede">Mora sizes each read to your stamina — two minutes is a complete win. Finish three at your level and tomorrow grows a little longer. No feed. No streak shame. Just endings you actually reach.</p>
          <div className="hero-ctas">
            <button type="button" className="btn-begin d-seg-on glass-refract">{BookIcon}Begin {story.minutes} min read</button>
            <button type="button" className="btn-ghost d-glass glass-refract" onClick={() => goStory(2)}>2-min warm-up</button>
          </div>
          <div className="stamina-bar d-glass glass-refract" aria-label="Stamina level">
            <span className="lab">Stamina</span>
            <div className="stamina-steps" role="radiogroup" aria-label="Stamina minutes">
              {LEVELS.map((m, i) => (
                <button key={m} type="button" role="radio" aria-checked={level === i} className={level === i ? "on d-seg-on" : ""} onClick={() => setLevel(i)}>{m}m</button>
              ))}
            </div>
          </div>
          <p className="hero-note">Three finishes move you up one level. Missed days freeze your stamina — they never reset it.</p>
        </div>

        <div className="stage-col">
          <div className="stage" aria-label="Today's curated reads">
            {SET_B.map((s, i) => (
              <button key={s.title} type="button" className="fan-card-d" style={cardStyle(i)} aria-label={`${s.title}, ${s.minutes} min read`} onClick={() => goStory(i)}>
                <img src={s.img} alt="" draggable={false} />
                <span className="card-top-d">
                  <span className="tag card-pill-d">{i === 0 && <span style={{ width: 6, height: 6, borderRadius: 99, background: "#fff", display: "inline-block" }} />}{s.tag}</span>
                  <span className="tag card-pill-d">{s.minutes} min</span>
                </span>
                <span className="card-bottom-d">
                  <span className="card-author-d" style={{ display: "block" }}>{s.author}</span>
                  <span className="card-title-d" style={{ display: "block" }}>{s.title}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="dots-d" role="tablist" aria-label="Story position">
            {SET_B.map((s, i) => (<button key={s.title} type="button" className={i === active ? "on" : ""} aria-label={`Story ${i + 1}: ${s.title}`} onClick={() => goStory(i)} />))}
          </div>
          <p className="excerpt-d">{story.excerpt}</p>
        </div>
      </section>

      <section className="section-d">
        <h2 className="section-title-d">Today&rsquo;s shelf</h2>
        <p className="section-sub">Three reads, three lengths. Pick one sized to the minutes you actually have.</p>
        <div className="shelf">
          {SET_B.map((s, i) => (
            <button key={s.title} type="button" className="shelf-card d-glass glass-refract" onClick={() => goStory(i, true)}>
              <img src={s.img} alt="" draggable={false} />
              <span className="shelf-body" style={{ display: "block" }}>
                <span className="shelf-title" style={{ display: "block" }}>{s.title}</span>
                <span className="shelf-meta">{s.author} · {s.minutes} min · {s.tag}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="section-d">
        <div className="ritual-panel d-glass glass-refract">
          <div>
            <h2 className="section-title-d">Your ritual</h2>
            <p className="section-sub" style={{ marginBottom: 0 }}>Stamina grows by finishing, not by opening. Current level {LEVELS[level]} minutes — the ladder above the fold is live; try stepping it up or down.</p>
          </div>
          <div className="stats-d">
            <div className="stat-d"><div className="n">6d</div><div className="l">Streak</div></div>
            <div className="stat-d"><div className="n">{LEVELS[level]}m</div><div className="l">Stamina</div></div>
            <div className="stat-d"><div className="n">12</div><div className="l">Finished</div></div>
          </div>
        </div>
      </section>

      <footer className="footer-d"><span>Mora — read a little, every day.</span><span>Web prototype · same Liquid Glass system as mobile D</span></footer>
    </div>
  );
}
