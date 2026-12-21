import { StrictMode, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { createRoot } from "react-dom/client";
import "./shelf-final.css";
import coverCats from "./assets/cover1.webp";
import coverSun from "./assets/cover2.webp";
import coverFog from "./assets/cover3.webp";
import coverWhale from "./assets/cover4.webp";
import coverBoats from "./assets/cover5.webp";
import coverGlow from "./assets/cover6.webp";
import coverGhosts from "./assets/shelf-ghosts.webp";
import coverGirl from "./assets/shelf-girl.webp";
import avatarImg from "./assets/avatar.webp";
import moraLogo from "./assets/mora-glass.svg";
import moraLogoDark from "./assets/mora-glass-dark.svg";

/* TEST ONLY — Shelf final design (21 Dec 2026), from the user's three
   reference frames: My Shelf (light), Bookstore (light + dark).
   Two in-shelf sections toggled by the glass segmented pill:
     · My Shelf  — fan hero + 2×2 collections grid
     · Bookstore — Paper Boats feature + 2×3 genre grid
   Mobile keeps the product's persistent dock (Today circle + glass group
   [Shelf active, Ritual, avatar] — placement E); desktop keeps the
   dashboard shell (96px immersive glass rail, Shelf selected). Light + dark
   are fully tokenised from core/src/styles/tokens.css. Standard
   backdrop-filter only (no -webkit- twin — minifier trap §3). Not wired
   into core/. Variant toggle (TEST bar / ?variant=1|2|3|4): V1 keeps the
   framed glass fan hero + framed collection tiles, V2 drops the fan frame
   only, V3 drops both the fan frame and the four collection-tile frames,
   V4 = V2's frameless fan + framed collection tiles with richer tile glass
   in both light and dark. Query: ?view=auto|mobile|desktop &theme=light|dark
   &tab=shelf|bookstore &variant=1|2|3|4 &clean=1 hides the lab bar. */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const IconSun = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
);
const IconMoon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>
);
const IconHome = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M4.5 10.8L12 3.8l7.5 7" /><path d="M6 9.5v9.3a1.7 1.7 0 0 0 1.7 1.7h8.6a1.7 1.7 0 0 0 1.7-1.7V9.5" /><path d="M9.8 20.5v-4.9a2.2 2.2 0 0 1 4.4 0v4.9" /></svg>
);
const IconLibrary = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M4 20V7a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2z" /><path d="M4 20a2 2 0 0 1 2-2h13" /><path d="M8 9h7" /></svg>
);
const IconLeaf = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M5 19C5 10 12 4 20 4c0 8-6 15-15 15z" /><path d="M5 19c3-6 7-9.5 11-11" /></svg>
);
const IconPlus = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke} strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
);
const IconCheck = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke} strokeWidth="2.2"><path d="M4.5 12.5l5 5 10-11" /></svg>
);
const IconChevron = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke} strokeWidth="2.2"><path d="M9 5l7 7-7 7" /></svg>
);

type Tab = "shelf" | "bookstore";
type Theme = "light" | "dark";
type LabView = "auto" | "mobile" | "desktop";
type Variant = 1 | 2 | 3 | 4;

interface Collection {
  id: string;
  title: string;
  meta: string;
  covers: [string, string, string];
}

/* Sample shelf content mirrors the reference frames: Read & Finished
   (paper boats · sunburst · cats), Saved Lines (ghosts · whale · glow),
   In Progress (fog · big-eye portrait · paper boats), Short Essays
   (glow · sunburst · ghosts). */
const COLLECTIONS: Collection[] = [
  { id: "finished", title: "Read & Finished", meta: "14 books", covers: [coverBoats, coverSun, coverCats] },
  { id: "lines", title: "Saved Lines", meta: "42 notes", covers: [coverGhosts, coverWhale, coverGlow] },
  { id: "progress", title: "In Progress", meta: "3 books", covers: [coverFog, coverGirl, coverBoats] },
  { id: "essays", title: "Short Essays", meta: "19 essays", covers: [coverGlow, coverSun, coverGhosts] },
];

