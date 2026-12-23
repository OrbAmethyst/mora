import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import {
  SHELF_AMBIENT,
  SHELF_COLLECTIONS,
  SHELF_FEATURE,
  SHELF_GENRES,
  SHELF_HERO_COVERS,
  type ShelfCollection,
} from "../data/shelf";
import type { ShelfMode } from "../lib/stamina";
import { DockNav, type DockView } from "./Dock";
import { IconCheck, IconMoon, IconSun } from "./icons";
import "../styles/shelf.css";

/* Shelf screen — promoted from TEST/shelf-final (21 Dec 2026).
   Two in-shelf sections toggled by the glass segmented pill:
     · My Shelf  — frameless fan hero + 2×2 collections grid
     · Bookstore — Paper Boats feature card + 2×3 genre grid

   Active look = V4: frameless fan hero, rich tinted glass collection tiles
   (enhanced in both light and dark).
   Reserved inactive look = V3 (state.shelfMode === "v3" → data-shelf-mode
   "v3"): same frameless hero, collection tiles lose their glass frames so
   the cover stacks float on the ambient. No toggle yet — wired so the
   upcoming Profile → Settings appearance option can switch it on.

   Shells stay canonical: mobile renders inside the Mobile D .phone frame
   with the shared DockNav (Shelf selected); desktop renders inside the
   dashboard shell (DashboardHome owns the 96px rail + theme toggle) with
   its own Shelf ambient. Styles: styles/shelf.css (all .shx-* scoped).
   Mobile also switches My Shelf ⇄ Bookstore with a horizontal swipe on
   the content (left = Bookstore, right = My Shelf). */

type ShelfTab = "shelf" | "bookstore";

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
const IconPlus = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke} strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
);
const IconChevron = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke} strokeWidth="2.2"><path d="M9 5l7 7-7 7" /></svg>
);

const TABS: { id: ShelfTab; label: string }[] = [
  { id: "shelf", label: "My Shelf" },
  { id: "bookstore", label: "Bookstore" },
];

/* Local UI state: active section, Bookstore feature "added" toggle and the
   transient glass toast. Mirrors the approved TEST behaviour. */
function useShelfController() {
  const [tab, setTab] = useState<ShelfTab>("shelf");
  const [added, setAdded] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | undefined>(undefined);

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 1900);
  };
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const toggleAdded = () => {
    const next = !added;
    setAdded(next);
    showToast(next ? `${SHELF_FEATURE.title} added to My Shelf` : `${SHELF_FEATURE.title} removed from My Shelf`);
  };

  return { tab, setTab, added, toggleAdded, toast, showToast };
}

function ShelfAmbient({ tab, desktop = false }: { tab: ShelfTab; desktop?: boolean }) {
  return (
    <div className={`shx-amb${desktop ? " shx-amb-desktop ambient-stack" : ""}`} data-tab={tab} aria-hidden="true">
      <img className="shx-amb-img" src={SHELF_AMBIENT} alt="" draggable={false} />
      <span className="shx-amb-veil" />
    </div>
  );
}

type ShelfSegControl = {
  beginSwipe: (progress: number) => void;
  dragTo: (progress: number) => void;
  finishSwipe: (target: ShelfTab) => void;
  cancelSwipe: () => boolean;
};

type LensFrame = { x: number; y: number; w: number; h: number };

/* Segmented toggle with a single glass lens. At rest it sits on the active
   label. While the pager moves (swipe, snapback or tap) the lens is
   tethered to it with a two-edge rubber-band motion: the leading edge
   eases ahead while the trailing edge lags, so the capsule stretches in
   the travel direction mid-move and then contracts into the target as the
   page lands — the reference "stretches as it moves" look. Past the
   first/last page both edges pull with a damped shift and the leading edge
   extends slightly, kept inside the outer pill. Lens edges are pure
   functions of pager travel, so slow drags stretch slowly, stopping holds
   the deformation, reversing unwinds it, and the settle stays in lockstep
   with the page (no separate pop on mobile). Desktop (no pager) keeps the
   --spring slide + small scale pop on tap. A duplicate label row in
   --lens-ink is clipped to the lens rect so text inverts exactly where the
   glass passes under it. Lens geometry is measured from the buttons so
   themes, sizes and font swaps stay exact. Reduced motion: no stretch or
   pop — instant lens + colour change. */
