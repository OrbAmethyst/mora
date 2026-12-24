import { StrictMode, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import "./profile.css";
import avatarImg from "./assets/avatar.webp";
import ambBoats from "./assets/cover5.webp";
import coverTimberline from "./assets/cover3.webp";
import coverClay from "./assets/cover6.webp";
import coverStill from "./assets/cover4.webp";

/* TEST ONLY — Profile mock-up (24 Dec 2026), designed from
   docs/DESIGN_REFERENCE.md §3/§4 + DESIGN.md. Two review states in one
   page (harness segmented control top-left, TEST-only chrome like the
   A/B/C/D picker): signed-out magic-link flow (invite-only) and the
   signed-in account dashboard. Sample data — no auth, no network, no
   email is sent. Not wired into core/. Decisions + rationale are
   logged in docs/FEATURE_PLAN.md §7 (2026-12-24 Profile entry). */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
const IconSun = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4 1.4M17.7 6.3l1.4 1.4" /></svg>
);
const IconMoon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>
);
const IconChevron = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke} strokeWidth="2.2"><path d="M9 5l7 7-7 7" /></svg>
);
const IconMail = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 6.5L12 12.5l8.5-6" /></svg>
);
const IconCheck = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke} strokeWidth="2.4"><path d="M4 12.5l5 5L20 6.5" /></svg>
);

type Theme = "light" | "dark";
type ProfileState = "out" | "in";
type TextSize = "s" | "m" | "l";

const NOTES = [
  { quote: "Quiet attention, kept.", book: "First Light on the Timberline", date: "21 Dec", cover: coverTimberline },
  { quote: "Slow hands know the shape of patience.", book: "Patience of Wet Clay", date: "18 Dec", cover: coverClay },
  { quote: "Still water keeps its own counsel.", book: "Still Water Cabin", date: "12 Dec", cover: coverStill },
];

const STAMINA_LEVELS = [2, 3, 5, 10, 15] as const;

