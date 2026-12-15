import { STORIES, getStory } from "../data/stories";
import { STAMINA_LEVELS, type MoraState } from "../lib/stamina";
import { shiftDays, todayISO } from "../lib/store";
import { IconBack, IconCheck, IconLeaf, IconLibrary, IconMoon, IconSun, HeartIcon } from "./icons";
import { DockNav, type DockTab, type DockView } from "./Dock";
const avatarImg = "/avatar.webp"; /* public path, preloaded in index.html */

/* Onboarding (first-run stamina pick), Archive (Library) and Ritual
   (Progress) — core loop screens, restyled to the canonical Mora system.
   Reached via the Mobile D navbar / desktop nav pill in main.

   PARKED (13 Dec 2026): Shelf/Ritual are disconnected placeholders until
   their contents are specced — Library/Progress below are kept for the
   next build and are not rendered. */

/* Shelf / Ritual / Profile placeholder (13 Dec 2026; Profile added
   15 Dec with the /profile route): disconnected until their contents
   are specced. Mobile surfaces only — desktop renders the same copy
   inside the dashboard shell (DashboardHome). Same phone frame +
   persistent dock as Home; header keeps only the theme toggle. The dock
   avatar item (placement E) carries the active ring on /profile. */
export function PlaceholderScreen({ tab, theme, img, onNavigate, onToggleTheme }: {
  tab: Exclude<DockTab, "today">;
  theme: "light" | "dark";
  img: string;
  onNavigate: (view: DockView) => void;
  onToggleTheme: () => void;
}) {
  const copy = tab === "shelf"
    ? { icon: IconLibrary, title: "Shelf is coming in the next build", body: "Your saved books will live here. This step is in progress right now." }
    : tab === "ritual"
      ? { icon: IconLeaf, title: "Ritual is coming in the next build", body: "Your reading progress will live here. This step is in progress right now." }
      : { icon: <img src={avatarImg} alt="" draggable={false} decoding="async" fetchPriority="high" />, title: "Profile is in progress", body: "Your reading profile will live here. This step is in progress right now." };
  return (
    <div className="mobile-root">
      <div className="mobile-frame">
        <div className="phone-col">
          <div className="phone" data-theme={theme} data-variant="d">
            <div className="halo" aria-hidden="true"><img src={img} alt="" /></div>
            <header className="top no-title">
              <div className="head-pills">
                <button
                  type="button"
                  className="icon-circle glass glass-refract"
                  aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                  onClick={onToggleTheme}
                >
                  {theme === "dark" ? IconSun : IconMoon}
                </button>
              </div>
            </header>
            <main className="stage">
              <div className="ph">
                <div className={`ph-icon glass${tab === "profile" ? " ph-avatar" : ""}`} aria-hidden="true">{copy.icon}</div>
                <h1 className="ph-title">{copy.title}</h1>
                <p className="ph-body">{copy.body}</p>
              </div>
            </main>
            <DockNav active={tab} onNavigate={onNavigate} />
          </div>
        </div>
      </div>
    </div>
  );
}

