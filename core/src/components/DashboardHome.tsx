import type { CSSProperties, Dispatch, SetStateAction } from "react";
import { STORIES } from "../data/stories";
import type { MoraState, ShelfMode } from "../lib/stamina";
import type { DockView } from "./Dock";
import { ShelfDesktop } from "./Shelf";
import { ProfileDesk } from "./ProfileDesk";
import { ProfileSettings } from "./ProfileSettings";
import { PatchNotes } from "./PatchNotes";
import moraLogo from "../assets/mora-glass.webp";
import moraLogoDark from "../assets/mora-glass-dark.webp";
const avatarImg = "/avatar.webp"; /* public path, preloaded in index.html */
import "../styles/dashboard-home.css";

/* Desktop dashboard shell — promoted locally 15 Dec 2026 from TEST
   home-dash (design: 96px icon rail, centred carousel group, Mobile D
   card layout) with rail variant A (immersive liquid-glass panel from
   TEST dashboard.html: canonical glass recipe at reduced fill alpha,
   ambient/halo extended under the rail). Shell for /home, /shelf,
   /ritual and /profile: the rail + theme toggle stay put, only the
   selected icon and the main column change (`view` is route-driven).
   /shelf renders the promoted Shelf screen (ShelfDesktop — look picked
   by shelfMode from Settings) with its own Paper Boats ambient; Profile
   renders the Reading Desk embedded (ProfileDesk) and its Settings
   sub-page (/profile/settings) embedded too — rail stays, Profile
   icon selected. Ritual keeps its in-progress placeholder. Wiring: theme/active
   are App-controlled (shared with mobile); front card / Begin open the
   real Detail route. Styles: styles/dashboard-home.css (.dash-root) +
   styles/shelf.css (.shx-*). */

export type DashView = "home" | "shelf" | "ritual" | "profile" | "profile-settings" | "patch-notes";

const ic = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
const IconHome = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4.5 10.8L12 3.8l7.5 7" /><path d="M6 9.5v9.3a1.7 1.7 0 0 0 1.7 1.7h8.6a1.7 1.7 0 0 0 1.7-1.7V9.5" /><path d="M9.8 20.5v-4.9a2.2 2.2 0 0 1 4.4 0v4.9" /></svg>);
const IconLibrary = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 20V7a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2z" /><path d="M4 20a2 2 0 0 1 2-2h13" /><path d="M8 9h7" /></svg>);
const IconLeaf = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M5 19C5 10 12 4 20 4c0 8-6 15-15 15z" /><path d="M5 19c3-6 7-9.5 11-11" /></svg>);
const IconArrowRight = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 12h15" /><path d="M13 5l7 7-7 7" /></svg>);
const IconSun = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
const IconMoon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>);

interface Props {
  state: MoraState;
  view: DashView;
  active: number;
  setActive: (i: number) => void;
  onOpenDetail: (slug: string) => void;
  onOpenInProgress: () => void;
  onOpenShelfStory: (slug: string) => void;
  onNavigate: (view: DockView) => void;
  onToggleTheme: () => void;
  shelfMode: ShelfMode;
  setState: Dispatch<SetStateAction<MoraState>>;
  onOpenSettings: () => void;
  onBackToProfile: () => void;
  onOpenPatchNotes: () => void;
  onBackToSettings: () => void;
}

/* In-progress placeholders shown in the main column for the paused
   sections (copy mirrors the mobile PlaceholderScreen). */
const PLACEHOLDERS: Record<"ritual", { title: string; body: string }> = {
  ritual: { title: "Ritual is coming in the next build", body: "Your reading progress will live here. This step is in progress right now." },
};

function fanTransform(offset: number): CSSProperties {
  /* cards anchor to the stage's bottom edge (CSS bottom: 0) so the
     card -> dots -> excerpt spacing locks at a constant 64px at any height */
  if (offset === 0) return { transform: "translate(-50%, 0) rotate(0deg) scale(1)", zIndex: 3 };
  const dir = offset > 0 ? 1 : -1;
  return {
    transform: `translate(calc(-50% + ${dir * 232}px), 0) rotate(${dir * 4}deg) scale(0.93)`,
    zIndex: 2,
  };
}

