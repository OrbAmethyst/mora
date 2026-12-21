import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./ritual.css";
import cover4 from "./assets/cover4.webp";
import avatarImg from "./assets/avatar.webp";

/* TEST ONLY — Ritual screen concepts (15 Dec 2026). Not wired into core/.
   Ritual contents were unspecced; three directions to react to:
   A "Ladder" — parked Progress restyled (stats · stamina ladder · 21-day
   dots · reflections). B "Flow" — today's ritual as a 3-step sequence
   (Settle → Read → Reflect). C "Calendar" — month heatmap · streaks ·
   weekly minutes · finish history.
   `?v=B` opens a variant directly, `?clean=1` hides the test bar.
   All data is lab sample data. Theme shared `dash-theme` key. */

const ic = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
const SunIcon = (<svg className="ic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
const MoonIcon = (<svg className="ic" viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>);
const HomeIcon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4.5 10.8L12 3.8l7.5 7" /><path d="M6 9.5v9.3a1.7 1.7 0 0 0 1.7 1.7h8.6a1.7 1.7 0 0 0 1.7-1.7V9.5" /><path d="M9.8 20.5v-4.9a2.2 2.2 0 0 1 4.4 0v4.9" /></svg>);
const LibraryIcon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 20V7a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2z" /><path d="M4 20a2 2 0 0 1 2-2h13" /><path d="M8 9h7" /></svg>);
const LeafIcon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M5 19C5 10 12 4 20 4c0 8-6 15-15 15z" /><path d="M5 19c3-6 7-9.5 11-11" /></svg>);
const CheckIcon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4.5 12.5l5 5 10-11" /></svg>);

type Variant = "A" | "B" | "C";
const VARIANTS: { id: Variant; name: string }[] = [
  { id: "A", name: "Ladder — stats & stamina" },
  { id: "B", name: "Flow — today's ritual" },
  { id: "C", name: "Calendar — streaks & history" },
];

/* lab sample data */
const LEVELS = [2, 3, 5, 10, 15];
const CURRENT_LEVEL = 2; // 5 min
const PATTERN_21 = [1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1];
const REFLECTIONS = [
  { text: "Quiet before sunrise really does reset the scale of the day.", book: "First Light on the Timberline", date: "12 Dec" },
  { text: "Centring the clay is the whole lesson — patience first, shape second.", book: "Patience of Wet Clay", date: "9 Dec" },
];
const DEC_READ = new Set([1, 2, 4, 5, 6, 8, 10, 11, 12, 13, 15]);
const WEEK_MIN = [12, 18, 9, 21, 14, 17, 11];
const FINISHES = [
  { title: "First Light on the Timberline", when: "Today · 4 min" },
  { title: "Patience of Wet Clay", when: "Yesterday · 6 min" },
  { title: "The Night Ferry", when: "Mon · 4 min" },
];

function Ladder() {
  return (
    <div className="rt-stack">
      <section className="rt-today glass" aria-label="Today">
        <span className="rt-ring done" aria-hidden="true">{CheckIcon}</span>
        <span className="rt-today-main">
          <span className="rt-today-title">Today&rsquo;s read is done</span>
          <span className="rt-note">One finished read a day is the whole goal. You&rsquo;re done.</span>
        </span>
      </section>

      <div className="rt-stats">
        <div className="rt-stat glass"><div className="rt-stat-num">12</div><div className="rt-stat-lab">finished</div></div>
        <div className="rt-stat glass"><div className="rt-stat-num">47</div><div className="rt-stat-lab">minutes read</div></div>
        <div className="rt-stat glass"><div className="rt-stat-num">18</div><div className="rt-stat-lab">days read</div></div>
      </div>

      <section aria-label="Stamina ladder">
        <h2 className="rt-h">Stamina</h2>
        <div className="rt-ladder">
          {LEVELS.map((m, i) => (
            <div key={m} className={`rt-step${i === CURRENT_LEVEL ? " current smoked" : i < CURRENT_LEVEL ? " passed" : ""}`}>
              {m}<span> min</span>
            </div>
          ))}
        </div>
        <p className="rt-note">Finish 3 reads at this level to move up. &ldquo;Too hard&rdquo; steps you down one — gently. A missed day changes nothing.</p>
      </section>

      <section aria-label="Last 21 days">
        <h2 className="rt-h">Last 21 days</h2>
        <div className="rt-card glass">
          <div className="rt-dots" role="img" aria-label="Read on 15 of the last 21 days">
            {PATTERN_21.map((r, i) => (
              <span key={i} className={`rt-dot${r ? " read" : ""}${i === 20 ? " today" : ""}`} />
            ))}
          </div>
          <p className="rt-note" style={{ marginBottom: 0 }}>Gaps are rest, not failure. The ring marks today.</p>
        </div>
      </section>

      <section aria-label="Reflections">
        <h2 className="rt-h">Your lines</h2>
        <div className="rt-card glass">
          {REFLECTIONS.map((r) => (
            <div key={r.text} className="rt-reflection">
              <p className="rt-reflection-text">&ldquo;{r.text}&rdquo;</p>
              <p className="rt-note" style={{ margin: 0 }}>{r.book} · {r.date}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Flow() {
  const [step, setStep] = useState(1);
  const steps = [
    { n: 1, name: "Settle", sub: "One minute to arrive" },
    { n: 2, name: "Read", sub: "Still Water Cabin · 3 min" },
    { n: 3, name: "Reflect", sub: "One line to keep" },
  ];
  return (
    <div className="rt-stack">
      <p className="rt-lede">Today&rsquo;s ritual, in three small steps. About six minutes, start to finish.</p>
      <ol className="rt-flow">
        {steps.map((s) => {
          const state = step === s.n ? "active" : step > s.n ? "done" : "todo";
          return (
            <li key={s.n} className={`rt-fstep glass${state === "active" ? " active" : ""}`}>
              <button type="button" className="rt-fstep-head" aria-expanded={state === "active"} onClick={() => setStep(s.n)}>
                <span className={`rt-fnum ${state}`} aria-hidden="true">{state === "done" ? CheckIcon : s.n}</span>
                <span className="sf-row-main">
                  <span className="rt-fname">{s.name}</span>
                  <span className="rt-note" style={{ margin: 0 }}>{s.sub}</span>
                </span>
                {state === "active" && <span className="rt-badge">Now</span>}
              </button>
              {state === "active" && s.n === 1 && (
                <div className="rt-settle">
                  <span className="rt-breath" aria-hidden="true" />
                  <p className="rt-note">Breathe in for four, out for six. The page will wait.</p>
                  <button type="button" className="rt-cta smoked" onClick={() => setStep(2)}>I&rsquo;m settled</button>
                </div>
              )}
              {state === "active" && s.n === 2 && (
                <div className="rt-pick">
                  <img src={cover4} alt="" draggable={false} />
                  <span className="sf-row-main">
                    <span className="rt-fname">Still Water Cabin</span>
                    <span className="rt-note" style={{ margin: 0 }}>Maren Solberg · Mystery · fits your 5-min level</span>
                  </span>
                  <button type="button" className="rt-cta smoked" onClick={() => setStep(3)}>Begin · 3 min read</button>
                </div>
              )}
              {state === "active" && s.n === 3 && (
                <div className="rt-reflect">
                  <p className="rt-note">What&rsquo;s the one line you&rsquo;d keep from that?</p>
                  <div className="rt-input glass" aria-hidden="true">Write one honest line…</div>
                  <button type="button" className="rt-cta smoked" onClick={() => setStep(3)}>Keep it</button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <p className="rt-note">Skipping a step is allowed. The ritual bends; it doesn&rsquo;t break.</p>
    </div>
  );
}

function Calendar() {
  const firstWeekday = new Date(2026, 11, 1).getDay(); // Dec 2026
  const daysInMonth = 31;
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  const maxWeek = Math.max(...WEEK_MIN);
  return (
    <div className="rt-stack">
      <div className="rt-stats">
        <div className="rt-stat glass"><div className="rt-stat-num">6</div><div className="rt-stat-lab">day streak</div></div>
        <div className="rt-stat glass"><div className="rt-stat-num">11</div><div className="rt-stat-lab">longest</div></div>
        <div className="rt-stat glass"><div className="rt-stat-num">102</div><div className="rt-stat-lab">minutes · Dec</div></div>
      </div>

      <section aria-label="December 2026">
        <h2 className="rt-h">December</h2>
        <div className="rt-card glass">
          <div className="rt-cal-head" aria-hidden="true">{["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i}>{d}</span>)}</div>
          <div className="rt-cal">
            {cells.map((d, i) =>
              d === null ? (
                <span key={`x${i}`} />
              ) : (
                <span key={d} className={`rt-day${DEC_READ.has(d) ? " read" : ""}${d === 15 ? " today" : ""}`}>{d}</span>
              ),
            )}
          </div>
          <p className="rt-note" style={{ marginBottom: 0 }}>Filled days are finished reads. Today is ringed — one read closes it.</p>
        </div>
      </section>

      <section aria-label="Minutes per week">
        <h2 className="rt-h">Minutes each week</h2>
        <div className="rt-card glass rt-weekbars">
          {WEEK_MIN.map((m, i) => (
            <div key={i} className="rt-wb" role="img" aria-label={`Week ${i + 1}: ${m} minutes`}>
              <span className="rt-wb-bar" style={{ height: `${Math.max(14, (m / maxWeek) * 64)}px` }} />
              <span className="rt-wb-lab">{m}</span>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Recent finishes">
        <h2 className="rt-h">Recently finished</h2>
        <div className="rt-card glass">
          {FINISHES.map((f) => (
            <div key={f.title} className="rt-fin">
              <span className="rt-fin-check" aria-hidden="true">{CheckIcon}</span>
              <span className="sf-row-main">
                <span className="rt-fname">{f.title}</span>
                <span className="rt-note" style={{ margin: 0 }}>{f.when}</span>
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function RitualLab() {
  const params = new URLSearchParams(window.location.search);
  const v0 = params.get("v");
  const clean = params.get("clean") === "1";
  const [variant, setVariant] = useState<Variant>(v0 === "A" || v0 === "B" || v0 === "C" ? v0 : "A");
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try { return localStorage.getItem("dash-theme") === "dark" ? "dark" : "light"; } catch { return "light"; }
  });
  const toggleTheme = () =>
    setTheme((t) => {
      const n: "light" | "dark" = t === "light" ? "dark" : "light";
      try { localStorage.setItem("dash-theme", n); } catch { /* private mode */ }
      return n;
    });
  const info = VARIANTS.find((x) => x.id === variant)!;

  return (
    <div className={`sf-root${clean ? " sf-clean" : ""}`}>
      {!clean && (
        <div className="sf-test" role="group" aria-label="Ritual variant">
          <div className="sf-test-pill">
            {VARIANTS.map((x) => (
              <button key={x.id} type="button" aria-pressed={variant === x.id} onClick={() => setVariant(x.id)}>{x.id}</button>
            ))}
          </div>
          <span className="sf-test-cap"><b>{info.id}</b> · {info.name}</span>
        </div>
      )}

      <div className="phone sf-phone" data-theme={theme}>
        <div className="halo" aria-hidden="true"><img src={cover4} alt="" /></div>
        <header className="sf-head">
          <h1 className="sf-title">Ritual</h1>
          <button type="button" className="icon-circle glass" aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={toggleTheme}>
            {theme === "dark" ? SunIcon : MoonIcon}
          </button>
        </header>

        <main className="sf-main">
          {variant === "A" ? <Ladder /> : variant === "B" ? <Flow /> : <Calendar />}
        </main>

        <nav className="dock-wrap" aria-label="Primary">
          <div className="dock-d">
            <button type="button" className="dock-item-d circle-item glass" aria-label="Home">{HomeIcon}</button>
            <div className="dock-group glass">
              <button type="button" className="dock-item-d">{LibraryIcon}Shelf</button>
              <button type="button" className="dock-item-d dock-active smoked" aria-current="page">{LeafIcon}Ritual</button>
              <button type="button" className="dock-item-d sf-dock-avatar" aria-label="Profile">
                <img src={avatarImg} alt="" draggable={false} />
              </button>
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode><RitualLab /></StrictMode>,
);