const GENRES = [
  { id: "horror", emoji: "💀", title: "Horror", sub: "Beneath the surface" },
  { id: "thriller", emoji: "🔪", title: "Thriller", sub: "Cobalt & stillness" },
  { id: "romance", emoji: "🌹", title: "Romance", sub: "Memory & dusk" },
  { id: "mystery", emoji: "🔍", title: "Mystery", sub: "Curiosity & wonder" },
  { id: "folklore", emoji: "🏮", title: "Folklore", sub: "Morning rituals" },
  { id: "essays", emoji: "🖋️", title: "Essays", sub: "Quiet portraits" },
];

const TABS: { id: Tab; label: string }[] = [
  { id: "shelf", label: "My Shelf" },
  { id: "bookstore", label: "Bookstore" },
];

function Ambient({ desktop = false }: { desktop?: boolean }) {
  return (
    <div className={`shx-amb${desktop ? " shx-amb-desktop" : ""}`} aria-hidden="true">
      <img className="shx-amb-img" src={coverBoats} alt="" draggable={false} />
      <span className="shx-amb-veil" />
    </div>
  );
}

type SegControl = {
  beginSwipe: (progress: number) => void;
  dragTo: (progress: number) => void;
  finishSwipe: (target: Tab) => void;
  cancelSwipe: () => boolean;
};

type LensFrame = { x: number; y: number; w: number; h: number };

/* Toggle lens: on mobile its two edges follow the pager on leading
   (fast-out) / trailing (lagging) curves, stretching the capsule mid-move
   and contracting it as the page lands; desktop keeps spring + pop.
   Mirrors core Shelf.tsx ShelfSeg — keep the two in sync. */
