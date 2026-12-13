import { useRef, useState, type CSSProperties } from "react";
import { SET_A, SET_B, type Story } from "./data/stories";

/* ---- inline SVG icons (no emoji, no icon font) ---- */
const ic = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const SunIcon = (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
);
const MoonIcon = (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>
);
const FlameIcon = (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12.6 2.2c.4 3.1-.9 4.9-2.3 6.7-1 1.2-2 2.5-2 4.1a4.9 4.9 0 0 0 4.9 4.9 5 5 0 0 0 5-5c0-1.9-1-3.3-2-4.6-.4 1-1.1 1.7-2.1 2.1.3-2.6-.3-5.6-1.5-8.2zM12 22a7 7 0 0 1-7-7c0-2.9 1.7-4.9 3.2-6.8C9.6 6.4 11 4.6 11 2c2.4 1.6 3.8 4 4.1 6.6.6-.5 1-1.2 1.2-2.1 1.6 1.7 2.7 3.9 2.7 6.5a7 7 0 0 1-7 7z" transform="scale(.92) translate(1 1)" /></svg>
);
const BookIcon = (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
);
const LibraryIcon = (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 20V7a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2z" /><path d="M4 20a2 2 0 0 1 2-2h13" /><path d="M8 9h7" /></svg>
);
const LeafIcon = (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M5 19C5 10 12 4 20 4c0 8-6 15-15 15z" /><path d="M5 19c3-6 7-9.5 11-11" /></svg>
);
const HomeIcon = (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></svg>
);