export function DashboardHome({ state, view, active, setActive, onOpenDetail, onOpenInProgress, onOpenShelfStory, onNavigate, onToggleTheme, shelfMode, setState, onOpenSettings, onBackToProfile, onOpenPatchNotes, onBackToSettings }: Props) {
  const theme = state.theme;
  const story = STORIES[active];
  const isHome = view === "home";
  const isShelf = view === "shelf";
  const placeholder = view === "ritual" ? PLACEHOLDERS[view] : null;
  /* Halo source: Profile/Settings use the profile image itself as the
     halo wash (user, 27 Dec); other shell views keep the per-story halo. */
  const haloSrc = view === "profile" || view === "profile-settings" || view === "patch-notes"
    ? avatarImg
    : theme === "light" ? story.coverImg : story.ambImg;

  return (
    <div className="dash-root" data-theme={theme} data-rail="a" data-halo={view === "profile" || view === "profile-settings" || view === "patch-notes" ? "profile" : undefined}>
      <aside className="dash-side">
        <div className="dash-logo-block">
          <img className="dash-logo-img" src={theme === "light" ? moraLogoDark : moraLogo} alt="Mora" />
        </div>
        <nav className="dash-nav" aria-label="Primary">
          <button type="button" className={`dash-nav-btn${isHome ? " on" : ""}`} aria-label="Home" aria-current={isHome ? "page" : undefined} onClick={() => onNavigate("home")}>{IconHome}</button>
          <button type="button" className={`dash-nav-btn${view === "shelf" ? " on" : ""}`} aria-label="Shelf" aria-current={view === "shelf" ? "page" : undefined} onClick={() => onNavigate("library")}>{IconLibrary}</button>
          <button type="button" className={`dash-nav-btn${view === "ritual" ? " on" : ""}`} aria-label="Ritual" aria-current={view === "ritual" ? "page" : undefined} onClick={() => onNavigate("progress")}>{IconLeaf}</button>
        </nav>
        <button type="button" className={`dash-profile-btn${view === "profile" || view === "profile-settings" || view === "patch-notes" ? " on" : ""}`} aria-label="Profile" aria-current={view === "profile" || view === "profile-settings" || view === "patch-notes" ? "page" : undefined} onClick={() => onNavigate("profile")}><img src={avatarImg} alt="" decoding="async" fetchPriority="high" /></button>
      </aside>

      <main className="dash-main">
        {/* Mora ambient: per-story glow layers + keyed halo wash following the
            active card (mobile recipe); full strength on every shell
            screen (home + paused sections) — halo is the core look.
            /shelf paints its own Paper Boats ambient (ShelfDesktop). */}
        {!isShelf && (
          <>
            <div className="ambient-stack" aria-hidden="true">
              {STORIES.map((s, i) => (
                <div
                  key={s.slug}
                  className={`ambient-layer${i === active ? " on" : ""}`}
                  style={{ "--glow": s.glow } as CSSProperties}
                />
              ))}
            </div>
            <div className="dash-halo" aria-hidden="true">
              <img key={haloSrc} src={haloSrc} alt="" />
            </div>
          </>
        )}

        <button
          type="button"
          className="dash-theme-btn"
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          onClick={onToggleTheme}
        >
          {theme === "dark" ? IconSun : IconMoon}
        </button>

        {isShelf ? (
          <ShelfDesktop shelfMode={shelfMode} onOpenInProgress={onOpenInProgress} onOpenShelfStory={onOpenShelfStory} />
        ) : view === "profile" ? (
          <ProfileDesk
            embedded
            state={state}
            onToggleTheme={onToggleTheme}
            onNavigate={onNavigate}
            onOpenSettings={onOpenSettings}
            onOpenInProgress={onOpenInProgress}
            onOpenDetail={onOpenDetail}
          />
        ) : view === "profile-settings" ? (
          <ProfileSettings
            embedded
            state={state}
            setState={setState}
            onBack={onBackToProfile}
            onToggleTheme={onToggleTheme}
            onNavigate={onNavigate}
            onOpenPatchNotes={onOpenPatchNotes}
          />
        ) : view === "patch-notes" ? (
          <PatchNotes
            embedded
            state={state}
            onBack={onBackToSettings}
            onToggleTheme={onToggleTheme}
            onNavigate={onNavigate}
          />
        ) : placeholder ? (
          <section className="dash-placeholder" aria-label="Ritual placeholder">
            <div className="ph-icon glass-btn">
              {IconLeaf}
            </div>
            <h2>{placeholder.title}</h2>
            <p>{placeholder.body}</p>
          </section>
        ) : (
          <div className="dash-home-col">
            <div className="fan-stage">
              {STORIES.map((s, i) => {
                const isFront = i === active;
                const offset = isFront ? 0 : ((i - active + STORIES.length) % STORIES.length === 1 ? 1 : -1);
                return (
                  <button
                    key={s.slug}
                    type="button"
                    className="fan-card"
                    style={{
                      ...fanTransform(offset),
                      /* coloured glow shadow (PhoneD recipe); edge ring is the CSS rim ring */
                      boxShadow: isFront
                        ? `0 34px 72px -16px rgba(${s.glow},.55), 0 10px 28px -10px rgba(0,0,0,.55)`
                        : `0 18px 44px -16px rgba(${s.glow},.35), 0 8px 22px -8px rgba(0,0,0,.5)`,
                    }}
                    aria-label={isFront ? `${s.title}, ${s.minutes} min read. Open details` : `${s.title}, ${s.minutes} min read. Select`}
                    onClick={() => (isFront ? onOpenDetail(s.slug) : setActive(i))}
                  >
                    <img src={s.remoteImg} alt="" draggable={false} decoding="async" />
                    <span className="card-dim" style={{ opacity: isFront ? 0 : 0.18 }} aria-hidden="true" />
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
                );
              })}
            </div>

            <div className="dash-bottom">
              <div className="fan-dots" role="tablist" aria-label="Choose a story">
                {STORIES.map((s, i) => (
                  <button key={s.slug} type="button" aria-label={s.title} aria-selected={i === active}
                    className={`fan-dot${i === active ? " on" : ""}`} onClick={() => setActive(i)} />
                ))}
              </div>

              <p className="dash-excerpt">{story.excerpt}</p>

              <button type="button" className="begin-pill" onClick={() => onOpenDetail(story.slug)}>
                Begin {story.minutes} min Read <span className="begin-arrow">{IconArrowRight}</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
