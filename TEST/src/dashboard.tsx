import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./home-dash.css";
import "./dashboard.css";
import cover3 from "./assets/cover3.webp";
import cover4 from "./assets/cover4.webp";
import cover6 from "./assets/cover6.webp";
import ambStill from "./assets/amb-still.webp";
import ambTimberline from "./assets/amb-timberline.webp";
import ambClay from "./assets/amb-clay.webp";
import moraLogo from "./assets/mora-glass.svg";
import moraLogoDark from "./assets/mora-glass-dark.svg";
import avatarImg from "./assets/avatar.webp";

/* TEST ONLY — dashboard home (layout base: Stitch frame "Home — Selection
   Page (Vellum Desktop)", 15 Dec 2026; v3 same day per user feedback).
   Left icon rail (96px): Mora-glass.svg logo (48px, full image, no crop)
   at top, Home/Shelf/Ritual 44px rounded-square icons (24px glyph, subtle
   hover frame, 12px gaps) under it, Profile
   avatar (user illustration, face-framed circle) at the rail bottom.
   Main: theme toggle top-right; carousel + excerpt + Begin centred as
   one group; Mobile D card layout
   (genre + minutes pills, author + title) centred in the viewport with the
   story excerpt below the dots; Begin pill is liquid glass and anchored at
   the bottom level with the rail Profile button; keyed halo + ambient wash
   follow the active card. Shelf/Ritual/Profile are "in progress"
   placeholders. Selecting the front card (or Begin) opens an in-test Detail
   view. Story excerpt/glow/amb data mirror core/src/data/stories.ts.
   Light/dark theme tokens mirror core Mobile D. Not wired to core/. */

const ic = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
const IconHome = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 10.5L12 3.8l8 6.7" /><path d="M6.2 9.2V19a1.8 1.8 0 0 0 1.8 1.8h8A1.8 1.8 0 0 0 17.8 19V9.2" /><path d="M9.8 20.8v-5.6a2.2 2.2 0 0 1 4.4 0v5.6" /></svg>);
const IconLibrary = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 20V7a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2z" /><path d="M4 20a2 2 0 0 1 2-2h13" /><path d="M8 9h7" /></svg>);
const IconLeaf = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M5 19C5 10 12 4 20 4c0 8-6 15-15 15z" /><path d="M5 19c3-6 7-9.5 11-11" /></svg>);
const IconBack = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M15 5l-7 7 7 7" /></svg>);
const IconBook = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>);
const IconBookmark = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>);
const IconTrash = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>);
const IconArrowRight = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 12h15" /><path d="M13 5l7 7-7 7" /></svg>);
const IconSun = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
const IconMoon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>);
function HeartIcon({ filled }: { filled: boolean }) {
  return (<svg viewBox="0 0 24 24" aria-hidden="true" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06-1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>);
}

interface Story {
  slug: string; title: string; author: string; genre: string; minutes: number;
  description: string; likes: number; bio: string; credit: string; cover: string;
  excerpt: string; glow: string; amb: string;
}
const STORIES: Story[] = [
  {
    slug: "still-water-cabin", title: "Still Water Cabin", author: "Maren Solberg",
    genre: "Mystery", minutes: 3, likes: 214, cover: cover4, amb: ambStill,
    excerpt: "Three quiet evenings by a still mountain lake with only a lantern and a notebook.",
    glow: "70,110,160",
    description: "Ten miles past the last logging road, a single timber cabin sits beside a mountain lake so windless its surface never ripples. Smoke rises in a dead-straight thread; warm amber light spills from the study window onto the glass-dark water. Every evening, an archivist sits at the desk inside, cataloging silence—until the night he steps onto the porch and notices that the cabin reflected in the lake is four minutes behind the one at his back.",
    bio: "Maren Solberg is a Norwegian-born speculative writer and former maritime weather observer whose fiction explores remote geography, acoustic phenomena, and quiet psychological unease. Her short stories have appeared in Nordic literary journals and audio anthologies. She divides her time between Bergen and an off-grid cabin without internet access.",
    credit: "Illustrations by Henrik Dalgaard",
  },
  {
    slug: "first-light-on-the-timberline", title: "First Light on the Timberline", author: "Elena Rostova",
    genre: "Nature", minutes: 4, likes: 186, cover: cover3, amb: ambTimberline,
    excerpt: "Why the quiet hour before sunrise above the tree line resets our sense of scale.",
    glow: "232,168,108",
    description: "Above the last stunted pine, a mountain hut stands where the valley's weather reports arrive a day late and the sunrise can be timed to the minute. Every dawn for eleven summers, its warden has recorded the exact second first light touches the wooden cross on the ridge. Then, on the final morning of the season, the light arrives out of sequence—too early for the cross, already warming the one small tree she planted herself.",
    bio: "Elena Rostova is a Slovenian-born mountain ecologist and essayist whose work follows the slow movement of alpine boundaries—treelines, snowlines, the thin places where one climate hands over to another. Her field notes and short essays appear in European nature journals. She spends her summers as a hut warden above the tree line and her winters in Ljubljana, writing both seasons down.",
    credit: "Illustrations by Sanna Vilkuna",
  },
  {
    slug: "patience-of-wet-clay", title: "Patience of Wet Clay", author: "Kenji Sato",
    genre: "Craft", minutes: 6, likes: 143, cover: cover6, amb: ambClay,
    excerpt: "What throwing stoneware by hand teaches an impatient mind about unhurried repetition.",
    glow: "214,156,92",
    description: "In a back-room Kyoto studio, an impatient young potter has thrown three hundred cylinders that collapsed at exactly the same height. Her teacher allows her no finished work, no glaze, no firing—only repetition, until the morning the clay in her hands finally stops listening to her hurry. What changes is not the clay. It is the speed at which she is willing to be taught.",
    bio: "Kenji Sato is a Kyoto-born ceramicist and essayist whose work follows the slow movement of alpine geographies. Trained in a family kiln tradition in Shigaraki, he now divides his time between the studio and teaching beginners who arrive, as he puts it, \"in a great deal of hurry.\" His short prose on craft appears regularly in Japanese and translated journals.",
    credit: "Illustrations by Aoi Tachibana",
  },
];
type Nav = "home" | "shelf" | "ritual" | "profile";

