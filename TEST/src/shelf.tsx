import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./shelf.css";
import cover1 from "./assets/cover1.webp";
import cover2 from "./assets/cover2.webp";
import cover3 from "./assets/cover3.webp";
import cover4 from "./assets/cover4.webp";
import cover5 from "./assets/cover5.webp";
import cover6 from "./assets/cover6.webp";
import avatarImg from "./assets/avatar.webp";

/* TEST ONLY — Shelf screen concepts (15 Dec 2026). Not wired into core/.
   Concept (user, 15 Dec): the tab is named "Shelf" but holds a toggle —
   Bookstore (whole catalogue, add to shelf) ⇄ Shelf (your books: saved,
   in-progress and finished). Toggle: A List · B Grid & plank · C Collections.
   `?v=B` opens a variant directly, `?clean=1` hides the test bar.
   Sample reader state is lab data (saved/finished/progress/liked), the
   buttons are functional within the lab. Theme shared `dash-theme` key. */

interface Book {
  slug: string;
  title: string;
  author: string;
  genre: string;
  minutes: number;
  cover: string;
  glow: string;
}
const BOOKS: Book[] = [
  { slug: "first-light-on-the-timberline", title: "First Light on the Timberline", author: "Elena Rostova", genre: "Nature", minutes: 4, cover: cover3, glow: "232,168,108" },
  { slug: "patience-of-wet-clay", title: "Patience of Wet Clay", author: "Kenji Sato", genre: "Craft", minutes: 6, cover: cover6, glow: "214,156,92" },
  { slug: "still-water-cabin", title: "Still Water Cabin", author: "Maren Solberg", genre: "Mystery", minutes: 3, cover: cover4, glow: "70,110,160" },
  { slug: "letters-from-the-conservatory", title: "Letters from the Conservatory", author: "Mora Editorial", genre: "Letters", minutes: 5, cover: cover2, glow: "110,125,140" },
  { slug: "the-night-ferry", title: "The Night Ferry", author: "Mora Editorial", genre: "Mystery", minutes: 4, cover: cover5, glow: "88,138,118" },
  { slug: "neighbourhood-cats", title: "A Field Guide to Neighbourhood Cats", author: "Mora Editorial", genre: "Nature", minutes: 2, cover: cover1, glow: "168,164,110" },
];
/* lab sample reader state */
const FINISHED: Record<string, boolean> = { "first-light-on-the-timberline": true };
const PROGRESS: Record<string, number> = { "still-water-cabin": 0.43 };
const LIKED: Record<string, boolean> = { "patience-of-wet-clay": true, "still-water-cabin": true };
const GENRES = ["All", ...Array.from(new Set(BOOKS.map((b) => b.genre)))];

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
const PlusIcon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M12 5v14M5 12h14" /></svg>);
const CheckIcon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4.5 12.5l5 5 10-11" /></svg>);
const HeartIcon = ({ filled }: { filled?: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic} fill={filled ? "currentColor" : "none"}><path d="M12 20.5s-7.5-4.6-9.3-9C1.5 8 3.6 4.9 6.9 4.9c2 0 3.7 1.1 5.1 3 1.4-1.9 3.1-3 5.1-3 3.3 0 5.4 3.1 4.2 6.6-1.8 4.4-9.3 9-9.3 9z" /></svg>
);

type Variant = "A" | "B" | "C";
const VARIANTS: { id: Variant; name: string }[] = [
  { id: "A", name: "List + segmented" },
  { id: "B", name: "Cover grid & plank" },
  { id: "C", name: "Collections" },
];
type Tab = "bookstore" | "shelf";

function StatusBadge({ b }: { b: Book }) {
  if (FINISHED[b.slug]) return <span className="sf-badge done">{CheckIcon}Finished</span>;
  const p = PROGRESS[b.slug] ?? 0;
  if (p > 0.01) return <span className="sf-badge">{Math.round(p * 100)}% read</span>;
  return null;
}

