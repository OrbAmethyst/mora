import { StrictMode, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./bookstore-2.css";
import { BOOKSTORE_THUMBS } from "./bookstore-thumbs";
import coverBoats from "./assets/cover5.webp";

/* TEST ONLY — "Bookstore 2": ONLY the individual In Progress card is
   reused (straight: no tilt, no pool canvas). Layout follows the live
   Bookstore (core ShelfStore): live header row (toggle left, theme
   right, no Back — DESIGN_REFERENCE §3.8), search,
   Paper Boats feature banner, "Trending" (exactly 2 rows of catalogue
   cards), category tiles, then the remaining catalogue grid — all
   contained in the live container widths (desktop 1040px box / 944px
   inner; mobile 520px pane-inner). Card time pill is always left.
   Searching or picking a category collapses the editorial sections to
   a single filtered grid (chips remain to switch/clear). Tap a card →
   bottom bar with a mock Add. The My Shelf toggle side is a placeholder
   note — this test is the Bookstore side. Not wired into core/. */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
/* Exact production icons (core/src/components/icons.tsx). */
const IconSun = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4 1.4M17.7 6.3l1.4 1.4" /></svg>
);
const IconMoon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>
);
const IconSearch = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.8-3.8" /></svg>
);
const IconClose = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
/* Exact production Shelf icons (core/src/components/Shelf.tsx). */
const IconPlus = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke} strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
);
const IconChevron = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke} strokeWidth="2.2"><path d="M9 5l7 7-7 7" /></svg>
);
const IconCheck = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke} strokeWidth={2.4}><path d="M4 12.5l5 5L20 6.5" /></svg>
);

/* Live Bookstore sections (core/src/data/shelf.ts SHELF_FEATURE /
   SHELF_GENRES, verbatim) + placeholder-catalogue genre mapping for
   the tiles (our 50-book catalogue has no Horror/Thriller/Romance/
   Folklore genres — tiles map to the closest shelf genre). */
const FEATURE = {
  title: "Paper Boats",
  sub: "Lantern stories carried across dark water.",
  alt: "Paper Boats cover: a boy sitting among glowing paper boats on dark water",
};
const CATEGORIES: Array<{ emoji: string; title: string; sub: string; genre: string }> = [
  { emoji: "💀", title: "Horror", sub: "Beneath the surface", genre: "Mystery" },
  { emoji: "🔪", title: "Thriller", sub: "Cobalt & stillness", genre: "Short Fiction" },
  { emoji: "🌹", title: "Romance", sub: "Memory & dusk", genre: "Fiction" },
  { emoji: "🔍", title: "Mystery", sub: "Curiosity & wonder", genre: "Mystery" },
  { emoji: "🏮", title: "Folklore", sub: "Morning rituals", genre: "Poetry" },
  { emoji: "🖋️", title: "Essays", sub: "Quiet portraits", genre: "Essay" },
];

type Theme = "light" | "dark";