function Seg<T extends string>({
  label,
  options,
  value,
  onChange,
  className = "",
}: {
  label: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div className={`pf-seg pf-glass ${className}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={`pf-seg-btn${value === o.value ? " on" : ""}`}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function ProfilePage() {
  const [theme, setTheme] = useState<Theme>("light");
  const [state, setState] = useState<ProfileState>("out");
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [textSize, setTextSize] = useState<TextSize>("m");
  const [reminder, setReminder] = useState(false);
  const [shelfV3, setShelfV3] = useState(false);

  const dark = theme === "dark";

  const submitEmail = (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("Enter a valid email address.");
      setSentTo(null);
      return;
    }
    setError(null);
    setSentTo(value);
  };

  return (
    <div className="pf-root" data-theme={theme}>
      {/* Paper Boats ambient (Shelf/Profile shell screens run the halo at
          full strength, §0.1) — blurred wash + veil so glass has texture. */}
      <div className="pf-amb" aria-hidden="true">
        <img src={ambBoats} alt="" draggable={false} />
        <span className="pf-amb-veil" />
      </div>

      {/* Floating header (§3.8): controls sit directly over the scroller,
          no backing bar/strip. Left = TEST harness state switch (never
          product UI); right = production 44px theme circle. */}
      <header className="pf-head">
        <Seg<ProfileState>
          label="Preview state (test only)"
          className="pf-harness"
          options={[
            { value: "out", label: "Signed out" },
            { value: "in", label: "Signed in" },
          ]}
          value={state}
          onChange={(v) => { setState(v); setSentTo(null); setError(null); }}
        />
        <button
          type="button"
          className="pf-theme pf-glass"
          aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
          aria-pressed={dark}
          onClick={() => setTheme(dark ? "light" : "dark")}
        >
          {dark ? IconSun : IconMoon}
        </button>
      </header>

      <main className="pf-wrap">
        <p className="pf-caption">TEST mock-up · Sample data · No account is created and no email is sent</p>

        {state === "out" ? (
          <section className="pf-col pf-signin" aria-labelledby="pf-signin-title">
            <img className="pf-avatar-lg" src={avatarImg} alt="" draggable={false} />
            <h1 id="pf-signin-title" className="pf-hero-title">Your reading, in one place</h1>
            <p className="pf-hero-sub">
              Sign in to nest your progress, notes and preferences to your account — on every device you read on.
            </p>

            <div className="pf-panel pf-glass">
              {sentTo ? (
                <div className="pf-sent">
                  <span className="pf-sent-badge" aria-hidden="true">{IconCheck}</span>
                  <h2 className="pf-panel-title">Check your inbox</h2>
                  <p className="pf-panel-copy">
                    We sent a sign-in link to <strong>{sentTo}</strong>. It expires in 15 minutes — tap it and you’ll be signed in, no password needed.
                  </p>
                  <button type="button" className="pf-textbtn" onClick={() => { setSentTo(null); setEmail(""); }}>
                    Use a different email
                  </button>
                </div>
              ) : (
                <form className="pf-form" onSubmit={submitEmail} noValidate>
                  <h2 className="pf-panel-title">Sign in with a magic link</h2>
                  <p className="pf-panel-copy" id="pf-email-help">
                    Enter the email you were invited with. We’ll email you a secure sign-in link — there’s no password to remember.
                  </p>
                  <label className="pf-sr" htmlFor="pf-email">Email address</label>
                  <div className="pf-emailrow pf-glass">
                    <span className="pf-emailicon" aria-hidden="true">{IconMail}</span>
                    <input
                      id="pf-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      aria-describedby="pf-email-help"
                      aria-invalid={error ? true : undefined}
                      onChange={(e) => { setEmail(e.target.value); if (error) setError(null); }}
                    />
                  </div>
                  {error && (
                    <p className="pf-error" role="alert">{error}</p>
                  )}
                  <button type="submit" className="pf-primary">
                    Email me a sign-in link
                  </button>
                  <p className="pf-fineprint">Mora is invite-only in alpha. Only invited email addresses can sign in.</p>
                </form>
              )}
            </div>

            <div className="pf-panel pf-glass pf-reassure">
              <p><strong>Your place, kept.</strong> Progress, shelf and notes follow your account.</p>
              <p><strong>Calm by design.</strong> No password, no social feed, nothing to maintain.</p>
            </div>
          </section>
        ) : (
          <section className="pf-col pf-dash" aria-labelledby="pf-name">
            {/* Identity — quiet reader card: avatar/name/email/invite pill.
                Name+email come from the account (provider), not a form. */}
            <div className="pf-identity">
              <img className="pf-avatar" src={avatarImg} alt="" draggable={false} />
              <div className="pf-identity-copy">
                <h1 id="pf-name" className="pf-name">Alex Reader</h1>
                <p className="pf-email-text">alex@reader.example</p>
              </div>
              <span className="pf-invite-pill">Invited · Alpha</span>
            </div>

            {/* Your reading — the win metric is one finished read a day.
                Stamina ladder is earned (display only, never a picker). */}
            <h2 className="pf-section-title">Your reading</h2>
            <div className="pf-panel pf-glass pf-stats">
              <div className="pf-stat-row">
                <div className="pf-stat">
                  <span className="pf-stat-num">5 min</span>
                  <span className="pf-stat-label">Current level</span>
                </div>
                <div className="pf-stat">
                  <span className="pf-stat-num">12</span>
                  <span className="pf-stat-label">Days read</span>
                </div>
                <div className="pf-stat">
                  <span className="pf-stat-num">14</span>
                  <span className="pf-stat-label">Finished</span>
                </div>
              </div>
              <div className="pf-ladder" aria-label="Stamina level 5 minutes, 2 of 3 finishes toward the next level">
                {STAMINA_LEVELS.map((m) => (
                  <span key={m} className={`pf-ladder-step${m === 5 ? " on" : ""}`} aria-hidden="true">{m}</span>
                ))}
                <span className="pf-ladder-copy">2 of 3 finishes to 10 min</span>
              </div>
            </div>

            {/* My Notes — the one-line reflections kept at finish time
                (same collection the Shelf card now names "My Notes"). */}
            <h2 className="pf-section-title">My Notes</h2>
            <p className="pf-section-sub">One line kept from each finished read.</p>
            <div className="pf-panel pf-glass pf-notes">
              {NOTES.map((n) => (
                <button key={n.book} type="button" className="pf-note" aria-label={`Note from ${n.book}: ${n.quote}`}>
                  <img src={n.cover} alt="" draggable={false} />
                  <span className="pf-note-copy">
                    <span className="pf-note-quote">“{n.quote}”</span>
                    <span className="pf-note-meta">{n.book} · {n.date}</span>
                  </span>
                  <span className="pf-note-chev" aria-hidden="true">{IconChevron}</span>
                </button>
              ))}
            </div>

            <div className="pf-two-col">
              {/* Settings — preferences that already exist in MoraState:
                  theme lives on the floating toggle (not duplicated here),
                  text size is specced, V3 shelf look stays reserved. */}
              <section aria-labelledby="pf-settings-title">
                <h2 id="pf-settings-title" className="pf-section-title">Settings</h2>
                <div className="pf-panel pf-glass pf-rows">
                  <div className="pf-row">
                    <span className="pf-row-copy">
                      <span className="pf-row-title">Shelf appearance</span>
                      <span className="pf-row-sub">V3 is reserved — not active yet</span>
                    </span>
                    <span className="pf-row-ctl">
                      <span className="pf-mini-seg" role="group" aria-label="Shelf appearance">
                        <button type="button" className={`pf-mini-btn${!shelfV3 ? " on" : ""}`} aria-pressed={!shelfV3} onClick={() => setShelfV3(false)}>V4</button>
                        <button type="button" className="pf-mini-btn" aria-pressed={shelfV3} aria-disabled="true" title="Reserved — coming later" onClick={() => { /* reserved: V3 stays inactive in this mock */ }}>V3</button>
                      </span>
                    </span>
                  </div>
                  <div className="pf-row">
                    <span className="pf-row-copy">
                      <span className="pf-row-title">Reader text size</span>
                      <span className="pf-row-sub">Applies in the reader</span>
                    </span>
                    <span className="pf-row-ctl">
                      <Seg<TextSize>
                        label="Reader text size"
                        options={[
                          { value: "s", label: "S" },
                          { value: "m", label: "M" },
                          { value: "l", label: "L" },
                        ]}
                        value={textSize}
                        onChange={setTextSize}
                      />
                    </span>
                  </div>
                  <div className="pf-row">
                    <span className="pf-row-copy">
                      <span className="pf-row-title">Daily reminder</span>
                      <span className="pf-row-sub">Opt-in only, off by default</span>
                    </span>
                    <span className="pf-row-ctl">
                      <button
                        type="button"
                        className={`pf-switch${reminder ? " on" : ""}`}
                        role="switch"
                        aria-checked={reminder}
                        aria-label="Daily reminder"
                        onClick={() => setReminder(!reminder)}
                      >
                        <span className="pf-switch-knob" aria-hidden="true" />
                      </button>
                    </span>
                  </div>
                </div>
              </section>

              {/* Account — identity facts + the two account actions.
                  No password fields by design (magic-link provider owns
                  credentials); no delete-account drama at alpha. */}
              <section aria-labelledby="pf-account-title">
                <h2 id="pf-account-title" className="pf-section-title">Account</h2>
                <div className="pf-panel pf-glass pf-rows">
                  <div className="pf-row">
                    <span className="pf-row-copy">
                      <span className="pf-row-title">Signed in as</span>
                      <span className="pf-row-sub">alex@reader.example</span>
                    </span>
                  </div>
                  <div className="pf-row">
                    <span className="pf-row-copy">
                      <span className="pf-row-title">Invite</span>
                      <span className="pf-row-sub">Alpha member · access by invitation</span>
                    </span>
                  </div>
                  <button type="button" className="pf-row pf-row-btn" aria-label="Export my notes">
                    <span className="pf-row-copy">
                      <span className="pf-row-title">Export my notes</span>
                      <span className="pf-row-sub">Your reflections, as a file</span>
                    </span>
                    <span className="pf-note-chev" aria-hidden="true">{IconChevron}</span>
                  </button>
                </div>
                <button type="button" className="pf-signout pf-glass" onClick={() => setState("out")}>
                  Sign out
                </button>
              </section>
            </div>
          </section>
        )}

        <p className="pf-foot">Profile mock-up · TEST/profile.html · Not wired into core — design review only</p>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ProfilePage />
  </StrictMode>,
);
