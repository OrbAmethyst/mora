import type { Story } from "../data/stories";
import { beginLabel, isLiked, isShelved } from "../lib/labels";
import type { MoraState } from "../lib/stamina";
import { IconBack, IconBook, IconBookmark, IconMoon, IconSun, IconTrash, HeartIcon } from "./icons";

/* Story detail — structure from the user's reference screenshots, Mora
   Liquid Glass system. Genre here only; no read counter (removed by
   decision, Dec 2026). Primary CTA is dynamic from local progress. */

interface Props {
  story: Story;
  state: MoraState;
  setState: React.Dispatch<React.SetStateAction<MoraState>>;
  onBack: () => void;
  onBegin: (slug: string) => void;
  onToggleTheme: () => void;
}

export function Detail({ story, state, setState, onBack, onBegin, onToggleTheme }: Props) {
  const liked = isLiked(story, state);
  const shelved = isShelved(story, state);
  const theme = state.theme;

  return (
    <div className="dt-root">
      <header className="app-head">
        <button type="button" className="app-icon-btn glass" aria-label="Back" onClick={onBack}>{IconBack}</button>
        <button
          type="button"
          className="app-icon-btn glass"
          aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          onClick={onToggleTheme}
        >
          {theme === "light" ? IconMoon : IconSun}
        </button>
      </header>

      <main className="dt-main">
        <section className="dt-copy">
          <p className="dt-author">{story.author}</p>
          <h1 className="dt-title">{story.title}</h1>
          <p className="dt-desc">{story.description}</p>

          <div className="dt-meta">
            <div className="dt-meta-cell">
              <span className="dt-meta-label">Reading time</span>
              <span className="dt-meta-value">{story.minutes} min</span>
            </div>
            <div className="dt-meta-cell">
              <span className="dt-meta-label">Genre</span>
              <span className="dt-meta-value">{story.genre}</span>
            </div>
          </div>

          <button type="button" className="primary-btn dt-begin" onClick={() => onBegin(story.slug)}>
            {IconBook}{beginLabel(story, state)}
          </button>

          <div className="dt-secondary">
            <button
              type="button"
              className="dt-sec-btn glass"
              aria-pressed={liked}
              aria-label={liked ? "Unlike this story" : "Like this story"}
              onClick={() => setState((s) => ({ ...s, likes: { ...s.likes, [story.slug]: !liked } }))}
            >
              <HeartIcon filled={liked} />{story.likes + (liked ? 1 : 0)}
            </button>
            <button
              type="button"
              className="dt-sec-btn glass"
              aria-pressed={shelved}
              aria-label={shelved ? "Remove from shelf" : "Add to shelf"}
              onClick={() => setState((s) => ({ ...s, shelfRemoved: { ...s.shelfRemoved, [story.slug]: shelved } }))}
            >
              {shelved ? IconTrash : IconBookmark}{shelved ? "Remove from shelf" : "Add to shelf"}
            </button>
          </div>

          <section className="dt-about" aria-label={`About ${story.author}`}>
            <h2 className="dt-about-title">About Author</h2>
            <div className="dt-about-row">
              <span className="dt-avatar" style={{ background: story.avatarBg, color: story.avatarFg }} aria-hidden="true">
                {story.authorInitials}
              </span>
              <p className="dt-bio">{story.bio}</p>
            </div>
          </section>

          <p className="dt-credit">Illustrations by {story.illustrationCredit}</p>
        </section>

        <aside className="dt-cover-col">
          <div className="dt-cover-wrap" style={{ boxShadow: `0 44px 90px -24px rgba(${story.glow},.55), 0 18px 40px -18px rgba(0,0,0,.35)` }}>
            <img className="dt-cover" src={story.coverImg} alt={`Cover art for ${story.title}`} onError={(e) => { e.currentTarget.style.opacity = "0"; }} />
          </div>
        </aside>
      </main>
    </div>
  );
}