/* Placeholder catalogue — [title, author, genre, minutes] ×50. */
const RAW: Array<[string, string, string, number]> = [
  ["Paper Boats Along the Quay", "June Hartley", "Essay", 12],
  ["Hours Before Noon", "Tomás Rivera", "Short Fiction", 9],
  ["Threshold & Quiet", "Ingrid Voss", "Memoir", 15],
  ["Letters from the Sound", "Anaïs Fournier", "Fiction", 11],
  ["The Whale Road Home", "Erik Halvorsen", "Fiction", 14],
  ["Cats in the Winter Orchard", "Miriam Cho", "Essay", 7],
  ["Ghosts of the Low Tide", "Rowan Ellis", "Mystery", 13],
  ["The Girl Who Kept the Light", "Sofia Marek", "Fiction", 10],
  ["First Light on the Timberline", "Elena Rostova", "Nature", 4],
  ["Still Water Cabin", "Maren Solberg", "Mystery", 3],
  ["Patience of Wet Clay", "Kenji Sato", "Craft", 6],
  ["A Field Guide to Vanishing", "Petra Lindqvist", "Nature", 8],
  ["The Night Ferry", "Daniel Okafor", "Fiction", 16],
  ["Salt & Cedar", "Hana Yoshida", "Travel", 9],
  ["What the River Keeps", "Marta Iglesias", "Essay", 11],
  ["The Cartographer's Daughter", "Felix Andersen", "Fiction", 18],
  ["Small Hours in Kyoto", "Ren Takahashi", "Memoir", 8],
  ["The Glass Beekeeper", "Aoife Byrne", "Fiction", 12],
  ["Where the Nightingales Wait", "Oscar Lindgren", "Fiction", 17],
  ["The Salt Road Diaries", "Leila Haddad", "Travel", 14],
  ["Iron & Indigo", "Bruno Ferreira", "Craft", 11],
  ["The Archivist's Cat", "Agnes Whitmore", "Mystery", 7],
  ["Low Sun over Alder Creek", "Walter Pruitt", "Nature", 9],
  ["The Summer the Lake Froze Early", "Astrid Møller", "Fiction", 12],
  ["Marginalia", "Theo Barrett", "Essay", 6],
  ["The Pilgrim's Pocket Atlas", "Yasmin Rahal", "Travel", 13],
  ["Hearth: A Year of Slow Mornings", "Clara Whitfield", "Memoir", 10],
  ["The Signal Fire", "Marcus Hale", "Fiction", 15],
  ["The Lighthouse Keeper's Wife", "Freya Lind", "Mystery", 11],
  ["A Short History of Fog", "Peter Almqvist", "Essay", 8],
  ["The Night Orchard", "Mei-Ling Chen", "Poetry", 7],
  ["Crossings: Borders & Tea", "Omar Farouk", "Travel", 16],
  ["The Woodcutter's Almanac", "Henrik Dahl", "Nature", 9],
  ["Glaze & Ash", "Haruto Ishida", "Craft", 8],
  ["The Quietest Room in Lisbon", "Inês Duarte", "Fiction", 13],
  ["What We Keep in Borrowed Houses", "Margaret Ellison", "Memoir", 12],
  ["The Ferryman's Ledger", "Conor Daly", "Fiction", 14],
  ["Small Mercies of Winter Light", "Sanna Korhonen", "Poetry", 5],
  ["The River Archive", "Tomás Rivera", "Mystery", 15],
  ["Letters I Never Sent to the North", "Astrid Møller", "Essay", 9],
  ["The Orchard at the End of the Road", "Yusuf Adeyemi", "Fiction", 10],
  ["On the Care of Old Wooden Boats", "Nils Bergström", "Craft", 7],
  ["The Last Postcard from Vesper Lake", "Agnes Whitmore", "Fiction", 6],
  ["Wintering in the High Valley", "Katherine May", "Nature", 10],
  ["A Grammar of Rain", "Sanna Korhonen", "Poetry", 6],
  ["The Potter's North Road", "Mei-Ling Chen", "Craft", 9],
  ["Notes on a Slow Train", "Clara Whitfield", "Travel", 10],
  ["The House at Gull Point", "Nils Bergström", "Mystery", 13],
  ["Figments & Feathers", "Isabel Duarte", "Poetry", 5],
  ["The Last Orchard Keeper", "Yusuf Adeyemi", "Fiction", 15],
];

/* ---------- My Shelf | Bookstore toggle — ported from production
   Shelf.tsx (SegToggle), tap-only: lens glides via stylesheet transition
   with a small pop on land; duplicate labels in --lens-ink clipped to
   the lens rect follow it each frame. Production additionally drives
   the lens from the mobile pager swipe — not needed on a static page. */
type SegTab = "shelf" | "store";
interface LensFrame { x: number; y: number; w: number; h: number }
const SEG_TABS: Array<{ id: SegTab; label: string }> = [
  { id: "shelf", label: "My Shelf" },
  { id: "store", label: "Bookstore" },
];