function ShelfLab() {
  const params = new URLSearchParams(window.location.search);
  const v0 = params.get("v");
  const clean = params.get("clean") === "1";
  const [variant, setVariant] = useState<Variant>(v0 === "A" || v0 === "B" || v0 === "C" ? v0 : "A");
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try { return localStorage.getItem("dash-theme") === "dark" ? "dark" : "light"; } catch { return "light"; }
  });
  const [tab, setTab] = useState<Tab>(params.get("tab") === "shelf" ? "shelf" : "bookstore");
  const [genre, setGenre] = useState("All");
  const [saved, setSaved] = useState<Record<string, boolean>>({
    "first-light-on-the-timberline": true,
    "patience-of-wet-clay": true,
    "the-night-ferry": true,
  });
  const [openCol, setOpenCol] = useState<string | null>(null);

  const toggleTheme = () =>
    setTheme((t) => {
      const n: "light" | "dark" = t === "light" ? "dark" : "light";
      try { localStorage.setItem("dash-theme", n); } catch { /* private mode */ }
      return n;
    });
  const toggleSaved = (slug: string) =>
    setSaved((s) => ({ ...s, [slug]: !s[slug] }));

  const isMine = (b: Book) => Boolean(saved[b.slug] || FINISHED[b.slug] || (PROGRESS[b.slug] ?? 0) > 0.01);
  const shelfBooks = BOOKS.filter(isMine);
  const groups = [
    { id: "continue", name: "Continue reading", books: BOOKS.filter((b) => !FINISHED[b.slug] && (PROGRESS[b.slug] ?? 0) > 0.01) },
    { id: "saved", name: "Saved for later", books: BOOKS.filter((b) => saved[b.slug] && !FINISHED[b.slug] && (PROGRESS[b.slug] ?? 0) <= 0.01) },
    { id: "finished", name: "Finished", books: BOOKS.filter((b) => FINISHED[b.slug]) },
  ].filter((g) => g.books.length > 0);
  const storeBooks = genre === "All" ? BOOKS : BOOKS.filter((b) => b.genre === genre);
  const info = VARIANTS.find((x) => x.id === variant)!;

  const saveBtn = (b: Book, label?: boolean) => (
    <button
      type="button"
      className={`sf-save${saved[b.slug] ? " on smoked" : " glass"}`}
      aria-pressed={Boolean(saved[b.slug])}
      aria-label={saved[b.slug] ? `Remove ${b.title} from shelf` : `Add ${b.title} to shelf`}
      onClick={() => toggleSaved(b.slug)}
    >
      {saved[b.slug] ? CheckIcon : PlusIcon}
      {label && <span>{saved[b.slug] ? "On shelf" : "Add to shelf"}</span>}
    </button>
  );

  const meta = (b: Book) => (
    <span className="sf-meta">{b.author} · {b.genre} · {b.minutes} min{LIKED[b.slug] ? " · " : ""}</span>
  );

  const rowList = (books: Book[]) => (
    <div className="sf-list">
      {books.map((b) => (
        <div key={b.slug} className="sf-row glass">
          <img className="sf-thumb" src={b.cover} alt="" draggable={false} />
          <span className="sf-row-main">
            <span className="sf-row-title">{b.title}</span>
            {meta(b)}
            {LIKED[b.slug] && <span className="sf-row-sub">Liked<HeartIcon filled /></span>}
            <StatusBadge b={b} />
          </span>
          {saveBtn(b)}
        </div>
      ))}
    </div>
  );

  const grid = (books: Book[]) => (
    <div className="sf-grid">
      {books.map((b) => (
        <div key={b.slug} className="sf-cell">
          <div className="sf-coverwrap">
            <img className="sf-cover" src={b.cover} alt="" draggable={false} />
            <span className="sf-min">{b.minutes} min</span>
            {LIKED[b.slug] && <span className="sf-heart"><HeartIcon filled /></span>}
          </div>
          <span className="sf-cell-title">{b.title}</span>
          <span className="sf-cell-sub">{b.author} · {b.genre}</span>
          <StatusBadge b={b} />
          {saveBtn(b, true)}
        </div>
      ))}
    </div>
  );

  const plank = (books: Book[]) => (
    <div className="sf-plankrow">
      <div className="sf-plank">
        {books.map((b) => (
          <div key={b.slug} className="sf-spine">
            <img src={b.cover} alt="" draggable={false} />
            <span className="sf-spine-title">{b.title}</span>
          </div>
        ))}
      </div>
      {books.map((b) => (
        <div key={b.slug} className="sf-plank-actions">
          <span className="sf-row-main">
            <span className="sf-plank-name">{b.title}</span>
            <StatusBadge b={b} />
          </span>
          {saveBtn(b)}
        </div>
      ))}
    </div>
  );

  const collections = (
    <div className="sf-cols">
      {groups.map((g) => (
        <section key={g.id} className="sf-col glass" aria-label={g.name}>
          <button type="button" className="sf-col-head" aria-expanded={openCol === g.id}
            onClick={() => setOpenCol(openCol === g.id ? null : g.id)}>
            <span className="sf-stack" aria-hidden="true">
              {g.books.slice(0, 3).map((b, i) => (
                <img key={b.slug} src={b.cover} alt="" draggable={false} style={{ transform: `rotate(${(i - 1) * 7}deg) translateX(${i * 9}px)`, zIndex: i }} />
              ))}
            </span>
            <span className="sf-col-main">
              <span className="sf-col-name">{g.name}</span>
              <span className="sf-col-count">{g.books.length} {g.books.length === 1 ? "book" : "books"}</span>
            </span>
            <span className={`sf-chev${openCol === g.id ? " open" : ""}`}>›</span>
          </button>
          {openCol === g.id && rowList(g.books)}
        </section>
      ))}
      {shelfBooks.length === 0 && (
        <p className="sf-empty">Nothing here yet — add books from the Bookstore.</p>
      )}
    </div>
  );

  const shelfBody =
    variant === "A" ? (
      <>
        {groups.map((g) => (
          <section key={g.id} aria-label={g.name}>
            <h2 className="sf-h">{g.name}</h2>
            {rowList(g.books)}
          </section>
        ))}
      </>
    ) : variant === "B" ? (
      plank(shelfBooks)
    ) : (
      collections
    );

  const storeBody =
    variant === "A" ? rowList(storeBooks) : variant === "B" ? grid(storeBooks) : (
      <div className="sf-snap">
        {storeBooks.map((b) => (
          <div key={b.slug} className="sf-snapcard glass">
            <img className="sf-snapcover" src={b.cover} alt="" draggable={false} />
            <span className="sf-row-main">
              <span className="sf-row-title">{b.title}</span>
              {meta(b)}
              <StatusBadge b={b} />
            </span>
            {saveBtn(b, true)}
          </div>
        ))}
      </div>
    );

  return (
    <div className={`sf-root${clean ? " sf-clean" : ""}`}>
      {!clean && (
        <div className="sf-test" role="group" aria-label="Shelf variant">
          <div className="sf-test-pill">
            {VARIANTS.map((x) => (
              <button key={x.id} type="button" aria-pressed={variant === x.id} onClick={() => setVariant(x.id)}>{x.id}</button>
            ))}
          </div>
          <span className="sf-test-cap"><b>{info.id}</b> · {info.name}</span>
        </div>
      )}

      <div className="phone sf-phone" data-theme={theme}>
        <div className="halo" aria-hidden="true"><img src={BOOKS[0].cover} alt="" /></div>
        <header className="sf-head">
          <h1 className="sf-title">Shelf</h1>
          <button type="button" className="icon-circle glass" aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={toggleTheme}>
            {theme === "dark" ? SunIcon : MoonIcon}
          </button>
        </header>

        <div className="sf-seg glass" role="tablist" aria-label="Bookstore or Shelf">
          <button type="button" role="tab" aria-selected={tab === "bookstore"} className={`sf-seg-btn${tab === "bookstore" ? " smoked on" : ""}`} onClick={() => setTab("bookstore")}>
            Bookstore<span className="sf-seg-count">{BOOKS.length}</span>
          </button>
          <button type="button" role="tab" aria-selected={tab === "shelf"} className={`sf-seg-btn${tab === "shelf" ? " smoked on" : ""}`} onClick={() => setTab("shelf")}>
            Shelf<span className="sf-seg-count">{shelfBooks.length}</span>
          </button>
        </div>

        <main className="sf-main">
          {tab === "bookstore" ? (
            <>
              <div className="sf-chips" role="group" aria-label="Filter by genre">
                {GENRES.map((g) => (
                  <button key={g} type="button" aria-pressed={genre === g}
                    className={`sf-chip${genre === g ? " smoked on" : " glass"}`} onClick={() => setGenre(g)}>{g}</button>
                ))}
              </div>
              {storeBody}
            </>
          ) : shelfBooks.length === 0 ? (
            <p className="sf-empty">Nothing here yet — add books from the Bookstore.</p>
          ) : (
            shelfBody
          )}
        </main>

        <nav className="dock-wrap" aria-label="Primary">
          <div className="dock-d">
            <button type="button" className="dock-item-d circle-item glass" aria-label="Home">{HomeIcon}</button>
            <div className="dock-group glass">
              <button type="button" className="dock-item-d dock-active smoked" aria-current="page">{LibraryIcon}Shelf</button>
              <button type="button" className="dock-item-d">{LeafIcon}Ritual</button>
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
  <StrictMode><ShelfLab /></StrictMode>,
);