export function LensFilter() {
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

type Variant = "obsidian" | "horizon" | "horizonGlass" | "d";

export function Phone({
  variant,
  stories,
  initialTheme,
  pill,
  label,
  hideTitle = false,
}: {
  variant: Variant;
  stories: Story[];
  initialTheme: "dark" | "light";
  pill: string;
  label: string;
  /** Mobile screen: drop the "Daily Curated / Today" block (toggle replaces it). */
  hideTitle?: boolean;
}) {
  const [theme, setTheme] = useState<"dark" | "light">(initialTheme);
  const [active, setActive] = useState(0);
  // Dock is visual-only (no navigation), but its active state switches on tap
  // so every navbar state can be inspected.
  const [dockActive, setDockActive] = useState<"today" | "archive" | "ritual">("today");
  const pickDock = (id: "today" | "archive" | "ritual") => (e: React.MouseEvent) => {
    e.preventDefault();
    setDockActive(id);
  };
  const touchX = useRef<number | null>(null);
  const story = stories[active];

  const advance = (dir: 1 | -1) =>
    setActive((a) => (a + dir + stories.length) % stories.length);

  const cardStyle = (idx: number, s: Story): CSSProperties => {
    let off = idx - active;
    if (off > 1) off -= stories.length;
    if (off < -1) off += stories.length;
    const ring = theme === "dark" ? "rgba(255,255,255,.30)" : "rgba(255,255,255,.55)";
    const center = off === 0;
    return {
      transform: center
        ? "translateX(0) translateY(0) rotate(0deg) scale(1)"
        : `translateX(${off * 118}px) translateY(14px) rotate(${off * 6}deg) scale(.92)`,
      opacity: 1,
      filter: center ? "none" : "brightness(.82)",
      zIndex: center ? 30 : 10,
      /* coloured glow shadow (was: plain black shadow + black border) */
      boxShadow: `inset 0 0 0 1px ${ring}, 0 ${center ? 30 : 16}px ${center ? 64 : 36}px -14px rgba(${s.glow},${center ? ".60" : ".38"}), 0 8px 22px -8px rgba(0,0,0,.30)`,
    };
  };

  return (
    <div className="phone-col">
      <div className="phone-label"><b>{label}</b> — tap ☀/☾ to switch theme</div>
      <div className="phone" data-theme={theme} data-variant={variant}>
        {/* per-card ambient glow layers, crossfading with the active story */}
        <div className="ambient-stack" aria-hidden="true">
          {stories.map((s, i) => (
            <div
              key={i}
              className={`ambient-layer${i === active ? " on" : ""}`}
              style={{ "--glow": s.glow } as CSSProperties}
            />
          ))}
        </div>
        {variant !== "obsidian" && (
          <div className="halo" aria-hidden="true"><img src={stories[0].img} alt="" /></div>
        )}

        <header className={`top${hideTitle ? " no-title" : ""}`}>
          {!hideTitle && (
            <div>
              <div className="today-kicker">Daily Curated</div>
              <h2 className="today-title">Today</h2>
            </div>
          )}
          <div className="head-pills">
            <span className="chip glass glass-refract">{FlameIcon}{pill}</span>
            <button
              type="button"
              className="icon-circle glass glass-refract"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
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
                  key={s.title}
                  type="button"
                  className="fan-card"
                  style={cardStyle(i, s)}
                  aria-label={`${s.title}, ${s.minutes} min read`}
                  onClick={() => setActive(i)}
                >
                  <img src={s.img} alt="" draggable={false} />
                  <span className="card-top">
                    <span className="tag card-pill">{i === 0 && <span style={{ width: 6, height: 6, borderRadius: 99, background: "#fff", display: "inline-block" }} />}{s.tag}</span>
                    <span className="tag card-pill">{s.minutes} min{variant === "obsidian" ? " read" : ""}</span>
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
                key={s.title}
                type="button"
                className={`dot${i === active ? " on" : ""}`}
                aria-label={`Story ${i + 1}: ${s.title}`}
                aria-current={i === active || undefined}
                onClick={() => setActive(i)}
              />
            ))}
          </div>
          <p className="excerpt">{story.excerpt}</p>

          {variant === "obsidian" && (
            <div className="cta-row">
              <button type="button" className="cta smoked cta-themed glass-refract">
                {BookIcon}<span>Begin {story.minutes} min Read</span>
              </button>
              <div className="stamina glass glass-refract">
                <span style={{ opacity: .55, paddingLeft: 4 }}>Stamina</span>
                <span className="steps">
                  {[2, 3, 5, 10, 15].map((m) => (
                    <span key={m} className={`step${m === 3 ? " current" : ""}`}>{m}m</span>
                  ))}
                </span>
              </div>
            </div>
          )}
        </main>

        <nav className="dock-wrap" aria-label="Primary">
          {variant === "obsidian" ? (
            <div className="dock glass glass-refract">
              <a href="#" className="smoked cta-themed dock-active" aria-current="page">{SunIcon}Today</a>
              <a href="#" className="icon-only" aria-label="Archive">{LibraryIcon}</a>
              <a href="#">{LeafIcon}Ritual</a>
            </div>
          ) : variant === "horizon" ? (
            <div className="dock smoked glass-refract">
              <a href="#" className="dock-smoked-active dock-active" aria-current="page">{HomeIcon}Today</a>
              <a href="#" className="icon-only" aria-label="Begin reading">{BookIcon}</a>
              <a href="#" className="icon-only" aria-label="Archive">{LibraryIcon}</a>
              <a href="#" className="icon-only" aria-label="Ritual">{LeafIcon}</a>
            </div>
          ) : variant === "d" ? (
            /* D only: reference-style floating cluster — frosted circle +
               grouped glass pill; selected item is translucent smoked glass
               (backdrop stays visible), never a dense solid. Visual only. */
            <div className="dock-d" role="tablist" aria-label="Primary (example D)">
              <button type="button" role="tab" aria-selected={dockActive === "today"} aria-label="Today" className={`dock-item-d circle-item${dockActive === "today" ? " dock-active" : " glass glass-refract"}`} onClick={pickDock("today")}>{SunIcon}</button>
              <div className="dock-group glass glass-refract">
                <button type="button" role="tab" aria-selected={dockActive === "archive"} className={`dock-item-d${dockActive === "archive" ? " dock-active" : ""}`} onClick={pickDock("archive")}>{LibraryIcon}Archive</button>
                <button type="button" role="tab" aria-selected={dockActive === "ritual"} className={`dock-item-d${dockActive === "ritual" ? " dock-active" : ""}`} onClick={pickDock("ritual")}>{LeafIcon}Ritual</button>
              </div>
            </div>
          ) : (
            /* C only: A's glass navbar look, HIG tab-bar rules scoped here —
               navigation tabs, icon + single-word label, >=44pt targets,
               switching selected pill (visual only, no navigation). */
            <div className="dock dock-c glass glass-refract" role="tablist" aria-label="Primary (example)">
              <button type="button" role="tab" aria-selected={dockActive === "today"} className={`dock-item-c${dockActive === "today" ? " smoked cta-themed dock-active" : ""}`} onClick={pickDock("today")}>{SunIcon}Today</button>
              <button type="button" role="tab" aria-selected={dockActive === "archive"} className={`dock-item-c${dockActive === "archive" ? " smoked cta-themed dock-active" : ""}`} onClick={pickDock("archive")}>{LibraryIcon}Archive</button>
              <button type="button" role="tab" aria-selected={dockActive === "ritual"} className={`dock-item-c${dockActive === "ritual" ? " smoked cta-themed dock-active" : ""}`} onClick={pickDock("ritual")}>{LeafIcon}Ritual</button>
            </div>
          )}
        </nav>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="wrap">
      <LensFilter />
      <p className="kicker">TEST · temporary example · not wired to core app state</p>
      <h1 className="page-title">Liquid Glass recipe, applied to your screens</h1>
      <p className="page-sub">
        Both Stitch exports rebuilt with the full recipe. Fixes in this version:
        per-card ambient glow + coloured shadow behind the active card, no black
        card outline (inset glass ring instead of a border), and a working
        light/dark toggle on each phone (☀/☾ top-right).
      </p>
      <p className="hint">Tap a card or dot to fan · swipe the carousel · refraction needs Chrome/Edge (Safari/Firefox get the blur fallback).</p>

      <div className="phones">
        <Phone variant="obsidian" stories={SET_A} initialTheme="dark" pill="6d streak · 3 min" label="A · Obsidian" />
        <Phone variant="horizon" stories={SET_B} initialTheme="light" pill="6d · 4m" label="B · Horizon" />
        {/* C = all of B (horizon halo, cards, no CTA/stamina) + A's glass navbar, HIG-labelled */}
        <Phone variant="horizonGlass" stories={SET_B} initialTheme="light" pill="6d · 4m" label="C · Horizon + A navbar (HIG)" />
        <Phone variant="d" stories={SET_B} initialTheme="light" pill="6d · 4m" label="D · Reference glass navbar" />
      </div>

      <section className="recipe" aria-label="Recipe layers">
        <div className="r-card glass glass-refract">
          <h3>1 · Frosted base</h3>
          <p><code>blur(28px) saturate(210%) brightness(1.04)</code> over a translucent gradient — saturation is what makes colours behind glass feel wet.</p>
        </div>
        <div className="r-card glass glass-refract">
          <h3>2 · Refraction lens</h3>
          <p>SVG <code>feDisplacementMap</code> via <code>url(#mora-lens)</code> bends artwork at the rim. Chromium only; gated with <code>@supports</code>.</p>
        </div>
        <div className="r-card glass glass-refract">
          <h3>3 · Per-card glow</h3>
          <p>Each story carries a glow colour sampled from its artwork: it tints the ambient halo behind the carousel <i>and</i> the active card's shadow, crossfading on change.</p>
        </div>
        <div className="r-card glass glass-refract">
          <h3>4 · Ring, not border</h3>
          <p>Cards use an inset 1px glass ring (<code>inset 0 0 0 1px</code>) instead of a CSS border — no black outline, the edge reads as refracted light.</p>
        </div>
      </section>
    </div>
  );
}
