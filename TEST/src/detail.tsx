import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./detail.css";
import { getDetailStory, type DetailStory } from "./detail-data";

/* TEST ONLY — story detail page.
   Layout taken from the user's reference screenshots (author → title →
   blurb → meta trio → CTA → secondary actions → About Author → illustration
   credit, large cover opposite); colours/type/glass are Mora's canonical
   system (docs/DESIGN_REFERENCE.md), same recipe as Desktop C / Mobile D.
   Genre appears here only, never on thumbnails. Secondary actions are
   visual placeholders pending product decision. */

const ic = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const BackIcon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M15 5l-7 7 7 7" /></svg>);
const SunIcon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
const MoonIcon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>);
const BookIcon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>);
const HeartIcon = ({ filled }: { filled: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);
const TrashIcon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>);
const BookmarkIcon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>);

function DetailPage({ story }: { story: DetailStory }) {
  const params = new URLSearchParams(window.location.search);
  const [theme, setTheme] = useState<"light" | "dark">(params.get("theme") === "dark" ? "dark" : "light");
  const [liked, setLiked] = useState(false);
  const [shelved, setShelved] = useState(true);

  const beginLabel = `Begin ${story.minutes} min read`;
  const glowShadow = `0 44px 90px -24px rgba(${story.glow},.55), 0 18px 40px -18px rgba(0,0,0,.35)`;

  return (
    <div className="detail-root" data-theme={theme}>
      <img className="detail-amb" src={story.coverImg} alt="" aria-hidden="true" />
      <div className="detail-veil" aria-hidden="true" />

      <header className="detail-head">
        <a className="detail-icon-btn glass" href="/desktop.html" aria-label="Back to home">{BackIcon}</a>
        <button
          type="button"
          className="detail-icon-btn glass"
          aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
        >
          {theme === "light" ? MoonIcon : SunIcon}
        </button>
      </header>

      <main className="detail-main">
        <section className="detail-copy">
          <p className="detail-author">{story.author}</p>
          <h1 className="detail-title">{story.title}</h1>
          <p className="detail-desc">{story.description}</p>

          <div className="detail-meta">
            <div className="detail-meta-cell">
              <span className="detail-meta-label">Reading time</span>
              <span className="detail-meta-value">{story.minutes} min</span>
            </div>
            <div className="detail-meta-cell">
              <span className="detail-meta-label">Read</span>
              <span className="detail-meta-value">{story.readCount} times</span>
            </div>
            <div className="detail-meta-cell">
              <span className="detail-meta-label">Genre</span>
              <span className="detail-meta-value">{story.genre}</span>
            </div>
          </div>

          {story.slug === "still-water-cabin" ? (
            <a className="detail-begin primary" href="/gate.html">{BookIcon}{beginLabel}</a>
          ) : (
            <button type="button" className="detail-begin primary">{BookIcon}{beginLabel}</button>
          )}

          <div className="detail-secondary">
            <button
              type="button"
              className="detail-sec-btn glass"
              aria-pressed={liked}
              aria-label={liked ? "Unlike this story" : "Like this story"}
              onClick={() => setLiked((v) => !v)}
            >
              <HeartIcon filled={liked} />{story.likes + (liked ? 1 : 0)}
            </button>
            <button
              type="button"
              className="detail-sec-btn glass"
              aria-pressed={shelved}
              aria-label={shelved ? "Remove from shelf" : "Add to shelf"}
              onClick={() => setShelved((v) => !v)}
            >
              {shelved ? TrashIcon : BookmarkIcon}{shelved ? "Remove from shelf" : "Add to shelf"}
            </button>
          </div>

          <section className="detail-about" aria-label={`About ${story.author}`}>
            <h2 className="detail-about-title">About Author</h2>
            <div className="detail-about-row">
              <span className="detail-avatar" style={{ background: story.avatarBg, color: story.avatarFg }} aria-hidden="true">
                {story.authorInitials}
              </span>
              <p className="detail-bio">{story.bio}</p>
            </div>
          </section>

          <p className="detail-credit">Illustrations by {story.illustrationCredit}</p>
        </section>

        <aside className="detail-cover-col">
          <div className="detail-cover-wrap" style={{ boxShadow: glowShadow }}>
            <img className="detail-cover" src={story.coverImg} alt={`Cover art for ${story.title}`} />
          </div>
        </aside>
      </main>
    </div>
  );
}

function App() {
  const story = getDetailStory(new URLSearchParams(window.location.search).get("story"));
  return <DetailPage key={story.slug} story={story} />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
