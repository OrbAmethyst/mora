import { useEffect, useState, type CSSProperties } from "react";
import { STORIES, type Story } from "../data/stories";
import type { MoraState } from "../lib/stamina";
import { PhoneD } from "./PhoneD";
import "../styles/desktop-c.css";
import "../styles/phone-d.css";

/* Canonical home — copied from the locked TEST builds, unchanged visually:
   Desktop = TEST/src/versions/DesktopC.tsx + DesktopC.css (styles/desktop-c.css;
   only the TEST host-band offset lines were neutralised for standalone main).
   Mobile  = TEST Phone variant "d" + TEST index.css (styles/phone-d.css;
   only the TEST sheet body background was removed — main owns body).
   Wiring adaptations only: theme/active are App-controlled; tapping side
   cards shuffles (exact TEST behaviour); the desktop Begin button opens
   Detail for the active story; on mobile (locked D has no Begin button)
   tapping the CENTRE card opens Detail. No onboarding, no toggles. */

const ic = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const SunIcon = (<svg className="dic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
const MoonIcon = (<svg className="dic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>);
const BookIcon = (<svg className="dic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>);

interface Props {
  state: MoraState;
  active: number;
  setActive: (i: number) => void;
  onOpenDetail: (slug: string) => void;
  onNavigate: (view: "home" | "library" | "progress") => void;
  onToggleTheme: () => void;
}

function useIsMobile(): boolean {
  const [mobile, setMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 900px)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px)");
    const fn = (e: MediaQueryListEvent) => setMobile(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return mobile;
}

function DesktopHome({ state, active, setActive, onOpenDetail, onToggleTheme }: Props) {
  const theme = state.theme;
  const story: Story = STORIES[active];

  const cardStyle = (idx: number): CSSProperties => {
    let off = idx - active;
    if (off > 1) off -= STORIES.length;
    if (off < -1) off += STORIES.length;
    const center = off === 0;
    const s = STORIES[idx];
    return {
      transform: center
        ? "translateX(0) translateY(0) rotate(0deg) scale(1)"
        : `translateX(${off * 185}px) translateY(18px) rotate(${off * 6}deg) scale(.9)`,
      opacity: 1, zIndex: center ? 30 : 10,
      /* glow/drop only — edge ring is the CSS rim ring (.fan-card-d::after) */
      boxShadow: `0 ${center ? 36 : 20}px ${center ? 80 : 44}px -18px rgba(${s.glow},${center ? ".65" : ".4"}), 0 10px 28px -10px rgba(0,0,0,.35)`,
    };
  };

  return (
    <div className="desktop-root desktop-c" data-theme={theme}>
      <img key={story.ambImg} className="amb-img" src={story.ambImg} alt="" aria-hidden="true" />
      <div className="amb-veil" aria-hidden="true" />

      <header className="c-nav">
        <span className="wordmark">Mora</span>
        <button type="button" className="theme-btn d-glass glass-refract" aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"} onClick={onToggleTheme}>
          {theme === "light" ? MoonIcon : SunIcon}
        </button>
      </header>

      <main className="c-main">
        <div className="c-copy">
          <h1 className="h1">Read a little.<br />Finish something every day.</h1>
          <p className="sub">One short read a day, sized to what you can finish.</p>
          <button type="button" className="btn-begin d-seg-on glass-refract" onClick={() => onOpenDetail(story.slug)}>{BookIcon}Open</button>
          <p className="microline">2 · 3 · 5 · 10 · 15 min — grows as you finish</p>
        </div>

        <div className="c-stage-col">
          <div className="stage" aria-label="Today's curated reads">
            {STORIES.map((s, i) => (
              <button key={s.slug} type="button" className="fan-card-d" style={cardStyle(i)} aria-label={`${s.title}, ${s.minutes} min read`} onClick={() => setActive(i)}>
                <img src={s.remoteImg} alt="" draggable={false} decoding="async" />
                <span className="card-dim" style={{ opacity: i === active ? 0 : 0.16 }} />
                <span className="card-top-d">
                  <span className="tag card-pill-d">{s.genre}</span>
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
            {STORIES.map((s, i) => (<button key={s.slug} type="button" className={i === active ? "on" : ""} aria-label={`Story ${i + 1}: ${s.title}`} onClick={() => setActive(i)} />))}
          </div>
        </div>
      </main>
    </div>
  );
}

export function Home(props: Props) {
  const isMobile = useIsMobile();
  if (isMobile) {
    return (
      <div className="mobile-root">
        <div className="mobile-frame">
          <PhoneD
            stories={STORIES}
            theme={props.state.theme}
            onToggleTheme={props.onToggleTheme}
            active={props.active}
            setActive={props.setActive}
            onOpenDetail={props.onOpenDetail}
            onNavigate={props.onNavigate}
          />
        </div>
      </div>
    );
  }
  return <DesktopHome {...props} />;
}
