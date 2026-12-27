import { useEffect, useLayoutEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { STORIES } from "../data/stories";
import type { MoraState } from "../lib/stamina";
import { IconBack, IconMoon, IconSun, IconTrash } from "./icons";
import "../styles/in-progress.css";

/* In Progress (/in-progress) — promoted from the TEST V1 design
   (approved 24 Dec 2026): a pannable/zoomable dotted "pool" canvas of
   half-finished books, opened from the My Shelf fan hero
   (ShelfMyShelf .shx-hero in Shelf.tsx, the In Progress frame).
   V1 only — no variant/lab/zoom toggles. Books come from real story
   progress (started reads first, then up-next, then finished); tapping
   a card opens its Detail (Begin/Continue resumes the saved position).
   Header is the shared app-head (Back + theme) — Back returns to /shelf.
   Long-press a book → Add a note / Add an emoji annotation, persisted
   per slug in localStorage; emojis sit in corner discs, notes peek from
   the card's side. The same menu's red "Stop reading" removes that
   book from the canvas (progress cleared + stopped flag) until it is
   begun again.
   Motion on mobile: 1:1 pan with rubber-band edges,
   flick inertia, pinch/double-tap zoom; the canvas always covers the
   viewport (dynamic min zoom + hard rest clamp) so dots stay seamless.
   Desktop (>900px) is a fixed, bounded composition instead: no pan/
   zoom/Recenter — cards sit around the centred heading inside the
   frame (top/bottom clamped to the viewport), and the screen never
   scrolls. */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
const IconRecenter = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><circle cx="12" cy="12" r="6.5" /><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4" /></svg>
);
const IconNoteEdit = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z" /></svg>
);
const IconEmojiFace = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><circle cx="12" cy="12" r="9" /><path d="M9 9.5h.01M15 9.5h.01" strokeWidth="2.6" /><path d="M8.3 14.2c1 1.3 2.2 2 3.7 2s2.7-.7 3.7-2" /></svg>
);
const IconStop = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><circle cx="12" cy="12" r="8.5" /><path d="M6.2 6.2l11.6 11.6" /></svg>
);

const CANVAS_W = 1080;
const CANVAS_H = 1200;
const CENTER = { x: 540, y: 600 };
const MAX_SCALE = 2.4;
const LONG_PRESS_MS = 600;

/* V1 canvas slots (positions/tilts from the approved TEST V1). */
interface Slot { left: number; top: number; width: number; rot: number; imgHeight: number; pillSide: "left" | "right" }
const SLOTS: Slot[] = [
  { left: 256, top: 268, width: 196, rot: -8, imgHeight: 220, pillSide: "right" },
  { left: 624, top: 256, width: 192, rot: 8, imgHeight: 216, pillSide: "left" },
  { left: 264, top: 724, width: 196, rot: 6, imgHeight: 220, pillSide: "left" },
  { left: 616, top: 732, width: 188, rot: -6, imgHeight: 212, pillSide: "left" },
];

interface BookMeta {
  id: string;
  title: string;
  genre: string;
  pill: string;
  img: string;
  amb: string;
  aria: string;
  slot: Slot;
}

function useBooks(state: MoraState): BookMeta[] {
  return useMemo(() => {
    /* "Stop reading" removes a book from the canvas while its progress
       stays 0; beginning it again (progress > 0) brings it back. */
    const visible = STORIES.filter((story) => {
      const p = Math.max(state.progressById[story.slug] ?? 0, state.progressFullById[story.slug] ?? 0);
      return !(state.readingStopped[story.slug] && p === 0 && !state.finishes[story.slug]);
    });
    const ranked = visible.map((story) => {
      const mini = state.progressById[story.slug] ?? 0;
      const full = state.progressFullById[story.slug] ?? 0;
      const p = Math.max(mini, full);
      const finished = Boolean(state.finishes[story.slug]) || p >= 0.99;
      const started = p > 0.01 && !finished;
      const minsLeft = Math.max(1, Math.ceil(story.minutes * (1 - p)));
      const rank = started ? 0 : finished ? 2 : 1;
      return {
        rank,
        p,
        book: {
          id: story.slug,
          title: story.title,
          genre: `${story.genre} · ${story.minutes} min`,
          pill: finished ? "Finished" : started ? `${Math.round(p * 100)}% · ${minsLeft}m` : "Up Next",
          img: story.thumbImg,
          amb: story.ambImg,
          aria: `${story.title} — ${story.genre}, ${story.minutes} minutes${finished ? ", finished" : started ? `, ${Math.round(p * 100)} percent read` : ", up next"}`,
        } as BookMeta,
      };
    }).sort((a, b) => a.rank - b.rank || b.p - a.p);
    return ranked.map((r, i) => ({ ...r.book, slot: SLOTS[i % SLOTS.length] }));
  }, [state]);
}

