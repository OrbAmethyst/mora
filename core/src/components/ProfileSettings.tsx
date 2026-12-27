import { useLayoutEffect, type Dispatch, type SetStateAction } from "react";
import type { MoraState } from "../lib/stamina";
import { IconBack, IconHome, IconLeaf, IconLibrary, IconMoon, IconSun } from "./icons";
import type { DockView } from "./Dock";
import { AvatarHero, FRAME_GEO, FRAME_OPTIONS } from "./AvatarHero";
import "../styles/profile-desk.css";

/* Settings — separate sub-page at /profile/settings (promoted from the
   TEST profile-desk settings panel, 27 Dec 2026). Reached from the
   circular gear beside the Profile hero stat pills via a history push,
   so in-app Back and the browser/phone gesture both return to Profile
   (App's popstate sync + onBackToProfile). Preferences write straight
   to MoraState (saved on this device): theme, avatar frame, card
   shadows (app-wide, live on desk + these panels), shelf appearance
   (Standard = shelfMode v4; Minimal = shelfMode v3 frameless tiles), reader
   text size, reminder opt-in. Accessibility rows state the system-
   behaviour the app already honours; sync/export rows are future
   (invite-only accounts trigger — docs/FEATURE_PLAN.md §5/§7).
   Mobile: standalone page (own ambient/header/dock). Desktop:
   embedded in the dashboard shell (rail stays, Profile selected). */

const avatarImg = "/avatar.webp"; /* public path, preloaded in index.html */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
const IconChevron = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M9 5l7 7-7 7" /></svg>
);