/* paused destinations — same "in progress" placeholder treatment, like core */
const PLACEHOLDER: Record<Nav, { icon: React.ReactNode; title: string; body: string }> = {
  home: { icon: IconHome, title: "", body: "" },
  shelf: { icon: IconLibrary, title: "Shelf is coming in the next build", body: "Your saved books will live here. This step is in progress right now." },
  ritual: { icon: IconLeaf, title: "Ritual is coming in the next build", body: "Your reading progress will live here. This step is in progress right now." },
  profile: { icon: <img src={avatarImg} alt="" />, title: "Profile is in progress", body: "Your reading profile will live here. This step is in progress right now." },
};

function fanTransform(offset: number): React.CSSProperties {
  /* cards anchor to the stage's bottom edge (CSS bottom: 0) so the
     card → dots → excerpt spacing locks at a constant 64px at any height */
  if (offset === 0) return { transform: "translate(-50%, 0) rotate(0deg) scale(1)", zIndex: 3 };
  const dir = offset > 0 ? 1 : -1;
  return {
    transform: `translate(calc(-50% + ${dir * 232}px), 0) rotate(${dir * 4}deg) scale(0.93)`,
    zIndex: 2,
  };
}

function App() {
  const [nav, setNav] = useState<Nav>("home");
  const [active, setActive] = useState(1); // Timberline front, like the Stitch frame
  const [detail, setDetail] = useState(false);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [shelved, setShelved] = useState<Record<string, boolean>>({});
  const [readerNote, setReaderNote] = useState(false);
  /* TEST ONLY — rail variant toggle (A liquid panel / B liquid panel +
     glass buttons / C floating capsule / D ghost); styles in dashboard.css */
  const [rail, setRail] = useState<"a" | "b" | "c" | "d">("a");
  const story = STORIES[active];

  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try { return localStorage.getItem("dash-theme") === "light" ? "light" : "dark"; } catch { return "dark"; }
  });
  const toggleTheme = () =>
    setTheme((t) => {
      const n = t === "dark" ? "light" : "dark";
      try { localStorage.setItem("dash-theme", n); } catch { /* private mode */ }
      return n;
    });

  const goNav = (n: Nav) => { setNav(n); setDetail(false); setReaderNote(false); };
  const openDetail = () => { setDetail(true); setReaderNote(false); };

  return (
    <div className="dash-root" data-theme={theme} data-rail={rail}>
      <aside className="dash-side">
        <div className="dash-logo-block">
          <img className="dash-logo-img" src={theme === "light" ? moraLogoDark : moraLogo} alt="Mora" />
        </div>
        <nav className="dash-nav" aria-label="Primary">
          <button type="button" className={`dash-nav-btn${nav === "home" && !detail ? " on" : ""}`} aria-label="Home" aria-current={nav === "home" ? "page" : undefined} onClick={() => goNav("home")}>{IconHome}</button>
          <button type="button" className={`dash-nav-btn${nav === "shelf" ? " on" : ""}`} aria-label="Shelf" aria-current={nav === "shelf" ? "page" : undefined} onClick={() => goNav("shelf")}>{IconLibrary}</button>
          <button type="button" className={`dash-nav-btn${nav === "ritual" ? " on" : ""}`} aria-label="Ritual" aria-current={nav === "ritual" ? "page" : undefined} onClick={() => goNav("ritual")}>{IconLeaf}</button>
        </nav>
        <button type="button" className={`dash-profile-btn${nav === "profile" ? " on" : ""}`} aria-label="Profile" aria-current={nav === "profile" ? "page" : undefined} onClick={() => goNav("profile")}><img src={avatarImg} alt="" /></button>
      </aside>

      <main className="dash-main">
        {/* Mora ambient: per-story glow layers + keyed halo wash following the
            active card (mobile recipe); dimmed on paused placeholder views */}
        <div className="ambient-stack" aria-hidden="true">
          {STORIES.map((s, i) => (
            <div
              key={s.slug}
              className={`ambient-layer${i === active ? " on" : ""}`}
              style={{ "--glow": s.glow } as React.CSSProperties}
            />
          ))}
        </div>
        <div className={`dash-halo${nav !== "home" && !detail ? " dim" : ""}`} aria-hidden="true">
          <img key={theme === "light" ? story.cover : story.amb} src={theme === "light" ? story.cover : story.amb} alt="" />
        </div>

        <button
          type="button"
          className="dash-theme-btn"
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          onClick={toggleTheme}
        >
          {theme === "dark" ? IconSun : IconMoon}
        </button>

        {detail ? (
          <section className="td-wrap" aria-label="Story detail (test)">
            <div className="td-head">
              <button type="button" className="glass-btn" aria-label="Back to Home" onClick={() => setDetail(false)}>{IconBack}</button>
            </div>
            <div className="td-grid">
              <div className="td-copy">
                <p className="td-author">{story.author}</p>
                <h1 className="td-title">{story.title}</h1>
                <p className="td-desc">{story.description}</p>
                <div className="td-meta">
                  <div className="td-meta-cell"><span className="td-meta-label">Reading time</span><span className="td-meta-value">{story.minutes} min</span></div>
                  <div className="td-meta-cell"><span className="td-meta-label">Genre</span><span className="td-meta-value">{story.genre}</span></div>
                </div>
                <button type="button" className="begin-btn" onClick={() => setReaderNote(true)}>{IconBook}Begin {story.minutes} min read</button>
                {readerNote && <p className="td-note glass-btn-note">TEST stub — the Reader flow lives in core and is not part of this layout test.</p>}
                <div className="td-secondary">
                  <button type="button" className="glass-btn td-sec" aria-pressed={!!liked[story.slug]} onClick={() => setLiked((s) => ({ ...s, [story.slug]: !s[story.slug] }))}>
                    <HeartIcon filled={!!liked[story.slug]} />{story.likes + (liked[story.slug] ? 1 : 0)}
                  </button>
                  <button type="button" className="glass-btn td-sec" aria-pressed={!!shelved[story.slug]} onClick={() => setShelved((s) => ({ ...s, [story.slug]: !s[story.slug] }))}>
                    {shelved[story.slug] ? IconTrash : IconBookmark}{shelved[story.slug] ? "Remove from shelf" : "Add to shelf"}
                  </button>
                </div>
                <section className="td-about" aria-label={`About ${story.author}`}>
                  <h2>About Author</h2>
                  <div className="td-about-row">
                    <span className="td-avatar" aria-hidden="true">{story.author.split(" ").map((w) => w[0]).join("")}</span>
                    <p>{story.bio}</p>
                  </div>
                </section>
                <p className="td-credit">{story.credit}</p>
              </div>
              <div className="td-cover-col">
                <div className="td-cover-wrap"><img src={story.cover} alt={`Cover art for ${story.title}`} /></div>
              </div>
            </div>
          </section>
        ) : nav !== "home" ? (
          <section className="dash-placeholder" aria-label={`${nav[0].toUpperCase() + nav.slice(1)} placeholder`}>
            <div className="ph-icon glass-btn">{PLACEHOLDER[nav].icon}</div>
            <h2>{PLACEHOLDER[nav].title}</h2>
            <p>{PLACEHOLDER[nav].body}</p>
          </section>
        ) : (
          <div className="dash-home-col">
            <div className="fan-stage">
              {STORIES.map((s, i) => {
                const isFront = i === active;
                const offset = isFront ? 0 : ((i - active + 3) % 3 === 1 ? 1 : -1);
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
                    onClick={() => (isFront ? openDetail() : setActive(i))}
                  >
                    <img src={s.cover} alt="" />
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

            <button type="button" className="begin-pill" onClick={openDetail}>
              Begin {story.minutes} min Read <span className="begin-arrow">{IconArrowRight}</span>
            </button>
            </div>
          </div>
        )}
      </main>

      <div className="db-toggle" role="tablist" aria-label="Side navbar variant">
        {([
          ["a", "Rail variant A — Liquid glass panel"],
          ["b", "Rail variant B — Liquid glass panel + glass buttons"],
          ["c", "Rail variant C — Floating liquid capsule"],
          ["d", "Rail variant D — Ghost, glass buttons only"],
        ] as const).map(([v, label]) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={rail === v}
            aria-label={label}
            title={label}
            className={`db-toggle-btn${rail === v ? " on" : ""}`}
            onClick={() => setRail(v)}
          >
            {v.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode><App /></StrictMode>,
);