function ShelfSeg({ tab, onChange, controlRef }: {
  tab: ShelfTab;
  onChange: (tab: ShelfTab) => void;
  controlRef?: RefObject<ShelfSegControl | null>;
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
  const prevTabRef = useRef<ShelfTab | null>(null);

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

  /* Ink-layer coordinates: the overlay is inset by the seg's 4px padding
     and the two buttons sit side by side with no gap, so its width is the
     sum of the cached button widths and its origin is frame[0]. */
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

  /* On tap the lens glides through a CSS transition, so follow its real
     rect each frame until the spring settles; the text inversion stays
     pinned to the moving lens. */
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

  const placeLens = (animate: boolean, idxOverride?: 0 | 1) => {
    const lens = lensRef.current;
    const pop = popRef.current;
    if (!lens) return;
    const frames = measureFrames();
    if (!frames) return;
    const idx = idxOverride ?? (tab === "shelf" ? 0 : 1);
    const f = frames[idx];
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
      void lens.offsetWidth; /* flush before restoring the stylesheet transition */
      lens.style.transition = "";
    } else {
      syncInkToLens();
      followInk();
    }
  };

  /* Drive the lens from the pager travel (0 = My Shelf, 1 = Bookstore,
     outside [0,1] = pager rubber-banding past an edge). Each edge follows
     the pager on its own curve: the leading edge eases ahead (fast-out)
     while the trailing edge lags behind (slow-in), so the capsule visibly
     stretches in the travel direction mid-swipe and then contracts into
     the target — the "stretches as it moves" motion. Both edges are pure
     functions of pager progress, so slow drags stretch slowly, stopping
     holds the stretch, reversing unwinds it, and the lens stays tethered
     through the settle. Past the first/last page both edges pull with a
     damped shift (kept inside the outer pill) and the leading edge extends
     slightly more like a stretched band. */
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

  const [api] = useState<ShelfSegControl>(() => ({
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
      {/* Same labels in --lens-ink, clipped to the lens rect: text inverts
          exactly where the glass passes under it (and stays readable at any
          mid-swipe position instead of cross-fading). */}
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

function ShelfMyShelf({ onOpen, onOpenInProgress }: { onOpen: (c: ShelfCollection) => void; onOpenInProgress: () => void }) {
  return (
    <div className="shx-view" role="tabpanel" aria-label="My Shelf">
      {/* In Progress frame: the fan hero is the entry to the In Progress
          canvas (/in-progress). Visuals/geometry unchanged from V4. */}
      <button type="button" className="shx-hero" aria-label="In Progress — resume where you left off" onClick={onOpenInProgress}>
        <span className="shx-fan" aria-hidden="true">
          <span className="shx-fan-card shx-fan-a"><img src={SHELF_HERO_COVERS.ghosts} alt="" draggable={false} /></span>
          <span className="shx-fan-card shx-fan-b"><img src={SHELF_HERO_COVERS.fog} alt="" draggable={false} /></span>
          <span className="shx-fan-card shx-fan-c"><img src={SHELF_HERO_COVERS.boats} alt="" draggable={false} /></span>
          <span className="shx-fan-card shx-fan-d"><img src={SHELF_HERO_COVERS.whale} alt="" draggable={false} /></span>
        </span>
      </button>

      <div className="shx-cols">
        {SHELF_COLLECTIONS.map((c) => (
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

function ShelfStore({ added, onToggleAdded, onToast }: {
  added: boolean;
  onToggleAdded: () => void;
  onToast: (msg: string) => void;
}) {
  return (
    <div className="shx-view shx-view-store" role="tabpanel" aria-label="Bookstore">
      <article className="shx-feature">
        <img className="shx-feature-img" src={SHELF_FEATURE.cover} alt={SHELF_FEATURE.alt} draggable={false} />
        <span className="shx-feature-shade" aria-hidden="true" />
        <button
          type="button"
          className={`shx-add${added ? " on" : ""}`}
          aria-pressed={added}
          aria-label={added ? `Remove ${SHELF_FEATURE.title} from My Shelf` : `Add ${SHELF_FEATURE.title} to My Shelf`}
          onClick={onToggleAdded}
        >
          {added ? IconCheck : IconPlus}
        </button>
        <div className="shx-feature-copy">
          <h2 className="shx-feature-title">{SHELF_FEATURE.title}</h2>
          <p className="shx-feature-sub">{SHELF_FEATURE.sub}</p>
        </div>
      </article>

      <div className="shx-genres">
        {SHELF_GENRES.map((g) => (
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

/* Mobile — /shelf at ≤900px. Uses the canonical Mobile D .phone frame and
   the shared DockNav (Shelf active). Header: segmented toggle + theme glass
   circle. Fixed to the viewport so only the content column scrolls and the
   dock stays pinned. My Shelf and Bookstore live side by side in a paged
   track: a horizontal drag moves the pages 1:1 with the finger (with edge
   rubber-banding) and the release settles smoothly to the nearest page
   using distance + flick velocity. Each page keeps its own vertical
   scroller; vertical drags never move the pager. */
export function ShelfMobile({ theme, onToggleTheme, onNavigate, onOpenInProgress, shelfMode }: {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onNavigate: (view: DockView) => void;
  onOpenInProgress: () => void;
  shelfMode: ShelfMode;
}) {
  const c = useShelfController();
  const mainRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const segControlRef = useRef<ShelfSegControl | null>(null);
  const settleCleanupRef = useRef<(() => void) | null>(null);
  const tabRef = useRef(c.tab);
  const setTabRef = useRef(c.setTab);
  useEffect(() => {
    tabRef.current = c.tab;
    setTabRef.current = c.setTab;
  }, [c.tab, c.setTab]);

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

  const snapTo = (targetTab: ShelfTab, animate = true) => {
    const w = mainRef.current?.clientWidth ?? 0;
    const x = targetTab === "shelf" ? 0 : -w;
    const el = trackRef.current;
    if (el) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.style.transition = animate && !reduce
        ? "transform .46s cubic-bezier(.22, 1, .36, 1)"
        : "none";
      el.style.transform = `translate3d(${x}px, 0, 0)`;
    }
    if (targetTab !== tabRef.current) {
      tabRef.current = targetTab;
      setTabRef.current(targetTab);
    }
  };

  const stopSettleWatch = () => {
    settleCleanupRef.current?.();
    settleCleanupRef.current = null;
  };

  /* While the pager finishes its release glide (or a rubber-band snapback),
     keep feeding the real pager position to the toggle lens every frame so
     the lens stays tethered until the page has completely arrived. The lens
     is only released (pop) on transitionend / when the page is at rest. */
  const watchSettle = (target: ShelfTab, fromX: number) => {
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
      /* Reduced motion or already at rest: release after React commits the
         new active tab on the next frame. */
      raf = requestAnimationFrame(finish);
    }
  };

  const switchTab = (next: ShelfTab) => {
    if (next === tabRef.current) return;
    stopSettleWatch();
    segControlRef.current?.cancelSwipe();
    const fromX = readTrackX();
    const w = mainRef.current?.clientWidth || 1;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* A tap drives the same pager and the same two-edge lens tether as a
       swipe, so it stretches/contracts in step with the page instead of
       using a separate spring. */
    if (!reduce) segControlRef.current?.beginSwipe(-fromX / w);
    snapTo(next, true);
    if (!reduce) watchSettle(next, fromX);
  };

  /* Re-snap to the active page on mount / width changes. */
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

  /* Native non-passive touch listeners: once a gesture clearly goes
     horizontal we lock the pager and preventDefault so vertical scrolling
     and browser horizontal gestures can't fight the drag. Vertical gestures
     are handed straight to the page's own scroller. */
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    type Drag = {
      startX: number; startY: number; lastX: number; lastT: number;
      startPx: number; rawPx: number; vx: number; locked: "x" | "y" | null;
    };
    let g: Drag | null = null;

    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) { g = null; return; }
      const t = e.touches[0];
      const px = readTrackX();
      g = {
        startX: t.clientX, startY: t.clientY,
        lastX: t.clientX, lastT: performance.now(),
        startPx: px, rawPx: px, vx: 0, locked: null,
      };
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
          /* Freeze the pager wherever it currently is (so a swipe can
             interrupt a running settle) and hand the lens to the drag. */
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
      /* rubber-band past the first/last page */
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
      /* px/ms; a deliberate flick wins, otherwise snap on distance */
      const FLICK = 0.38;
      let target: ShelfTab = tabRef.current;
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
    <div className="mobile-root shx-mobile-shell">
      <div className="mobile-frame">
        <div className="phone-col">
          <div className="phone shx-mobile-phone" data-theme={theme} data-shelf-mode={shelfMode}>
            <ShelfAmbient tab={c.tab} />
            <header className="shx-m-head">
              <div className="shx-m-head-inner">
                <ShelfSeg tab={c.tab} onChange={switchTab} controlRef={segControlRef} />
                <button
                  type="button"
                  className="shx-m-theme shx-glass"
                  aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                  onClick={onToggleTheme}
                >
                  {theme === "dark" ? IconSun : IconMoon}
                </button>
              </div>
            </header>

            <main className="shx-m-main" ref={mainRef}>
              <div className="shx-pager" ref={trackRef}>
                <section
                  className="shx-pane shx-pane-shelf"
                  inert={c.tab !== "shelf"}
                  aria-hidden={c.tab !== "shelf" ? true : undefined}
                >
                  <div className="shx-pane-inner">
                    <ShelfMyShelf onOpen={(col) => c.showToast(`${col.title} — ${col.meta}`)} onOpenInProgress={onOpenInProgress} />
                  </div>
                </section>
                <section
                  className="shx-pane"
                  inert={c.tab !== "bookstore"}
                  aria-hidden={c.tab !== "bookstore" ? true : undefined}
                >
                  <div className="shx-pane-inner">
                    <ShelfStore added={c.added} onToggleAdded={c.toggleAdded} onToast={c.showToast} />
                  </div>
                </section>
              </div>
            </main>

            <DockNav active="shelf" onNavigate={onNavigate} />

            <div className={`shx-toast shx-glass${c.toast ? " show" : ""}`} role="status" aria-live="polite">{c.toast}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Desktop — main column for /shelf inside DashboardHome's .dash-main.
   Returns the Shelf ambient (direct child; reuses .ambient-stack so the
   dashboard's rail-bleed rules apply) + the content shell. The 96px rail
   and top-right theme button stay in DashboardHome. */
export function ShelfDesktop({ shelfMode, onOpenInProgress }: { shelfMode: ShelfMode; onOpenInProgress: () => void }) {
  const c = useShelfController();
  return (
    <>
      <ShelfAmbient tab={c.tab} desktop />
      <div className="shx-d-shell" data-shelf-mode={shelfMode}>
        <div className="shx-d-content">
          <div className="shx-d-top">
            <ShelfSeg tab={c.tab} onChange={c.setTab} />
          </div>
          {c.tab === "shelf" ? (
            <ShelfMyShelf onOpen={(col) => c.showToast(`${col.title} — ${col.meta}`)} onOpenInProgress={onOpenInProgress} />
          ) : (
            <ShelfStore added={c.added} onToggleAdded={c.toggleAdded} onToast={c.showToast} />
          )}
        </div>
        <div className={`shx-toast shx-d-toast shx-glass${c.toast ? " show" : ""}`} role="status" aria-live="polite">{c.toast}</div>
      </div>
    </>
  );
}
