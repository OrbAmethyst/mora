import { useRef, type CSSProperties } from "react";
import type { Story } from "../data/stories";
import { DockNav, type DockView } from "./Dock";

/* Mobile D — copied from TEST/src/App.tsx Phone (variant "d") + TEST index.css
   (styles/phone-d.css), unchanged except wiring:
   - theme/active are controlled by App state (persisted, shared with Desktop C)
   - Archive/Ritual navigate to Library/Progress in main
   - tapping the CENTRE card opens Detail (locked Mobile D has no Begin
     button; side-card taps shuffle exactly as in TEST)
   Styles: src/styles/phone-d.css (verbatim copy, TEST body bg removed). */

const ic = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const SunIcon = (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
);
const MoonIcon = (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>
);
interface Props {
  stories: Story[];
  theme: "light" | "dark";
  onToggleTheme: () => void;
  active: number;
  setActive: (i: number) => void;
  onOpenDetail: (slug: string) => void;
  onNavigate: (view: DockView) => void;
}

export function PhoneD({ stories, theme, onToggleTheme, active, setActive, onOpenDetail, onNavigate }: Props) {
  const touchX = useRef<number | null>(null);
  const story = stories[active];

  const advance = (dir: 1 | -1) =>
    setActive((active + dir + stories.length) % stories.length);

  const cardStyle = (idx: number, s: Story): CSSProperties => {
    let off = idx - active;
    if (off > 1) off -= stories.length;
    if (off < -1) off += stories.length;
    const center = off === 0;
    return {
      transform: center
        ? "translateX(0) translateY(0) rotate(0deg) scale(1)"
        : `translateX(${off * 118}px) translateY(14px) rotate(${off * 6}deg) scale(.92)`,
      opacity: 1,
      zIndex: center ? 30 : 10,
      /* coloured glow shadow; edge ring is the CSS rim ring (.fan-card::after) */
      boxShadow: `0 ${center ? 30 : 16}px ${center ? 64 : 36}px -14px rgba(${s.glow},${center ? ".60" : ".38"}), 0 8px 22px -8px rgba(0,0,0,.30)`,
    };
  };

  return (
    <div className="phone-col">
      <div className="phone-label"><b></b> — tap ☀/☾ to switch theme</div>
      <div className="phone" data-theme={theme} data-variant="d">
        {/* per-card ambient glow layers, crossfading with the active story */}
        <div className="ambient-stack" aria-hidden="true">
          {stories.map((s, i) => (
            <div
              key={s.slug}
              className={`ambient-layer${i === active ? " on" : ""}`}
              style={{ "--glow": s.glow } as CSSProperties}
            />
          ))}
        </div>
        <div className="halo" aria-hidden="true"><img key={story.ambImg} src={story.ambImg} alt="" /></div>

        <header className="top no-title">
          <div className="head-pills">
            <button
              type="button"
              className="icon-circle glass glass-refract"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              onClick={onToggleTheme}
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
              {stories.map((s, i) => (
                <button
                  key={s.slug}
                  type="button"
                  className="fan-card"
                  style={cardStyle(i, s)}
                  aria-label={`${s.title}, ${s.minutes} min read`}
                  onClick={() => (i === active ? onOpenDetail(s.slug) : setActive(i))}
                >
                  <img src={s.remoteImg} alt="" draggable={false} decoding="async" />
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
            {stories.map((s, i) => (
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

        <DockNav active="today" onNavigate={onNavigate} />
      </div>
    </div>
  );
}
