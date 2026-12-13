import { useState, type CSSProperties } from "react";
import "./DesktopD.css";
import { SET_B } from "../data/stories";

/* Version D — maximal minimalism: one screen, bottom-anchored editorial
   text, vertical card stack, vast negative space. Liquid Glass unchanged. */

const ic = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const SunIcon = (<svg className="dic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
const MoonIcon = (<svg className="dic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>);
const BookIcon = (<svg className="dic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>);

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

export function DesktopD() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [active, setActive] = useState(0);
  const story = SET_B[active];

  const cardStyle = (idx: number): CSSProperties => {
    let off = idx - active;
    if (off > 1) off -= SET_B.length;
    if (off < -1) off += SET_B.length;
    const s = SET_B[idx];
    const center = off === 0;
    return {
      transform: center
        ? "translateY(0) rotate(0deg) scale(1)"
        : `translateY(${off * -22}px) rotate(${off * 3.5}deg) scale(${1 - Math.abs(off) * 0.06})`,
      opacity: center ? 1 : 0.92,
      filter: center ? "none" : `brightness(${1 - Math.abs(off) * 0.14})`,
      zIndex: 30 - Math.abs(off) * 10,
      boxShadow: `inset 0 0 0 1px rgba(255,255,255,.32), 0 ${center ? 36 : 20}px ${center ? 80 : 44}px -18px rgba(${s.glow},${center ? ".65" : ".4"}), 0 10px 28px -10px rgba(0,0,0,.35)`,
    };
  };

  return (
    <div className="desktop-root desktop-d" data-theme={theme}>
      <LensFilter />
      <img key={story.img} className="amb-img" src={story.img} alt="" aria-hidden="true" />
      <div className="amb-veil" aria-hidden="true" />

      <header className="d-nav">
        <span className="wordmark">Mora</span>
        <button type="button" className="theme-btn d-glass glass-refract" aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"} onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}>
          {theme === "light" ? MoonIcon : SunIcon}
        </button>
      </header>

      <main className="d-main">
        <div className="d-copy">
          <h1 className="h1">Read a little.<br />Finish something every day.</h1>
          <p className="sub">One short read a day, sized to what you can finish.</p>
          <button type="button" className="btn-begin d-seg-on glass-refract">{BookIcon}Begin {story.minutes} min read</button>
          <p className="microline">2 · 3 · 5 · 10 · 15 min — grows as you finish</p>
          <div className="dots-d d-dots" role="tablist" aria-label="Story position">
            {SET_B.map((s, i) => (<button key={s.title} type="button" className={i === active ? "on" : ""} aria-label={`Story ${i + 1}: ${s.title}`} onClick={() => setActive(i)} />))}
          </div>
        </div>

        <div className="d-stage-col">
          <div className="stage" aria-label="Today's curated reads">
            {SET_B.map((s, i) => (
              <button key={s.title} type="button" className="fan-card-d" style={cardStyle(i)} aria-label={`${s.title}, ${s.minutes} min read`} onClick={() => setActive(i)}>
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
        </div>
      </main>
    </div>
  );
}