export function ProfileSettings({ state, setState, embedded = false, onBack, onToggleTheme, onNavigate, onOpenPatchNotes }: {
  state: MoraState;
  setState: Dispatch<SetStateAction<MoraState>>;
  embedded?: boolean;
  onBack: () => void;
  onToggleTheme: () => void;
  onNavigate: (view: DockView) => void;
  onOpenPatchNotes: () => void;
}) {
  const dark = state.theme === "dark";
  const patch = (p: Partial<MoraState>) => setState((s) => ({ ...s, ...p }));
  const frameGeo = state.avatarFrame === "pill" ? null : FRAME_GEO[state.avatarFrame];

  /* Open at the top: the previous page's scroll (window on mobile,
     the dashboard's .dash-main on desktop) otherwise carries into
     this page — the gear stays reachable while the desk is scrolled. */
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector(".dash-main")?.scrollTo(0, 0);
  }, []);

  return (
    <div
      className="pd-root"
      data-theme={state.theme}
      data-variant="v2"
      data-shadow={state.cardShadow}
      data-frame={state.avatarFrame}
      data-embedded={embedded}
      data-page="settings"
    >
      {!embedded && (
        <div className="pd-amb" aria-hidden="true">
          <img src={avatarImg} alt="" draggable={false} />
          <span className="pd-amb-veil" />
        </div>
      )}

      <div className="pd-col">
        <header className="pd-head">
          <button
            type="button"
            className="pd-icon-btn pd-glass"
            aria-label="Back to profile"
            onClick={onBack}
          >
            {IconBack}
          </button>
          <button
            type="button"
            className="pd-icon-btn pd-theme-btn pd-glass"
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={dark}
            onClick={onToggleTheme}
          >
            {dark ? IconSun : IconMoon}
          </button>
        </header>

        <main className="pd-main">
          <section className="pd-settings" aria-labelledby="pd-settings-title">
            <h2 id="pd-settings-title" className="pd-settings-title">Settings</h2>

            <h3 className="pd-set-group">Appearance</h3>
            <div className="pd-set-panel pd-glass">
              <div className="pd-set-row">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Theme</span>
                  <span className="pd-set-sub">Light or dark, everywhere</span>
                </span>
                <span className="pd-seg pd-set-seg" role="group" aria-label="Theme">
                  <button type="button" className={`pd-seg-btn${!dark ? " on" : ""}`} aria-pressed={!dark} onClick={() => patch({ theme: "light" })}>Light</button>
                  <button type="button" className={`pd-seg-btn${dark ? " on" : ""}`} aria-pressed={dark} onClick={() => patch({ theme: "dark" })}>Dark</button>
                </span>
              </div>
              <div className="pd-set-row pd-set-row--stack">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Picture frame</span>
                  <span className="pd-set-sub">Shape around your photo — exact preview below</span>
                </span>
                {/* Live preview: exact replica of the Profile hero
                    (shared AvatarHero) at natural size in a rectangle
                    viewport — the chosen shape as it looks on Profile. */}
                <div className="pd-frame-preview">
                  <AvatarHero geo={frameGeo} clipId="pd-preview-clip" edgeNote="Quietly reading" />
                  <span className="pd-name">Clara Vance</span>
                </div>
                <div className="pd-frame-opts" role="group" aria-label="Picture frame">
                  {FRAME_OPTIONS.map((o) => {
                    const geo = o.value === "pill" ? null : FRAME_GEO[o.value];
                    return (
                      <button
                        key={o.value}
                        type="button"
                        className={`pd-frame-opt pd-frame-opt--shapes${state.avatarFrame === o.value ? " on" : ""}`}
                        aria-pressed={state.avatarFrame === o.value}
                        aria-label={o.aria}
                        onClick={() => patch({ avatarFrame: o.value })}
                      >
                        {geo === null ? (
                          <span className="pd-frame-thumb-pill" aria-hidden="true" />
                        ) : (
                          <svg className="pd-frame-thumb" viewBox={`0 0 ${geo.w} ${geo.h}`} aria-hidden="true" focusable="false">
                            <path className="pd-frame-thumb-path" d={geo.outer} />
                          </svg>
                        )}
                        <span>{o.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="pd-set-row pd-set-row--stack">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Card shadows</span>
                  <span className="pd-set-sub">Depth on cards everywhere</span>
                </span>
                <span className="pd-seg pd-set-seg" role="group" aria-label="Card shadows">
                  <button type="button" className={`pd-seg-btn${state.cardShadow === "subtle" ? " on" : ""}`} aria-pressed={state.cardShadow === "subtle"} onClick={() => patch({ cardShadow: "subtle" })}>Subtle</button>
                  <button type="button" className={`pd-seg-btn${state.cardShadow === "standard" ? " on" : ""}`} aria-pressed={state.cardShadow === "standard"} onClick={() => patch({ cardShadow: "standard" })}>Standard</button>
                </span>
              </div>
              <div className="pd-set-row">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Shelf appearance</span>
                  <span className="pd-set-sub">Rich framed tiles or bare floating covers</span>
                </span>
                <span className="pd-seg pd-set-seg" role="group" aria-label="Shelf appearance">
                  <button type="button" className={`pd-seg-btn${state.shelfMode === "v4" ? " on" : ""}`} aria-pressed={state.shelfMode === "v4"} aria-label="Shelf appearance Standard" onClick={() => patch({ shelfMode: "v4" })}>Standard</button>
                  <button type="button" className={`pd-seg-btn${state.shelfMode === "v3" ? " on" : ""}`} aria-pressed={state.shelfMode === "v3"} aria-label="Shelf appearance Minimal" onClick={() => patch({ shelfMode: "v3" })}>Minimal</button>
                </span>
              </div>
            </div>

            <h3 className="pd-set-group">Reading &amp; ritual</h3>
            <div className="pd-set-panel pd-glass">
              <div className="pd-set-row">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Reader text size</span>
                  <span className="pd-set-sub">Applies in the reader</span>
                </span>
                <span className="pd-seg pd-set-seg" role="group" aria-label="Reader text size">
                  <button type="button" className={`pd-seg-btn${state.textSize === "s" ? " on" : ""}`} aria-pressed={state.textSize === "s"} aria-label="Small text" onClick={() => patch({ textSize: "s" })}>S</button>
                  <button type="button" className={`pd-seg-btn${state.textSize === "m" ? " on" : ""}`} aria-pressed={state.textSize === "m"} aria-label="Medium text" onClick={() => patch({ textSize: "m" })}>M</button>
                  <button type="button" className={`pd-seg-btn${state.textSize === "l" ? " on" : ""}`} aria-pressed={state.textSize === "l"} aria-label="Large text" onClick={() => patch({ textSize: "l" })}>L</button>
                </span>
              </div>
              <div className="pd-set-row">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Daily reminder</span>
                  <span className="pd-set-sub">A gentle nudge, only if you want one</span>
                </span>
                <button
                  type="button"
                  className={`pd-switch${state.reminderOn ? " on" : ""}`}
                  role="switch"
                  aria-checked={state.reminderOn}
                  aria-label="Daily reminder"
                  onClick={() => patch({ reminderOn: !state.reminderOn })}
                >
                  <span className="pd-switch-knob" aria-hidden="true" />
                </button>
              </div>
              <div className={`pd-set-row${state.reminderOn ? "" : " pd-set-row--dim"}`} aria-disabled={!state.reminderOn}>
                <span className="pd-set-copy">
                  <span className="pd-set-title">Reminder time</span>
                  <span className="pd-set-sub">{state.reminderOn ? "When your nudge arrives" : "Turn on the reminder to choose"}</span>
                </span>
                <span className="pd-set-value">7:00 PM</span>
              </div>
            </div>

            <h3 className="pd-set-group">Accessibility</h3>
            <div className="pd-set-panel pd-glass">
              <div className="pd-set-row">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Motion</span>
                  <span className="pd-set-sub">Calms animation when your system asks</span>
                </span>
                <span className="pd-set-value">Follows your system</span>
              </div>
              <div className="pd-set-row">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Transparency</span>
                  <span className="pd-set-sub">Solid glass when your system asks</span>
                </span>
                <span className="pd-set-value">Follows your system</span>
              </div>
            </div>

            <h3 className="pd-set-group">Your data</h3>
            <div className="pd-set-panel pd-glass">
              <button type="button" className="pd-set-row pd-set-row-btn" aria-label="Export my notes">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Export my notes</span>
                  <span className="pd-set-sub">Your reflections, as a file</span>
                </span>
                <span className="pd-set-chev" aria-hidden="true">{IconChevron}</span>
              </button>
              <button type="button" className="pd-set-row pd-set-row-btn" aria-label="Patch notes. Open patch notes" onClick={onOpenPatchNotes}>
                <span className="pd-set-copy">
                  <span className="pd-set-title">Patch notes</span>
                  <span className="pd-set-sub">What’s new, changed and fixed</span>
                </span>
                <span className="pd-set-chev" aria-hidden="true">{IconChevron}</span>
              </button>
              <div className="pd-set-row">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Sync</span>
                  <span className="pd-set-sub">Invite-only accounts come later</span>
                </span>
                <span className="pd-set-value">This device only</span>
              </div>
              <button type="button" className="pd-set-row pd-set-row-btn" aria-label="Clear reading data on this device">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Clear reading data</span>
                  <span className="pd-set-sub">Start over on this device</span>
                </span>
                <span className="pd-set-chev" aria-hidden="true">{IconChevron}</span>
              </button>
            </div>

            <p className="pd-set-foot">Preferences save on this device. Sync, export and reminders arrive with the next build.</p>
          </section>
        </main>
      </div>

      {!embedded && (
        <nav className="pd-dock" aria-label="Primary">
          <div className="pd-dock-inner" role="tablist" aria-label="Primary">
            <button
              type="button"
              role="tab"
              aria-selected={false}
              aria-label="Home"
              className="pd-dock-item pd-dock-circle pd-glass"
              onClick={() => onNavigate("home")}
            >
              {IconHome}
            </button>
            <div className="pd-dock-group pd-glass">
              <button
                type="button"
                role="tab"
                aria-selected={false}
                className="pd-dock-item"
                onClick={() => onNavigate("library")}
              >
                {IconLibrary}Shelf
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={false}
                className="pd-dock-item"
                onClick={() => onNavigate("progress")}
              >
                {IconLeaf}Ritual
              </button>
              <button
                type="button"
                role="tab"
                aria-selected
                aria-label="Profile"
                className="pd-dock-item pd-dock-avatar on"
                onClick={() => onNavigate("profile")}
              >
                <img src={avatarImg} alt="" draggable={false} decoding="async" fetchPriority="high" />
              </button>
            </div>
          </div>
        </nav>
      )}
    </div>
  );
}