const EMOJI_CHOICES: { glyph: string; color?: string }[] = [
  { glyph: "♥", color: "#ff4d6d" },
  { glyph: "✦", color: "#f2b138" },
  { glyph: "☀", color: "#ff9f1c" },
  { glyph: "☾", color: "#7aa2ff" },
  { glyph: "❀", color: "#ff8fab" },
  { glyph: "🐚" },
  { glyph: "★", color: "#ffd23f" },
  { glyph: "✈", color: "#4cc9f0" },
];
const emojiColor = (glyph: string) => EMOJI_CHOICES.find((e) => e.glyph === glyph)?.color;

interface Annotation { emojis: string[]; note: string | null }
type Annotations = Record<string, Annotation>;
const EMPTY_ANN: Annotation = { emojis: [], note: null };
const ANN_KEY = "mora-in-progress-annotations-v1";

function loadAnnotations(): Annotations {
  try {
    const raw = localStorage.getItem(ANN_KEY);
    if (raw) return JSON.parse(raw) as Annotations;
  } catch { /* private mode */ }
  return {};
}

interface MenuState { bookId: string; left: number; top: number; below: boolean; mode: "main" | "emoji" | "note" }

/* Desktop fixed layout: cards around the centred heading, clamped
   inside the viewport frame (below the floating header, above a 24px
   bottom margin). */
function desktopSlots(w: number, h: number): Slot[] {
  const cx = w / 2;
  const cy = h / 2;
  const raw: Slot[] = [
    { left: cx - 470, top: cy - 300, width: 196, rot: -8, imgHeight: 220, pillSide: "right" },
    { left: cx + 250, top: cy - 310, width: 192, rot: 8, imgHeight: 216, pillSide: "left" },
    { left: cx - 480, top: cy + 120, width: 196, rot: 6, imgHeight: 220, pillSide: "left" },
    { left: cx + 240, top: cy + 110, width: 188, rot: -6, imgHeight: 212, pillSide: "left" },
  ];
  return raw.map((s) => ({
    ...s,
    left: Math.min(Math.max(16, s.left), Math.max(16, w - s.width - 16)),
    top: Math.min(Math.max(84, s.top), Math.max(84, h - s.imgHeight - 36)),
  }));
}

interface Props {
  state: MoraState;
  setState: Dispatch<SetStateAction<MoraState>>;
  onBack: () => void;
  onToggleTheme: () => void;
  onOpenStory: (slug: string) => void;
}