function ScreenHead({ state, onBack, onToggleTheme }: {
  state: MoraState;
  onBack: () => void;
  onToggleTheme: () => void;
}) {
  return (
    <header className="app-head">
      <button type="button" className="app-icon-btn glass" aria-label="Back to home" onClick={onBack}>{IconBack}</button>
      <button
        type="button"
        className="app-icon-btn glass"
        aria-label={state.theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
        onClick={onToggleTheme}
      >
        {state.theme === "light" ? IconMoon : IconSun}
      </button>
    </header>
  );
}

export function Library({ state, onOpenDetail, onBack, onToggleTheme }: {
  state: MoraState;
  onOpenDetail: (slug: string) => void;
  onBack: () => void;
  onToggleTheme: () => void;
}) {
  return (
    <div className="sc-root">
      <ScreenHead state={state} onBack={onBack} onToggleTheme={onToggleTheme} />
      <main className="sc-main">
        <p className="sc-kicker">Your shelf</p>
        <h1 className="sc-title">Shelf</h1>
        <div className="sc-list">
          {STORIES.map((s) => {
            const done = Boolean(state.finishes[s.slug]);
            const prog = state.progressById[s.slug] ?? 0;
            const shelved = !state.shelfRemoved[s.slug];
            return (
              <button key={s.slug} type="button" className="sc-row glass" onClick={() => onOpenDetail(s.slug)}>
                <img className="sc-row-thumb" src={s.coverImg} alt="" draggable={false} />
                <span className="sc-row-main">
                  <span className="sc-row-title">{s.title}</span>
                  <span className="sc-row-sub">{s.author} · {s.genre}</span>
                </span>
                <span className="sc-row-meta">
                  <span className="sc-pill">{s.minutes} min</span>
                  {done ? (
                    <span className="sc-badge-done">{IconCheck}Finished</span>
                  ) : prog > 0.01 ? (
                    <span className="sc-row-prog">{Math.round(prog * 100)}% read</span>
                  ) : !shelved ? (
                    <span className="sc-row-prog">Off shelf</span>
                  ) : null}
                  {state.likes[s.slug] && <span className="sc-row-heart"><HeartIcon filled /></span>}
                </span>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}

export function Progress({ state, onBack, onToggleTheme }: {
  state: MoraState;
  onBack: () => void;
  onToggleTheme: () => void;
}) {
  const today = todayISO();
  const finishedCount = STORIES.filter((s) => state.finishes[s.slug]).length;
  const totalMinutes = STORIES.filter((s) => state.finishes[s.slug]).reduce((sum, s) => sum + s.minutes, 0);
  const levelIndex = STAMINA_LEVELS.indexOf(state.stamina);
  const reflections = Object.entries(state.reflections).filter(([, v]) => v.trim());

  return (
    <div className="sc-root">
      <ScreenHead state={state} onBack={onBack} onToggleTheme={onToggleTheme} />
      <main className="sc-main">
        <p className="sc-kicker">Quiet progress</p>
        <h1 className="sc-title">Ritual</h1>

        <div className="sc-stats">
          <div className="sc-stat glass"><div className="sc-stat-num">{finishedCount}</div><div className="sc-stat-lab">finished</div></div>
          <div className="sc-stat glass"><div className="sc-stat-num">{totalMinutes}</div><div className="sc-stat-lab">minutes read</div></div>
          <div className="sc-stat glass"><div className="sc-stat-num">{state.daysRead.length}</div><div className="sc-stat-lab">days read</div></div>
        </div>

        <section className="sc-section" aria-label="Stamina ladder">
          <h2 className="sc-section-title">Stamina</h2>
          <div className="sc-ladder">
            {STAMINA_LEVELS.map((m, i) => (
              <div key={m} className={`sc-step${i === levelIndex ? " current" : i < levelIndex ? " passed" : ""}`}>
                {m}<span> min</span>
              </div>
            ))}
          </div>
          <p className="sc-note">
            Finish 3 reads at this level to move up. “Too hard” steps you down one — gently. A missed day changes nothing.
          </p>
        </section>

        <section className="sc-section" aria-label="Last 21 days">
          <h2 className="sc-section-title">Last 21 days</h2>
          <div className="sc-card glass">
            <div className="sc-day-dots" role="img" aria-label={`${state.daysRead.length} days read recently`}>
              {Array.from({ length: 21 }, (_, i) => {
                const iso = shiftDays(today, i - 20);
                const read = state.daysRead.includes(iso);
                return <span key={iso} className={`sc-day-dot${read ? " read" : ""}${iso === today ? " today" : ""}`} />;
              })}
            </div>
            <p className="sc-note">Gaps are rest, not failure. The ring marks today.</p>
          </div>
        </section>

        <section className="sc-section" aria-label="Your reflections">
          <h2 className="sc-section-title">Your lines</h2>
          <div className="sc-card glass">
            {reflections.length === 0 ? (
              <p className="sc-note" style={{ margin: 0 }}>Reflections you write after finishing a read will live here.</p>
            ) : (
              reflections.map(([id, text]) => (
                <div key={id} className="sc-reflection">
                  <p className="sc-reflection-text">“{text}”</p>
                  <p className="sc-note" style={{ margin: 0 }}>{getStory(id).title} · {state.finishes[id]}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