function SegToggle({ tab, onChange }: { tab: SegTab; onChange: (t: SegTab) => void }) {
  const segRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLSpanElement>(null);
  const inkRef = useRef<HTMLSpanElement>(null);
  const inkRafRef = useRef(0);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const prevTabRef = useRef<SegTab | null>(null);

  const measureFrames = (): [LensFrame, LensFrame] | null => {
    const seg = segRef.current;
    if (!seg) return null;
    const sr = seg.getBoundingClientRect();
    const frames = btnRefs.current.map((btn) => {
      if (!btn) return null;
      const br = btn.getBoundingClientRect();
      return { x: br.left - sr.left - seg.clientLeft, y: br.top - sr.top - seg.clientTop, w: br.width, h: br.height };
    });
    if (!frames[0] || !frames[1]) return null;
    return [frames[0], frames[1]];
  };

  const stopInkFollow = () => {
    if (inkRafRef.current) cancelAnimationFrame(inkRafRef.current);
    inkRafRef.current = 0;
  };

  const setInkClipFromFrame = (x: number, y: number, w: number, h: number, frames: [LensFrame, LensFrame]) => {
    const ink = inkRef.current;
    if (!ink) return;
    const ox = frames[0].x;
    const oy = frames[0].y;
    const iw = frames[0].w + frames[1].w;
    const ih = frames[0].h;
    const left = Math.max(0, x - ox);
    const top = Math.max(0, y - oy);
    const right = Math.max(0, iw - (x - ox + w));
    const bottom = Math.max(0, ih - (y - oy + h));
    ink.style.clipPath = `inset(${top.toFixed(2)}px ${right.toFixed(2)}px ${bottom.toFixed(2)}px ${left.toFixed(2)}px)`;
  };

  const syncInkToLens = () => {
    const ink = inkRef.current;
    const lens = lensRef.current;
    if (!ink || !lens) return;
    const ir = ink.getBoundingClientRect();
    const lr = lens.getBoundingClientRect();
    const left = Math.max(0, lr.left - ir.left);
    const top = Math.max(0, lr.top - ir.top);
    const right = Math.max(0, ir.right - lr.right);
    const bottom = Math.max(0, ir.bottom - lr.bottom);
    ink.style.clipPath = `inset(${top.toFixed(2)}px ${right.toFixed(2)}px ${bottom.toFixed(2)}px ${left.toFixed(2)}px)`;
  };

  const followInk = () => {
    stopInkFollow();
    const ink = inkRef.current;
    if (!ink) return;
    const started = performance.now();
    const step = () => {
      if (!inkRef.current || !lensRef.current) { inkRafRef.current = 0; return; }
      syncInkToLens();
      if (performance.now() - started < 620) {
        inkRafRef.current = requestAnimationFrame(step);
      } else {
        inkRafRef.current = 0;
      }
    };
    inkRafRef.current = requestAnimationFrame(step);
  };

  const playPop = () => {
    const pop = popRef.current;
    if (!pop) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    pop.getAnimations().forEach((a) => a.cancel());
    pop.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.07)", offset: 0.38 },
        { transform: "scale(1)", offset: 1 },
      ],
      { duration: 430, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  };

  const placeLens = (animate: boolean) => {
    const lens = lensRef.current;
    const pop = popRef.current;
    if (!lens) return;
    const frames = measureFrames();
    if (!frames) return;
    const f = frames[tab === "shelf" ? 0 : 1];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const moving = animate && !reduce;
    stopInkFollow();
    lens.style.transition = moving ? "" : "none";
    if (!moving) lens.getAnimations().forEach((a) => a.cancel());
    if (pop) pop.style.transform = "";
    lens.style.width = `${f.w}px`;
    lens.style.height = `${f.h}px`;
    lens.style.transform = `translate3d(${f.x}px, ${f.y}px, 0)`;
    if (!moving) {
      setInkClipFromFrame(f.x, f.y, f.w, f.h, frames);
      void lens.offsetWidth;
      lens.style.transition = "";
    } else {
      syncInkToLens();
      followInk();
    }
  };

  useLayoutEffect(() => {
    placeLens(false);
    const update = () => placeLens(false);
    window.addEventListener("resize", update);
    if (document.fonts?.ready) document.fonts.ready.then(update).catch(() => {});
    return () => {
      window.removeEventListener("resize", update);
      stopInkFollow();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const changed = prevTabRef.current !== null && prevTabRef.current !== tab;
    if (changed) {
      placeLens(true);
      playPop();
    }
    prevTabRef.current = tab;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  return (
    <div className="bs2-seg glass" role="tablist" aria-label="My Shelf or Bookstore" ref={segRef}>
      <span className="bs2-seg-lens" aria-hidden="true" ref={lensRef}>
        <span className="bs2-seg-lens-inner" ref={popRef} />
      </span>
      <span className="bs2-seg-ink" aria-hidden="true" ref={inkRef}>
        {SEG_TABS.map((t) => (
          <span key={t.id} className="bs2-seg-ink-btn">{t.label}</span>
        ))}
      </span>
      {SEG_TABS.map((t, i) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={tab === t.id}
          className="bs2-seg-btn"
          ref={(el) => { btnRefs.current[i] = el; }}
          onClick={() => onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function App() {
  const [theme, setThemeState] = useState<Theme>(() => {
    const q = new URLSearchParams(window.location.search).get("theme");
    if (q === "dark" || q === "light") return q;
    try { return localStorage.getItem("dash-theme") === "dark" ? "dark" : "light"; } catch { return "light"; }
  });
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0a0a0c" : "#f2f2f7");
  }, [theme]);
  const toggleTheme = () => {
    setThemeState((prev) => {
      const next = prev === "light" ? "dark" : "light";
      try { localStorage.setItem("dash-theme", next); } catch { /* private mode */ }
      return next;
    });
  };

  const [tab, setTab] = useState<SegTab>("store");
  const genres = useMemo(() => ["All", ...Array.from(new Set(RAW.map((b) => b[2])))], []);
  const [genre, setGenre] = useState("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [added, setAdded] = useState<Record<number, boolean>>({});

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RAW.map((book, i) => ({ book, i })).filter(({ book }) => {
      if (genre !== "All" && book[2] !== genre) return false;
      if (!q) return true;
      return `${book[0]} ${book[1]} ${book[2]}`.toLowerCase().includes(q);
    });
  }, [genre, query]);

  const clearFilters = () => { setGenre("All"); setQuery(""); setSelected(null); };
  const sel = selected !== null ? RAW[selected] : null;
  /* Editorial sections show only in the unfiltered state; searching or
     picking a category collapses the page to the single results grid. */
  const filtered = query.trim() !== "" || genre !== "All";

  /* Trending = exactly 2 rows at the current grid width (measured from
     the live-width container, mirroring the grid's minmax/gap rules). */
  const wrapRef = useRef<HTMLElement>(null);
  const [trendingCount, setTrendingCount] = useState(10);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const cs = getComputedStyle(el);
      const inner = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const minCard = inner <= 440 ? 152 : 168;
      const gap = inner <= 440 ? 12 : 18;
      const cols = Math.max(2, Math.floor((inner + gap) / (minCard + gap)));
      setTrendingCount(cols * 2);
    };
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  type Entry = { book: [string, string, string, number]; i: number };
  const allEntries: Entry[] = RAW.map((book, i) => ({ book, i }));
  const trending = allEntries.slice(0, trendingCount);
  const remaining = allEntries.slice(trendingCount);

  const bookCard = ({ book: [title, author, bookGenre, minutes], i }: Entry, pos: number) => (
    <button
      key={`${title}-${i}`}
      type="button"
      role="listitem"
      className={`bs2-card${selected === i ? " bs2-card-selected" : ""}`}
      style={{ animationDelay: `${Math.min(pos, 24) * 28}ms` }}
      aria-label={`${title} by ${author} — ${bookGenre}, ${minutes} minutes`}
      onClick={() => setSelected(i)}
    >
      <span className="bs2-card-frame">
        <span className="bs2-card-art">
          <img src={BOOKSTORE_THUMBS[i]} alt="" draggable={false} decoding="async" loading={pos < 12 ? "eager" : "lazy"} />
          <span className="bs2-card-scrim" aria-hidden="true" />
          <span className="bs2-card-pill bs2-pill-left">{minutes} min</span>
          <span className="bs2-card-copy">
            <span className="bs2-card-author">{author}</span>
            <span className="bs2-card-title">{title}</span>
          </span>
        </span>
      </span>
    </button>
  );

  return (
    <div className="bs2-root" data-theme={theme}>
      {/* Live Shelf header (Shelf.tsx .shx-m-head-inner / .shx-d-top):
          segmented toggle left-aligned, theme circle right — no Back
          (Shelf is a tab root; production navigates via dock/rail). */}
      <header className="bs2-head">
        <SegToggle tab={tab} onChange={(t) => { setTab(t); setSelected(null); }} />
        <button
          type="button"
          className="bs2-theme glass"
          aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          onClick={toggleTheme}
        >
          {theme === "light" ? IconMoon : IconSun}
        </button>
      </header>

      <main className="bs2-wrap" ref={wrapRef}>
        {tab === "shelf" ? (
          <div className="bs2-shelf-note">
            <h2>My Shelf</h2>
            <p>
              Collections, finished books and saved lines live here in production.
              This test screen is exploring the other side of the toggle — the Bookstore.
            </p>
            <button type="button" className="glass" onClick={() => setTab("store")}>
              Back to Bookstore
            </button>
          </div>
        ) : (
        <>
        <div className="bs2-search glass">
          {IconSearch}
          <input
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelected(null); }}
            placeholder="Search title, author or genre"
            aria-label="Search books by title, author or genre"
          />
          {query && (
            <button type="button" className="bs2-search-clear" aria-label="Clear search" onClick={() => setQuery("")}>
              {IconClose}
            </button>
          )}
        </div>

        <p className="bs2-countline" aria-live="polite">
          {results.length} {results.length === 1 ? "story" : "stories"}
          {genre !== "All" ? ` · ${genre}` : ""}{" "}
          <span className="bs2-tag">· TEST placeholder catalogue</span>
        </p>

        {filtered ? (
          <>
            <div className="bs2-chips" role="group" aria-label="Filter by genre">
              {genres.map((gname) => (
                <button
                  key={gname}
                  type="button"
                  className={`bs2-chip glass${genre === gname ? " bs2-chip-on" : ""}`}
                  aria-pressed={genre === gname}
                  onClick={() => { setGenre(gname); setSelected(null); }}
                >
                  {gname}
                </button>
              ))}
            </div>

            {results.length > 0 ? (
              <div className="bs2-grid" role="list" aria-label={`${results.length} books`}>
                {results.map((entry, pos) => bookCard(entry, pos))}
              </div>
            ) : (
              <div className="bs2-empty">
                <p>Nothing on this shelf</p>
                <span>No stories match “{query}”{genre !== "All" ? ` in ${genre}` : ""}.</span>
                <button type="button" className="glass" onClick={clearFilters}>Clear search &amp; filters</button>
              </div>
            )}
          </>
        ) : (
          <>
            {/* Paper Boats feature banner (production .shx-feature) */}
            <article className="bs2-feature">
              <img className="bs2-feature-img" src={coverBoats} alt={FEATURE.alt} draggable={false} />
              <span className="bs2-feature-shade" aria-hidden="true" />
              <button
                type="button"
                className="bs2-feature-open"
                aria-label="Open Paper Boats Along the Quay"
                onClick={() => setSelected(0)}
              >
                <span className="bs2-feature-copy">
                  <span className="bs2-feature-title">{FEATURE.title}</span>
                  <span className="bs2-feature-sub">{FEATURE.sub}</span>
                </span>
              </button>
              <button
                type="button"
                className={`bs2-feature-add${added[0] ? " bs2-feature-add-on" : ""}`}
                aria-pressed={!!added[0]}
                aria-label={added[0] ? `Remove ${FEATURE.title} from My Shelf` : `Add ${FEATURE.title} to My Shelf`}
                onClick={() => setAdded((prev) => ({ ...prev, [0]: !prev[0] }))}
              >
                {added[0] ? IconCheck : IconPlus}
              </button>
            </article>

            {/* Trending — exactly two rows of catalogue cards */}
            <h2 className="bs2-section-title">Trending</h2>
            <div className="bs2-grid" role="list" aria-label="Trending books">
              {trending.map((entry, pos) => bookCard(entry, pos))}
            </div>

            {/* Categories — production genre tiles */}
            <div className="bs2-genres">
              {CATEGORIES.map((g) => (
                <button
                  key={g.title}
                  type="button"
                  className="bs2-genre glass"
                  aria-label={`${g.title}: ${g.sub}`}
                  onClick={() => { setGenre(g.genre); setSelected(null); window.scrollTo({ top: 0 }); }}
                >
                  <span className="bs2-genre-top">
                    <span className="bs2-emoji" aria-hidden="true">{g.emoji}</span>
                    <span className="bs2-go" aria-hidden="true">{IconChevron}</span>
                  </span>
                  <span className="bs2-genre-copy">
                    <span className="bs2-genre-title">{g.title}</span>
                    <span className="bs2-genre-sub">{g.sub}</span>
                  </span>
                </button>
              ))}
            </div>

            {/* Remaining catalogue */}
            <h2 className="bs2-section-title">All stories</h2>
            <div className="bs2-grid" role="list" aria-label="All stories">
              {remaining.map((entry, pos) => bookCard(entry, pos + trendingCount))}
            </div>
          </>
        )}
        </>
        )}
      </main>

      {sel && selected !== null && (
        <div className="bs2-selected glass" role="region" aria-label="Selected book">
          <div className="bs2-selected-copy">
            <p className="bs2-selected-title">{sel[0]}</p>
            <p className="bs2-selected-meta">{sel[1]} · {sel[2]} · {sel[3]} min</p>
          </div>
          <button
            type="button"
            className={`bs2-selected-add${added[selected] ? " bs2-selected-add-on" : ""}`}
            aria-pressed={!!added[selected]}
            onClick={() => setAdded((prev) => ({ ...prev, [selected]: !prev[selected] }))}
          >
            {added[selected] ? "Added ✓" : "Add"}
          </button>
          <button
            type="button"
            className="bs2-selected-close"
            aria-label="Dismiss selected book"
            onClick={() => setSelected(null)}
          >
            {IconClose}
          </button>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