export function InProgress({ state, setState, onBack, onToggleTheme, onOpenStory }: Props) {
  const theme = state.theme;
  const books = useBooks(state);
  const [annotations, setAnnotations] = useState<Annotations>(loadAnnotations);
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [atCenter, setAtCenter] = useState(true);
  const atCenterRef = useRef(true);
  const [noteDraft, setNoteDraft] = useState("");
  /* Desktop (>900px): fixed composition, no canvas motion (see header). */
  const [desktop, setDesktop] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(min-width: 901px)").matches,
  );
  const desktopRef = useRef(desktop);
  const [viewSize, setViewSize] = useState({ w: 393, h: 852 });

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 901px)");
    const fn = (e: MediaQueryListEvent) => {
      desktopRef.current = e.matches;
      setDesktop(e.matches);
    };
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);

  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const transformRef = useRef({ x: -344, y: -190, s: 1 });
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const dragRef = useRef<{
    id: number; startX: number; startY: number; startPanX: number; startPanY: number;
    moved: boolean; lastX: number; lastY: number; lastT: number; vx: number; vy: number;
    bookId: string | null;
  } | null>(null);
  const momentumRef = useRef<number | null>(null);
  const pinchRef = useRef<{ dist: number; centerCanvasX: number; centerCanvasY: number; scale: number } | null>(null);
  const longPressRef = useRef<{ timer: number; bookId: string | null; startX: number; startY: number } | null>(null);
  const suppressClickRef = useRef(false);
  /* Cached viewport geometry: pointermove must not read layout on every
     event — that can force style/layout work mid-gesture (jank). */
  const sizeRef = useRef({ w: 393, h: 852 });
  const rectRef = useRef<DOMRect | null>(null);
  const measureViewport = () => {
    const vp = viewportRef.current;
    if (!vp) return;
    const w = vp.clientWidth;
    const h = vp.clientHeight;
    sizeRef.current = { w, h };
    rectRef.current = vp.getBoundingClientRect();
    setViewSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
  };

  useEffect(() => {
    try { localStorage.setItem(ANN_KEY, JSON.stringify(annotations)); } catch { /* private mode */ }
  }, [annotations]);

  /* Dynamic minimum zoom: the scaled canvas must always cover the whole
     viewport, so the dotted page reaches every edge at any zoom/pan. */
  const minScale = () =>
    Math.max(sizeRef.current.w / CANVAS_W, sizeRef.current.h / CANVAS_H, 0.4);
  const clampScale = (s: number) => Math.min(MAX_SCALE, Math.max(minScale(), s));
  const clampPan = (x: number, y: number, s: number, rubber = false) => {
    const vw = sizeRef.current.w;
    const vh = sizeRef.current.h;
    const W = CANVAS_W * s;
    const H = CANVAS_H * s;
    const soft = (v: number, min: number, max: number) =>
      v > max ? Math.min(max + 70, max + (v - max) * 0.35)
      : v < min ? Math.max(min - 70, min + (v - min) * 0.35)
      : v;
    return {
      x: W <= vw ? (vw - W) / 2 : rubber ? soft(x, vw - W, 0) : Math.min(0, Math.max(vw - W, x)),
      y: H <= vh ? (vh - H) / 2 : rubber ? soft(y, vh - H, 0) : Math.min(0, Math.max(vh - H, y)),
    };
  };
  const applyTransform = (x: number, y: number, s: number, rubber = false) => {
    if (desktopRef.current) return;
    const sc = clampScale(s);
    const c = clampPan(x, y, sc, rubber);
    transformRef.current = { x: c.x, y: c.y, s: sc };
    if (stageRef.current) {
      stageRef.current.style.transform = `translate3d(${c.x}px, ${c.y}px, 0) scale(${sc})`;
    }
    const { w: vw, h: vh } = sizeRef.current;
    const centered =
      Math.abs(sc - 1) < 0.02 &&
      Math.hypot(c.x - (vw / 2 - CENTER.x), c.y - (vh / 2 - CENTER.y)) < 10;
    if (centered !== atCenterRef.current) {
      atCenterRef.current = centered;
      setAtCenter(centered);
    }
  };
  const centerOnCanvas = (s = 1) => {
    const { w: vw, h: vh } = sizeRef.current;
    applyTransform(vw / 2 - CENTER.x * s, vh / 2 - CENTER.y * s, s);
  };

  useLayoutEffect(() => {
    measureViewport();
    centerOnCanvas(1);
    setMenu(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onResize = () => {
      measureViewport();
      const t = transformRef.current;
      applyTransform(t.x, t.y, t.s);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cancelMomentum = () => {
    if (momentumRef.current != null) {
      cancelAnimationFrame(momentumRef.current);
      momentumRef.current = null;
    }
    if (stageRef.current) stageRef.current.style.transition = "";
  };

  /* Release motion: spring back if rubber-banded past an edge, otherwise
     flick inertia (exponential decay, hard edge stop). */
  const startReleaseMotion = (vx: number, vy: number) => {
    const t = transformRef.current;
    const clamped = clampPan(t.x, t.y, t.s);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (clamped.x !== t.x || clamped.y !== t.y) {
      const stage = stageRef.current;
      if (stage && !reduce) {
        stage.style.transition = "transform 380ms cubic-bezier(0.22, 1, 0.36, 1)";
      }
      applyTransform(clamped.x, clamped.y, t.s);
      if (stage && !reduce) {
        window.setTimeout(() => { if (stageRef.current) stageRef.current.style.transition = ""; }, 400);
      }
      return;
    }
    if (reduce || Math.hypot(vx, vy) < 0.12) return;
    cancelMomentum();
    let { x, y, s } = transformRef.current;
    let velX = vx;
    let velY = vy;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      x += velX * dt;
      y += velY * dt;
      const decay = Math.exp(-dt / 140);
      velX *= decay;
      velY *= decay;
      const c = clampPan(x, y, s);
      if (c.x !== x) { x = c.x; velX = 0; }
      if (c.y !== y) { y = c.y; velY = 0; }
      applyTransform(x, y, s);
      if (Math.hypot(velX, velY) > 0.015) {
        momentumRef.current = requestAnimationFrame(step);
      } else {
        momentumRef.current = null;
      }
    };
    momentumRef.current = requestAnimationFrame(step);
  };

  const zoomAt = (px: number, py: number, nextScale: number) => {
    const t = transformRef.current;
    const s = clampScale(nextScale);
    const cx = (px - t.x) / t.s;
    const cy = (py - t.y) / t.s;
    applyTransform(px - cx * s, py - cy * s, s);
  };

  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const onWheel = (e: WheelEvent) => {
      if (desktopRef.current) return;
      e.preventDefault();
      cancelMomentum();
      setMenu(null);
      const t = transformRef.current;
      if (e.ctrlKey) {
        const rect = rectRef.current ?? vp.getBoundingClientRect();
        zoomAt(e.clientX - rect.left, e.clientY - rect.top, t.s * Math.exp(-e.deltaY * 0.01));
      } else {
        applyTransform(t.x - e.deltaX, t.y - e.deltaY, t.s);
      }
    };
    vp.addEventListener("wheel", onWheel, { passive: false });
    return () => vp.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cancelLongPress = () => {
    if (longPressRef.current) {
      window.clearTimeout(longPressRef.current.timer);
      longPressRef.current = null;
    }
  };

  const openMenu = (bookId: string) => {
    const el = cardRefs.current[bookId];
    const root = rootRef.current;
    if (!el || !root) return;
    const r = el.getBoundingClientRect();
    const pr = root.getBoundingClientRect();
    let left = r.left - pr.left + r.width / 2;
    left = Math.min(pr.width - 132, Math.max(132, left));
    const aboveTop = r.top - pr.top - 12;
    const below = aboveTop < 150;
    setNoteDraft(annotations[bookId]?.note ?? "");
    setMenu({ bookId, left, top: below ? r.bottom - pr.top + 12 : aboveTop, below, mode: "main" });
    try { navigator.vibrate?.(12); } catch { /* unsupported */ }
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const vp = viewportRef.current;
    const rect = vp?.getBoundingClientRect() ?? null;
    rectRef.current = rect;
    const px = rect ? e.clientX - rect.left : e.clientX;
    const py = rect ? e.clientY - rect.top : e.clientY;
    pointersRef.current.set(e.pointerId, { x: px, y: py });
    try { vp?.setPointerCapture(e.pointerId); } catch { /* noop */ }
    cancelMomentum();
    setMenu(null);
    suppressClickRef.current = false;

    if (pointersRef.current.size === 2) {
      cancelLongPress();
      const [a, b] = [...pointersRef.current.values()];
      const t = transformRef.current;
      pinchRef.current = {
        dist: Math.hypot(a.x - b.x, a.y - b.y),
        centerCanvasX: ((a.x + b.x) / 2 - t.x) / t.s,
        centerCanvasY: ((a.y + b.y) / 2 - t.y) / t.s,
        scale: t.s,
      };
      dragRef.current = null;
      return;
    }
    if (pointersRef.current.size !== 1) return;

    const target = (e.target as HTMLElement).closest<HTMLElement>("[data-book]");
    const bookId = target?.dataset.book ?? null;
    dragRef.current = {
      id: e.pointerId, startX: e.clientX, startY: e.clientY,
      startPanX: transformRef.current.x, startPanY: transformRef.current.y, moved: false,
      lastX: e.clientX, lastY: e.clientY, lastT: performance.now(), vx: 0, vy: 0, bookId,
    };
    if (bookId) {
      const timer = window.setTimeout(() => {
        longPressRef.current = null;
        dragRef.current = null;
        suppressClickRef.current = true;
        openMenu(bookId);
      }, LONG_PRESS_MS);
      longPressRef.current = { timer, bookId, startX: e.clientX, startY: e.clientY };
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (desktopRef.current) {
      /* Fixed desktop frame: no pan/zoom — a hold still cancels on move. */
      const d = dragRef.current;
      if (d && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 6) cancelLongPress();
      return;
    }
    const rect = rectRef.current ?? viewportRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    if (pointersRef.current.has(e.pointerId)) pointersRef.current.set(e.pointerId, { x: px, y: py });

    if (pinchRef.current && pointersRef.current.size === 2) {
      const [a, b] = [...pointersRef.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const p = pinchRef.current;
      const s = clampScale(p.scale * (dist / Math.max(1, p.dist)));
      applyTransform((a.x + b.x) / 2 - p.centerCanvasX * s, (a.y + b.y) / 2 - p.centerCanvasY * s, s, true);
      suppressClickRef.current = true;
      return;
    }
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.hypot(dx, dy) > 6) {
      d.moved = true;
      cancelLongPress();
    }
    const now = performance.now();
    const dt = now - d.lastT;
    if (dt > 0) {
      d.vx = d.vx * 0.75 + ((e.clientX - d.lastX) / dt) * 0.25;
      d.vy = d.vy * 0.75 + ((e.clientY - d.lastY) / dt) * 0.25;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.lastT = now;
    }
    applyTransform(d.startPanX + dx, d.startPanY + dy, transformRef.current.s, true);
  };

  const endPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pinchRef.current) {
      pinchRef.current = null;
      suppressClickRef.current = true;
      const rest = [...pointersRef.current.entries()][0];
      if (rest) {
        dragRef.current = {
          id: rest[0], startX: e.clientX, startY: e.clientY,
          startPanX: transformRef.current.x, startPanY: transformRef.current.y, moved: true,
          lastX: e.clientX, lastY: e.clientY, lastT: performance.now(), vx: 0, vy: 0, bookId: null,
        };
      }
      return;
    }
    const d = dragRef.current;
    if (d && d.id === e.pointerId) {
      /* Genuine tap on a card (not a pan, long-press still pending):
         open it here on pointer-up. The viewport's setPointerCapture
         retargets the following mouse click to the viewport, so the
         card button's onClick never fires for mouse users (touch has
         implicit capture to the button, which is why mobile worked).
         suppressClickRef swallows that stray click at the root; the
         button onClick remains for keyboard activation. */
      if (!d.moved && d.bookId && longPressRef.current?.bookId === d.bookId) {
        suppressClickRef.current = true;
        dragRef.current = null;
        cancelLongPress();
        onOpenStory(d.bookId);
        return;
      }
      suppressClickRef.current = d.moved;
      dragRef.current = null;
      if (d.moved) startReleaseMotion(d.vx, d.vy);
    }
    cancelLongPress();
  };

  const onDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (desktopRef.current) return;
    const vp = viewportRef.current;
    if (!vp) return;
    cancelMomentum();
    const rect = vp.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const t = transformRef.current;
    if (t.s > 1.05) centerOnCanvas(1);
    else zoomAt(px, py, 1.7);
    suppressClickRef.current = true;
  };

  const ann = (id: string): Annotation => annotations[id] ?? EMPTY_ANN;
  const patchAnn = (id: string, patch: Partial<Annotation>) =>
    setAnnotations((prev) => ({ ...prev, [id]: { ...(prev[id] ?? EMPTY_ANN), ...patch } }));

  const addEmoji = (bookId: string, glyph: string) => {
    const cur = ann(bookId);
    patchAnn(bookId, { emojis: [...cur.emojis, glyph].slice(-4) });
    setMenu((m) => (m ? { ...m, mode: "main" } : m));
  };
  const saveNote = () => {
    if (!menu) return;
    patchAnn(menu.bookId, { note: noteDraft.trim() || null });
    setMenu(null);
  };
  const clearAnn = () => {
    if (!menu) return;
    patchAnn(menu.bookId, { emojis: [], note: null });
    setMenu(null);
  };
  /* Stop reading: remove this book from the In Progress canvas —
     clear both progress tracks and any finish, and flag it stopped
     so it stays off the canvas until it is begun again (progress
     > 0 brings it back; Detail CTA returns to "Begin" meanwhile).
     Annotations are kept; stamina history is untouched. */
  const stopReading = () => {
    if (!menu) return;
    const slug = menu.bookId;
    setState((s) => {
      const finishes = { ...s.finishes };
      delete finishes[slug];
      return {
        ...s,
        finishes,
        progressById: { ...s.progressById, [slug]: 0 },
        progressFullById: { ...s.progressFullById, [slug]: 0 },
        readingStopped: { ...s.readingStopped, [slug]: true },
      };
    });
    setMenu(null);
  };

  /* Swallow the click that ends a pan/pinch/long-press so it cannot also
     open a card or dismiss the menu that just opened under the finger.
     The flag is cleared at the start of every new gesture (below), so a
     stale flag can never swallow a genuine later tap. */
  const onRootClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const recenter = () => {
    cancelMomentum();
    setMenu(null);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stage = stageRef.current;
    if (stage && !reduce) {
      stage.style.transition = "transform 480ms cubic-bezier(0.22, 1, 0.36, 1)";
    }
    centerOnCanvas(1);
    if (stage && !reduce) {
      window.setTimeout(() => { stage.style.transition = ""; }, 520);
    }
  };

  const slots = desktop ? desktopSlots(viewSize.w, viewSize.h) : null;
  const menuBook = menu ? books.find((b) => b.id === menu.bookId) : undefined;
  const menuAnn = menu ? ann(menu.bookId) : null;
  const haloSrc = [0, 1, 2].map((i) => books[i]?.amb ?? STORIES[i % STORIES.length].ambImg);

  return (
    <div
      className="ip-root"
      ref={rootRef}
      onClickCapture={onRootClickCapture}
      onPointerDownCapture={() => { suppressClickRef.current = false; }}
    >
      <div className="ip-halo" aria-hidden="true">
        <img className="ip-halo-orb ip-halo-a" src={haloSrc[0]} alt="" draggable={false} decoding="async" fetchPriority="low" />
        <img className="ip-halo-orb ip-halo-b" src={haloSrc[1]} alt="" draggable={false} decoding="async" fetchPriority="low" />
        <img className="ip-halo-orb ip-halo-c" src={haloSrc[2]} alt="" draggable={false} decoding="async" fetchPriority="low" />
      </div>

      <div
        className="ip-viewport"
        ref={viewportRef}
        role="region"
        aria-label="In progress books canvas. Drag to pan, pinch or double-tap to zoom, long-press a book for a note, an emoji, or to stop reading it."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onDoubleClick={onDoubleClick}
        onContextMenu={(e) => e.preventDefault()}
      >
        <div
          className={desktop ? "ip-stage ip-stage-static" : "ip-stage"}
          ref={stageRef}
          style={desktop ? ({ "--ip-cx": `${viewSize.w / 2}px`, "--ip-cy": `${viewSize.h / 2}px` } as React.CSSProperties) : undefined}
        >
          <div className="ip-dots" aria-hidden="true" />

          {books.map((b, i) => {
            const a = ann(b.id);
            const g = slots?.[i] ?? b.slot;
            return (
              <button
                key={b.id}
                type="button"
                data-book={b.id}
                ref={(el) => { cardRefs.current[b.id] = el; }}
                className="ip-card"
                style={{ left: g.left, top: g.top, width: g.width, "--ip-rot": `${g.rot}deg` } as React.CSSProperties}
                aria-label={`${b.aria}. Long-press for a note, an emoji, or to stop reading.`}
                onClick={() => {
                  if (suppressClickRef.current) { suppressClickRef.current = false; return; }
                  onOpenStory(b.id);
                }}
              >
                <span className="ip-card-frame">
                  <span className="ip-card-art" style={{ height: g.imgHeight }}>
                    <img src={b.img} alt="" draggable={false} decoding="async" />
                    <span className="ip-card-scrim" aria-hidden="true" />
                    <span className={`ip-card-pill ip-pill-${g.pillSide}`}>{b.pill}</span>
                    <span className="ip-card-copy">
                      <span className="ip-card-genre">{b.genre}</span>
                      <span className="ip-card-title">{b.title}</span>
                    </span>
                  </span>
                </span>
                {a.emojis.map((glyph, ei) => (
                  <span
                    key={ei}
                    className={`ip-anno-emoji ip-emoji-slot-${ei % 4}`}
                    style={emojiColor(glyph) ? { color: emojiColor(glyph) } : undefined}
                    aria-hidden="true"
                  >
                    {glyph}
                  </span>
                ))}
                {a.note && (
                  <span className={`ip-anno-note ip-note-${i % 2 === 0 ? "right" : "left"}`} aria-hidden="true">
                    {a.note}
                  </span>
                )}
              </button>
            );
          })}

          <div className="ip-compass">
            <h1 className="ip-compass-title">In Progress</h1>
            <p className="ip-compass-sub">{desktop ? <>Long-press a book for notes, emoji &amp; more</> : <>Pinch to zoom<br />Long-press a book for notes, emoji &amp; more</>}</p>
          </div>
        </div>
      </div>

      <header className="app-head ip-head">
        <button type="button" className="app-icon-btn glass" aria-label="Back" onClick={onBack}>
          {IconBack}
        </button>
        <button
          type="button"
          className="app-icon-btn glass"
          aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          onClick={onToggleTheme}
        >
          {theme === "light" ? IconMoon : IconSun}
        </button>
      </header>

      {!desktop && !atCenter && !menu && (
        <button type="button" className="ip-recenter glass" onClick={recenter} aria-label="Recenter canvas">
          {IconRecenter}<span>Recenter</span>
        </button>
      )}

      {menu && (
        <>
          <button type="button" className="ip-menu-backdrop" aria-label="Close options" onClick={() => setMenu(null)} />
          <div
            className="ip-menu glass"
            role="dialog"
            aria-label={`Options for ${menuBook?.title ?? "book"}`}
            style={{
              left: menu.left,
              top: menu.top,
              transform: menu.below ? "translateX(-50%)" : "translate(-50%, -100%)",
            }}
          >
            <p className="ip-menu-title">{menuBook?.title}</p>
            <p className="ip-menu-meta">
              {menu.mode === "emoji" ? "Choose an emoji" : `${menuBook?.genre} · ${menuBook?.pill}`}
            </p>
            <div className="ip-menu-divider" aria-hidden="true" />
            {menu.mode === "main" && (
              <>
                <button type="button" className="ip-menu-item" onClick={() => setMenu({ ...menu, mode: "note" })}>
                  <span className="ip-menu-icon" aria-hidden="true">{IconNoteEdit}</span>Add a note
                </button>
                <button type="button" className="ip-menu-item" onClick={() => setMenu({ ...menu, mode: "emoji" })}>
                  <span className="ip-menu-icon" aria-hidden="true">{IconEmojiFace}</span>Add an emoji
                </button>
                {menuAnn && (menuAnn.emojis.length > 0 || menuAnn.note) && (
                  <button type="button" className="ip-menu-item ip-menu-danger" onClick={clearAnn}>
                    <span className="ip-menu-icon" aria-hidden="true">{IconTrash}</span>Clear annotations
                  </button>
                )}
                <button type="button" className="ip-menu-item ip-menu-danger" onClick={stopReading}>
                  <span className="ip-menu-icon" aria-hidden="true">{IconStop}</span>Stop reading
                </button>
              </>
            )}
            {menu.mode === "emoji" && (
              <>
                <div className="ip-emoji-grid" role="group" aria-label="Choose an emoji">
                  {EMOJI_CHOICES.map((e) => (
                    <button
                      key={e.glyph}
                      type="button"
                      className="ip-emoji-choice"
                      style={e.color ? { color: e.color } : undefined}
                      aria-label={`Add ${e.glyph} around this book`}
                      onClick={() => addEmoji(menu.bookId, e.glyph)}
                    >
                      {e.glyph}
                    </button>
                  ))}
                </div>
                <button type="button" className="ip-menu-item" onClick={() => setMenu({ ...menu, mode: "main" })}>
                  <span className="ip-menu-icon" aria-hidden="true">{IconBack}</span>Back
                </button>
              </>
            )}
            {menu.mode === "note" && (
              <div className="ip-note-editor">
                <label className="ip-note-label" htmlFor="ip-note-input">Note — peeks from the side of the cover</label>
                <textarea
                  id="ip-note-input"
                  className="ip-note-input"
                  value={noteDraft}
                  maxLength={60}
                  rows={2}
                  placeholder="e.g. resume at the quiet hour"
                  onChange={(e) => setNoteDraft(e.target.value)}
                />
                <div className="ip-note-actions">
                  <button type="button" className="ip-note-save" onClick={saveNote}>Save note</button>
                  <button type="button" className="ip-note-cancel" onClick={() => setMenu({ ...menu, mode: "main" })}>Back</button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