function Seg({ tab, onChange, controlRef }: {
  tab: Tab;
  onChange: (tab: Tab) => void;
  controlRef?: RefObject<SegControl | null>;
}) {
  const segRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLSpanElement>(null);
  const inkRef = useRef<HTMLSpanElement>(null);
  const inkRafRef = useRef(0);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const framesRef = useRef<[LensFrame, LensFrame] | null>(null);
  const interactiveRef = useRef(false);
  const progressRef = useRef(0);
  const prevTabRef = useRef<Tab | null>(null);

  const measureFrames = (): [LensFrame, LensFrame] | null => {
    const seg = segRef.current;
    if (!seg) return null;
    const sr = seg.getBoundingClientRect();
    const frames = btnRefs.current.map((btn) => {
      if (!btn) return null;
      const br = btn.getBoundingClientRect();
      return {
        x: br.left - sr.left - seg.clientLeft,
        y: br.top - sr.top - seg.clientTop,
        w: br.width,
        h: br.height,
      };
    });
    if (!frames[0] || !frames[1]) return null;
    return [frames[0], frames[1]];
  };

  const playPop = () => {
    const pop = popRef.current;
    if (!pop) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    pop.getAnimations().forEach((a) => a.cancel());
    pop.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.07)", offset: 0.38 },
        { transform: "scale(1)", offset: 1 },
      ],
      { duration: 430, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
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

  const applyInteractive = (progress: number) => {
    const lens = lensRef.current;
    const pop = popRef.current;
    const frames = framesRef.current;
    if (!lens || !frames) return;
    progressRef.current = progress;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const u = reduce ? Math.min(1, Math.max(0, progress)) : progress;
    const c = Math.min(1, Math.max(0, u));
    const f0 = frames[0];
    const f1 = frames[1];
    const l0 = f0.x;
    const r0 = f0.x + f0.w;
    const l1 = f1.x;
    const r1 = f1.x + f1.w;
    let left: number;
    let right: number;
    if (reduce) {
      left = l0 + (l1 - l0) * c;
      right = r0 + (r1 - r0) * c;
    } else {
      const K = 1.65;
      const lead = 1 - Math.pow(1 - c, K);
      const trail = Math.pow(c, K);
      left = l0 + (l1 - l0) * trail;
      right = r0 + (r1 - r0) * lead;
      const over = u > 1 ? u - 1 : u < 0 ? u : 0;
      if (over !== 0) {
        const dir = Math.sign(over);
        const shift = Math.min(2.8, Math.abs(over) * 22) * dir;
        const leadPull = Math.min(1.8, Math.abs(over) * 16) * dir;
        left += shift;
        right += shift;
        if (dir > 0) right += leadPull;
        else left += leadPull;
      }
    }
    const x = left;
    const w = Math.max(1, right - left);
    const y = f0.y + (f1.y - f0.y) * c;
    const h = f0.h + (f1.h - f0.h) * c;
    lens.style.transition = "none";
    lens.style.width = `${w}px`;
    lens.style.height = `${h}px`;
    lens.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (pop) pop.style.transform = "";
    setInkClipFromFrame(x, y, w, h, frames);
  };

  const [api] = useState<SegControl>(() => ({
    beginSwipe: (progress) => {
      const lens = lensRef.current;
      const pop = popRef.current;
      if (!lens) return;
      const frames = measureFrames();
      if (!frames) return;
      framesRef.current = frames;
      interactiveRef.current = true;
      stopInkFollow();
      lens.getAnimations().forEach((a) => a.cancel());
      if (pop) {
        pop.getAnimations().forEach((a) => a.cancel());
        pop.style.transform = "";
      }
      applyInteractive(progress);
    },
    dragTo: (progress) => {
      if (interactiveRef.current) applyInteractive(progress);
    },
    finishSwipe: (target) => {
      interactiveRef.current = false;
      stopInkFollow();
      const lens = lensRef.current;
      const pop = popRef.current;
      const frames = framesRef.current ?? measureFrames();
      if (!lens || !frames) return;
      const idx: 0 | 1 = target === "shelf" ? 0 : 1;
      const f = frames[idx];
      lens.style.transition = "none";
      lens.style.width = `${f.w}px`;
      lens.style.height = `${f.h}px`;
      lens.style.transform = `translate3d(${f.x}px, ${f.y}px, 0)`;
      if (pop) pop.style.transform = "";
      setInkClipFromFrame(f.x, f.y, f.w, f.h, frames);
      void lens.offsetWidth;
      lens.style.transition = "";
    },
    cancelSwipe: () => {
      if (!interactiveRef.current) return false;
      interactiveRef.current = false;
      stopInkFollow();
      const lens = lensRef.current;
      const pop = popRef.current;
      if (lens) {
        lens.style.transition = "";
        void lens.offsetWidth;
      }
      if (pop) pop.style.transform = "";
      syncInkToLens();
      return true;
    },
  }));

  useEffect(() => {
    if (!controlRef) return;
    controlRef.current = api;
    return () => {
      if (controlRef.current === api) controlRef.current = null;
    };
  }, [controlRef, api]);

  useLayoutEffect(() => {
    const changed = prevTabRef.current !== null && prevTabRef.current !== tab;
    if (interactiveRef.current) {
      applyInteractive(progressRef.current);
    } else {
      placeLens(changed);
      if (changed) playPop();
    }
    prevTabRef.current = tab;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  useEffect(() => {
    const update = () => {
      if (interactiveRef.current) {
        framesRef.current = measureFrames();
        applyInteractive(progressRef.current);
      } else {
        placeLens(false);
      }
    };
    window.addEventListener("resize", update);
    if (document.fonts?.ready) document.fonts.ready.then(update).catch(() => {});
    return () => {
      window.removeEventListener("resize", update);
      if (inkRafRef.current) cancelAnimationFrame(inkRafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="shx-seg shx-glass" role="tablist" aria-label="My Shelf or Bookstore" ref={segRef}>
      <span className="shx-seg-lens" aria-hidden="true" ref={lensRef}>
        <span className="shx-seg-lens-inner" ref={popRef} />
      </span>
      <span className="shx-seg-ink" aria-hidden="true" ref={inkRef}>
        {TABS.map((t) => (
          <span key={t.id} className="shx-seg-ink-btn">{t.label}</span>
        ))}
      </span>
      {TABS.map((t, i) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={tab === t.id}
          className={`shx-seg-btn${tab === t.id ? " on" : ""}`}
          ref={(el) => { btnRefs.current[i] = el; }}
          onClick={() => onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function ShelfView({ onOpen }: { onOpen: (c: Collection) => void }) {
  return (
    <div className="shx-view" role="tabpanel" aria-label="My Shelf">
      <section className="shx-hero shx-glass" aria-label="Your shelf">
        <div className="shx-fan" aria-hidden="true">
          <div className="shx-fan-card shx-fan-a"><img src={coverGhosts} alt="" draggable={false} /></div>
          <div className="shx-fan-card shx-fan-b"><img src={coverFog} alt="" draggable={false} /></div>
          <div className="shx-fan-card shx-fan-c"><img src={coverBoats} alt="" draggable={false} /></div>
          <div className="shx-fan-card shx-fan-d"><img src={coverWhale} alt="" draggable={false} /></div>
        </div>
      </section>

      <div className="shx-cols">
        {COLLECTIONS.map((c) => (
          <button
            key={c.id}
            type="button"
            className="shx-col"
            onClick={() => onOpen(c)}
            aria-label={`${c.title} — ${c.meta}`}
          >
            <span className="shx-col-art" aria-hidden="true">
              <span className="shx-col-amb"><img src={c.covers[1]} alt="" draggable={false} /></span>
              <span className="shx-col-glass" />
              <span className="shx-col-stack">
                <img className="l" src={c.covers[0]} alt="" draggable={false} />
                <img className="m" src={c.covers[1]} alt="" draggable={false} />
                <img className="r" src={c.covers[2]} alt="" draggable={false} />
              </span>
            </span>
            <span className="shx-col-title">{c.title}</span>
            <span className="shx-col-meta">{c.meta}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function StoreView({ onToast }: { onToast: (msg: string) => void }) {
  const [added, setAdded] = useState(false);
  const toggleAdded = () => {
    const next = !added;
    setAdded(next);
    onToast(next ? "Paper Boats added to My Shelf" : "Paper Boats removed from My Shelf");
  };
  return (
    <div className="shx-view shx-view-store" role="tabpanel" aria-label="Bookstore">
      <article className="shx-feature">
        <img
          className="shx-feature-img"
          src={coverBoats}
          alt="Paper Boats cover: a boy sitting among glowing paper boats on dark water"
          draggable={false}
        />
        <span className="shx-feature-shade" aria-hidden="true" />
        <button
          type="button"
          className={`shx-add${added ? " on" : ""}`}
          aria-pressed={added}
          aria-label={added ? "Remove Paper Boats from My Shelf" : "Add Paper Boats to My Shelf"}
          onClick={toggleAdded}
        >
          {added ? IconCheck : IconPlus}
        </button>
        <div className="shx-feature-copy">
          <h2 className="shx-feature-title">Paper Boats</h2>
          <p className="shx-feature-sub">Lantern stories carried across dark water.</p>
        </div>
      </article>

      <div className="shx-genres">
        {GENRES.map((g) => (
          <button
            key={g.id}
            type="button"
            className="shx-genre shx-glass"
            onClick={() => onToast(`${g.title} — ${g.sub}`)}
            aria-label={`${g.title}: ${g.sub}`}
          >
            <span className="shx-genre-top">
              <span className="shx-emoji" aria-hidden="true">{g.emoji}</span>
              <span className="shx-go" aria-hidden="true">{IconChevron}</span>
            </span>
            <span className="shx-genre-copy">
              <span className="shx-genre-title">{g.title}</span>
              <span className="shx-genre-sub">{g.sub}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

interface LabProps {
  theme: Theme;
  toggleTheme: () => void;
  tab: Tab;
  onTab: (tab: Tab) => void;
  variant: Variant;
  toast: string;
  onToast: (msg: string) => void;
}

function MobileLab({ theme, toggleTheme, tab, onTab, variant, toast, onToast }: LabProps) {
  const mainRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const segControlRef = useRef<SegControl | null>(null);
  const settleCleanupRef = useRef<(() => void) | null>(null);
  const tabRef = useRef(tab);
  const setTabRef = useRef(onTab);
  useEffect(() => {
    tabRef.current = tab;
    setTabRef.current = onTab;
  }, [tab, onTab]);

  const readTrackX = () => {
    const el = trackRef.current;
    if (!el) return 0;
    const tr = getComputedStyle(el).transform;
    if (!tr || tr === "none") return 0;
    const m = tr.match(/matrix(?:3d)?\((.+)\)/);
    if (!m) return 0;
    const p = m[1].split(",").map(Number);
    return tr.startsWith("matrix3d") ? p[12] : p[4];
  };

  const snapTo = (target: Tab, animate = true) => {
    const w = mainRef.current?.clientWidth ?? 0;
    const x = target === "shelf" ? 0 : -w;
    const el = trackRef.current;
    if (el) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.style.transition = animate && !reduce ? "transform .46s cubic-bezier(.22, 1, .36, 1)" : "none";
      el.style.transform = `translate3d(${x}px, 0, 0)`;
    }
    if (target !== tabRef.current) {
      tabRef.current = target;
      setTabRef.current(target);
    }
  };

  const stopSettleWatch = () => {
    settleCleanupRef.current?.();
    settleCleanupRef.current = null;
  };

  const watchSettle = (target: Tab, fromX: number) => {
    stopSettleWatch();
    const track = trackRef.current;
    const main = mainRef.current;
    if (!track || !main) {
      segControlRef.current?.finishSwipe(target);
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const width = main.clientWidth || 1;
    const targetX = target === "shelf" ? 0 : -width;
    const willAnimate = !reduce && Math.abs(fromX - targetX) > 0.5;
    let raf = 0;
    let timer = 0;
    let settled = false;
    const readProgress = () => {
      const w = mainRef.current?.clientWidth || width;
      return -readTrackX() / w;
    };
    const cleanup = () => {
      if (raf) cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      track.removeEventListener("transitionend", onEnd);
      if (settleCleanupRef.current === cleanup) settleCleanupRef.current = null;
    };
    const finish = () => {
      if (settled) return;
      settled = true;
      segControlRef.current?.dragTo(readProgress());
      cleanup();
      segControlRef.current?.finishSwipe(target);
    };
    const onEnd = (e: TransitionEvent) => {
      if (e.target === track && e.propertyName === "transform") finish();
    };
    const tick = () => {
      if (settled) return;
      segControlRef.current?.dragTo(readProgress());
      if (willAnimate) raf = requestAnimationFrame(tick);
    };
    track.addEventListener("transitionend", onEnd);
    settleCleanupRef.current = cleanup;
    if (willAnimate) {
      timer = window.setTimeout(finish, 700);
      raf = requestAnimationFrame(tick);
    } else {
      raf = requestAnimationFrame(finish);
    }
  };

  const switchTab = (next: Tab) => {
    if (next === tabRef.current) return;
    stopSettleWatch();
    segControlRef.current?.cancelSwipe();
    const fromX = readTrackX();
    const w = mainRef.current?.clientWidth || 1;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) segControlRef.current?.beginSwipe(-fromX / w);
    snapTo(next, true);
    if (!reduce) watchSettle(next, fromX);
  };

  useEffect(() => {
    snapTo(tabRef.current, false);
    const onResize = () => {
      stopSettleWatch();
      const wasSwipe = segControlRef.current?.cancelSwipe();
      snapTo(tabRef.current, false);
      if (wasSwipe) segControlRef.current?.finishSwipe(tabRef.current);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      settleCleanupRef.current?.();
      settleCleanupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    let g: {
      startX: number; startY: number; lastX: number; lastT: number;
      startPx: number; rawPx: number; vx: number; locked: "x" | "y" | null;
    } | null = null;

    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) { g = null; return; }
      const t = e.touches[0];
      const px = readTrackX();
      g = { startX: t.clientX, startY: t.clientY, lastX: t.clientX, lastT: performance.now(), startPx: px, rawPx: px, vx: 0, locked: null };
    };
    const onMove = (e: TouchEvent) => {
      const cur = g;
      if (!cur || e.touches.length !== 1) return;
      const t = e.touches[0];
      const dx = t.clientX - cur.startX;
      const dy = t.clientY - cur.startY;
      if (!cur.locked) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.15) {
          cur.locked = "x";
          stopSettleWatch();
          const w = el.clientWidth || 1;
          const xNow = readTrackX();
          cur.startX = t.clientX;
          cur.startY = t.clientY;
          cur.lastX = t.clientX;
          cur.lastT = performance.now();
          cur.startPx = xNow;
          cur.rawPx = xNow;
          cur.vx = 0;
          if (trackRef.current) {
            trackRef.current.style.transition = "none";
            trackRef.current.style.transform = `translate3d(${xNow}px, 0, 0)`;
          }
          segControlRef.current?.beginSwipe(-xNow / w);
          return;
        } else {
          cur.locked = "y";
          return;
        }
      }
      if (cur.locked !== "x") return;
      if (e.cancelable) e.preventDefault();
      const w = el.clientWidth || 1;
      let px = cur.startPx + dx;
      if (px > 0) px *= 0.28;
      else if (px < -w) px = -w + (px + w) * 0.28;
      cur.rawPx = px;
      const now = performance.now();
      const dt = now - cur.lastT;
      if (dt > 0) cur.vx = (t.clientX - cur.lastX) / dt;
      cur.lastX = t.clientX;
      cur.lastT = now;
      if (trackRef.current) trackRef.current.style.transform = `translate3d(${px}px, 0, 0)`;
      segControlRef.current?.dragTo(-px / w);
    };
    const finish = (e: TouchEvent, cancelled: boolean) => {
      const cur = g;
      g = null;
      if (!cur || cur.locked !== "x") return;
      const w = el.clientWidth || 1;
      const endTouch = e.changedTouches[0];
      let vx = cur.vx;
      if (endTouch) {
        const dt = performance.now() - cur.lastT;
        const dxEnd = endTouch.clientX - cur.lastX;
        if (Math.abs(dxEnd) > 1 && dt > 0) vx = dxEnd / dt;
        else if (dt > 80) vx = 0;
      }
      const FLICK = 0.38;
      let target: Tab = tabRef.current;
      if (!cancelled) {
        if (vx <= -FLICK) target = "bookstore";
        else if (vx >= FLICK) target = "shelf";
        else target = (-cur.rawPx / w) > 0.5 ? "bookstore" : "shelf";
      }
      snapTo(target, true);
      watchSettle(target, cur.rawPx);
    };
    const onEnd = (e: TouchEvent) => finish(e, false);
    const onCancel = (e: TouchEvent) => finish(e, true);
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd, { passive: true });
    el.addEventListener("touchcancel", onCancel, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onCancel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="shm-root">
      <div
        className="shm-phone"
        data-theme={theme}
        data-tab={tab}
        data-variant={variant}
        data-hero={variant === 1 ? "frame" : "bare"}
        data-tiles={variant === 3 ? "bare" : "frame"}
      >
        <Ambient />
        <header className="shm-head">
          <Seg tab={tab} onChange={switchTab} controlRef={segControlRef} />
          <button
            type="button"
            className="shm-theme shx-glass"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            onClick={toggleTheme}
          >
            {theme === "dark" ? IconSun : IconMoon}
          </button>
        </header>

        <main className="shm-main" ref={mainRef}>
          <div className="shm-pager" ref={trackRef}>
            <section className="shm-pane shm-pane-shelf" inert={tab !== "shelf"} aria-hidden={tab !== "shelf" ? true : undefined}>
              <ShelfView onOpen={(c) => onToast(`${c.title} — ${c.meta}`)} />
            </section>
            <section className="shm-pane" inert={tab !== "bookstore"} aria-hidden={tab !== "bookstore" ? true : undefined}>
              <StoreView onToast={onToast} />
            </section>
          </div>
        </main>

        <nav className="shm-dock" aria-label="Primary">
          <div className="dock-d">
            <button type="button" className="dock-item-d circle-item" aria-label="Home" onClick={() => onToast("Home — separate screen")}>
              {IconHome}
            </button>
            <div className="dock-group shx-glass">
              <button type="button" className="dock-item-d dock-active" aria-current="page" aria-label="Shelf">
                {IconLibrary}Shelf
              </button>
              <button type="button" className="dock-item-d" aria-label="Ritual" onClick={() => onToast("Ritual — separate screen")}>
                {IconLeaf}Ritual
              </button>
              <button type="button" className="dock-item-d dock-avatar" aria-label="Profile" onClick={() => onToast("Profile — separate screen")}>
                <img src={avatarImg} alt="" draggable={false} />
              </button>
            </div>
          </div>
        </nav>

        <div className={`shx-toast shx-glass${toast ? " show" : ""}`} role="status" aria-live="polite">{toast}</div>
      </div>
    </div>
  );
}

function DesktopLab({ theme, toggleTheme, tab, onTab, variant, toast, onToast }: LabProps) {
  return (
    <div
      className="shd-root"
      data-theme={theme}
      data-tab={tab}
      data-variant={variant}
      data-hero={variant === 1 ? "frame" : "bare"}
      data-tiles={variant === 3 ? "bare" : "frame"}
    >
      <Ambient desktop />

      <aside className="shd-side">
        <div className="shd-logo-block">
          <img className="shd-logo-img" src={theme === "light" ? moraLogoDark : moraLogo} alt="Mora" />
        </div>
        <nav className="shd-nav" aria-label="Primary">
          <button type="button" className="shd-nav-btn" aria-label="Home" onClick={() => onToast("Home — separate screen")}>{IconHome}</button>
          <button type="button" className="shd-nav-btn on" aria-label="Shelf" aria-current="page">{IconLibrary}</button>
          <button type="button" className="shd-nav-btn" aria-label="Ritual" onClick={() => onToast("Ritual — separate screen")}>{IconLeaf}</button>
        </nav>
        <button type="button" className="shd-profile-btn" aria-label="Profile" onClick={() => onToast("Profile — separate screen")}>
          <img src={avatarImg} alt="" draggable={false} />
        </button>
      </aside>

      <main className="shd-main">
        <button
          type="button"
          className="shd-theme-btn shx-glass"
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          onClick={toggleTheme}
        >
          {theme === "dark" ? IconSun : IconMoon}
        </button>

        <div className="shd-content">
          <div className="shd-top">
            <Seg tab={tab} onChange={onTab} />
          </div>
          {tab === "shelf" ? (
            <ShelfView onOpen={(c) => onToast(`${c.title} — ${c.meta}`)} />
          ) : (
            <StoreView onToast={onToast} />
          )}
        </div>
      </main>

      <div className={`shx-toast shd-toast shx-glass${toast ? " show" : ""}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}

function App() {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const clean = params.get("clean") === "1";

  const [view, setView] = useState<LabView>(() => {
    const v = params.get("view");
    return v === "mobile" || v === "desktop" ? v : "auto";
  });
  const [theme, setThemeState] = useState<Theme>(() => {
    const t = params.get("theme");
    if (t === "light" || t === "dark") return t;
    try { return localStorage.getItem("dash-theme") === "dark" ? "dark" : "light"; } catch { return "light"; }
  });
  const [tab, setTab] = useState<Tab>(() => (params.get("tab") === "bookstore" ? "bookstore" : "shelf"));
  const [variant, setVariant] = useState<Variant>(() => {
    const v = params.get("variant");
    return v === "2" ? 2 : v === "3" ? 3 : v === "4" ? 4 : 1;
  });
  const [narrow, setNarrow] = useState<boolean>(() => window.matchMedia("(max-width: 900px)").matches);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px)");
    const onChange = () => setNarrow(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const pickTheme = (t: Theme) => {
    setThemeState(t);
    try { localStorage.setItem("dash-theme", t); } catch { /* private mode */ }
  };
  const toggleTheme = () => pickTheme(theme === "light" ? "dark" : "light");

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0a0a0c" : "#f2f2f7");
  }, [theme]);

  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | undefined>(undefined);
  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 1900);
  };
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const pickVariant = (v: Variant) => {
    setVariant(v);
    showToast(
      v === 4
        ? "Variant 4 — frameless fan + richer tiles"
        : v === 3
          ? "Variant 3 — frameless hero + tiles"
          : v === 2
            ? "Variant 2 — frameless fan hero"
            : "Variant 1 — framed hero + tiles",
    );
  };

  /* Measure the lab bar (wraps on very narrow phones) so the mobile shell
     offset in --shlab-bar always clears it. Desktop shell ignores it. */
  const shellRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (clean) return;
    const shell = shellRef.current;
    const bar = shell?.querySelector<HTMLElement>(".shlab-bar");
    if (!shell || !bar) return;
    const sync = () => {
      shell.style.setProperty("--shlab-bar", `${Math.ceil(bar.getBoundingClientRect().bottom + 9)}px`);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(bar);
    window.addEventListener("resize", sync);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", sync);
      shell.style.removeProperty("--shlab-bar");
    };
  }, [clean]);

  const isDesktop = view === "desktop" || (view === "auto" && !narrow);

  return (
    <div
      ref={shellRef}
      className={`shlab${clean ? " shlab-clean" : ""}${isDesktop ? " shlab-desktop" : ""}`}
      data-theme={theme}
    >
      {!clean && (
        <div className="shlab-bar" role="group" aria-label="Shelf final test controls">
          <div className="shlab-pill" role="group" aria-label="View">
            {(["auto", "mobile", "desktop"] as LabView[]).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
                {v[0].toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>
          <div className="shlab-pill" role="group" aria-label="Theme">
            {(["light", "dark"] as Theme[]).map((t) => (
              <button key={t} type="button" aria-pressed={theme === t} onClick={() => pickTheme(t)}>
                {t[0].toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          <div className="shlab-pill" role="group" aria-label="Layout variant">
            {([1, 2, 3, 4] as Variant[]).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={variant === v}
                title={
                  v === 4
                    ? "Variant 4 — frameless fan hero + richer tiles (light + dark)"
                    : v === 3
                      ? "Variant 3 — frameless hero + frameless collection tiles"
                      : v === 2
                        ? "Variant 2 — frameless fan hero, framed collection tiles"
                        : "Variant 1 — framed fan hero + framed collection tiles"
                }
                onClick={() => pickVariant(v)}
              >
                {`V${v}`}
              </button>
            ))}
          </div>
        </div>
      )}

      {isDesktop ? (
        <DesktopLab theme={theme} toggleTheme={toggleTheme} tab={tab} onTab={setTab} variant={variant} toast={toast} onToast={showToast} />
      ) : (
        <MobileLab theme={theme} toggleTheme={toggleTheme} tab={tab} onTab={setTab} variant={variant} toast={toast} onToast={showToast} />
      )}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode><App /></StrictMode>,
);
