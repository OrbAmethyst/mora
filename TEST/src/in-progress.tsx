import { StrictMode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./in-progress.css";
import coverBoats from "./assets/cover5.webp";
import coverSun from "./assets/cover2.webp";
import coverFog from "./assets/cover3.webp";
import coverGlow from "./assets/cover6.webp";

/* TEST ONLY — In Progress screen, from Stitch project 5945989385549778761,
   node "Variant 3: Frosted Pool & Compass" (390×884): the screen the
   My Shelf fan hero (untitled in Shelf V4) should open.
   Four switchable TEST variants (lab pill, top-centre — never product UI):
     V1  Stitch original pool/cards, title in the centre (no circle),
         Instructions glass card where the quote card was.
     V2  Cleaned: straighter cards, title alone in the centre, ticket-style
         Instructions card below.
     V3  Rebuilt (24 Dec): the collage board was scrapped per user request;
         V3 is now the current V1 design with all accommodated changes
         (instructions in the subtitle, legibility scrim, no bottom card).
     V4  Orbit: faint compass rings around the centred title, cards on an
         orbit around it, quote as a ticket stub below.
   Shared in all variants: pannable + pinch / double-tap / ctrl-wheel zoom
   canvas, halo orbs, and long-press a book → Add a note / Add an emoji.
   Emojis cluster around the card edges; a note peeks out from the card's
   side (never the centre). Top chrome is the exact production header
   (app-head + app-icon-btn glass, Detail/Reader): Back + theme only —
   nothing at the bottom. Glass/halo from core tokens.css + §3 (blur 20px,
   standard backdrop-filter only). Not wired into core/. */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
/* Exact production icons (core/src/components/icons.tsx). */
const IconBack = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M15 5l-7 7 7 7" /></svg>
);
const IconSun = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
);
const IconMoon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>
);
/* Recenter (crosshair) — same 1.8 stroke system as production icons. */
const IconRecenter = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><circle cx="12" cy="12" r="6.5" /><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4" /></svg>
);
/* Long-press menu icons (same stroke system). */
const IconNoteEdit = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z" /></svg>
);
const IconEmojiFace = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><circle cx="12" cy="12" r="9" /><path d="M9 9.5h.01M15 9.5h.01" strokeWidth="2.6" /><path d="M8.3 14.2c1 1.3 2.2 2 3.7 2s2.7-.7 3.7-2" /></svg>
);
const IconTrash = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
);

type Theme = "light" | "dark";
type Variant = 1 | 2 | 3 | 4;

interface BookMeta {
  id: string;
  title: string;
  genre: string;
  pill: string;
  pillSide: "left" | "right";
  img: string;
  aria: string;
}
const BOOKS: BookMeta[] = [
  { id: "paper-boats", title: "Paper Boats Along the Quay", genre: "Essay · 12 min", pill: "64% · 4m", pillSide: "right", img: coverBoats, aria: "Paper Boats Along the Quay — Essay, 12 minutes, 64 percent, 4 minutes left" },
  { id: "hours-before-noon", title: "Hours Before Noon", genre: "Short Fiction", pill: "38% · 7m", pillSide: "left", img: coverSun, aria: "Hours Before Noon — Short Fiction, 38 percent, 7 minutes left" },
  { id: "threshold-quiet", title: "Threshold & Quiet", genre: "Memoir · 15 min", pill: "24% · 11m", pillSide: "left", img: coverFog, aria: "Threshold and Quiet — Memoir, 15 minutes, 24 percent, 11 minutes left" },
  { id: "letters-sound", title: "Letters from the Sound", genre: "Up Next", pill: "Paused · 9m", pillSide: "left", img: coverGlow, aria: "Letters from the Sound — Up Next, paused, 9 minutes" },
];

interface Geom { left: number; top: number; width: number; rot: number; imgHeight: number; tape?: boolean }
/* Canvas is 1080×1200 in every variant; geometry per variant. */
const LAYOUTS: Record<Variant, Record<string, Geom>> = {
  /* V1/V2 — Stitch positions. V1 tilts now match V4's stronger angles
     (-8/+8/+6/-6); V2 keeps the straighter set for contrast. */
  1: {
    "paper-boats": { left: 256, top: 268, width: 196, rot: -8, imgHeight: 220 },
    "hours-before-noon": { left: 624, top: 256, width: 192, rot: 8, imgHeight: 216 },
    "threshold-quiet": { left: 264, top: 724, width: 196, rot: 6, imgHeight: 220 },
    "letters-sound": { left: 616, top: 732, width: 188, rot: -6, imgHeight: 212 },
  },
  2: {
    "paper-boats": { left: 256, top: 268, width: 196, rot: -2, imgHeight: 220 },
    "hours-before-noon": { left: 624, top: 256, width: 192, rot: 2, imgHeight: 216 },
    "threshold-quiet": { left: 264, top: 724, width: 196, rot: -1, imgHeight: 220 },
    "letters-sound": { left: 616, top: 732, width: 188, rot: 1, imgHeight: 212 },
  },
  /* V3 — rebuilt as the current V1 design (same positions/tilts/heights);
     the former collage board was removed per user request. */
  3: {
    "paper-boats": { left: 256, top: 268, width: 196, rot: -8, imgHeight: 220 },
    "hours-before-noon": { left: 624, top: 256, width: 192, rot: 8, imgHeight: 216 },
    "threshold-quiet": { left: 264, top: 724, width: 196, rot: 6, imgHeight: 220 },
    "letters-sound": { left: 616, top: 732, width: 188, rot: -6, imgHeight: 212 },
  },
  /* V4 — orbit around the centre (540, 600). */
  4: {
    "paper-boats": { left: 238, top: 258, width: 212, rot: -8, imgHeight: 232 },
    "hours-before-noon": { left: 630, top: 258, width: 208, rot: 8, imgHeight: 228 },
    "threshold-quiet": { left: 246, top: 772, width: 212, rot: 6, imgHeight: 232 },
    "letters-sound": { left: 622, top: 780, width: 208, rot: -6, imgHeight: 228 },
  },
};

const CANVAS_W = 1080;
const CANVAS_H = 1200;
const CENTER = { x: 540, y: 600 };
const MAX_SCALE = 2.4;
const LONG_PRESS_MS = 480;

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
const SEED: Annotations = {
  "paper-boats": { emojis: ["♥", "✦"], note: null },
  "hours-before-noon": { emojis: ["☀"], note: "slow morning read" },
};
const ANN_KEY = "ip-annotations-v1";

function loadAnnotations(): Annotations {
  try {
    const raw = localStorage.getItem(ANN_KEY);
    if (raw) return { ...SEED, ...(JSON.parse(raw) as Annotations) };
  } catch { /* private mode */ }
  return SEED;
}

interface MenuState { bookId: string; left: number; top: number; below: boolean; mode: "main" | "emoji" | "note" }

function App() {
  const params = new URLSearchParams(window.location.search);
  const [variant, setVariant] = useState<Variant>(() => {
    const v = params.get("v");
    return v === "2" || v === "3" || v === "4" ? (Number(v) as Variant) : 1;
  });
  const [theme, setThemeState] = useState<Theme>(() => {
    const t = params.get("theme");
    if (t === "light" || t === "dark") return t;
    try { return localStorage.getItem("dash-theme") === "dark" ? "dark" : "light"; } catch { return "light"; }
  });
  const [annotations, setAnnotations] = useState<Annotations>(loadAnnotations);
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [atCenter, setAtCenter] = useState(true);
  const atCenterRef = useRef(true);
  const [noteDraft, setNoteDraft] = useState("");

  const phoneRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const transformRef = useRef({ x: -344, y: -190, s: 1 });
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const dragRef = useRef<{
    id: number; startX: number; startY: number; startPanX: number; startPanY: number;
    moved: boolean; lastX: number; lastY: number; lastT: number; vx: number; vy: number;
  } | null>(null);
  const momentumRef = useRef<number | null>(null);
  const pinchRef = useRef<{ dist: number; centerCanvasX: number; centerCanvasY: number; scale: number } | null>(null);
  const longPressRef = useRef<{ timer: number; bookId: string | null; startX: number; startY: number } | null>(null);
  const suppressClickRef = useRef(false);
  /* Cached viewport geometry: pointermove must not read layout
     (clientWidth / getBoundingClientRect) on every event — that can
     force style/layout work mid-gesture and cause jank on phones. */
  const sizeRef = useRef({ w: 393, h: 852 });
  const rectRef = useRef<DOMRect | null>(null);
  const measureViewport = () => {
    const vp = viewportRef.current;
    if (!vp) return;
    sizeRef.current = { w: vp.clientWidth, h: vp.clientHeight };
    rectRef.current = vp.getBoundingClientRect();
  };

  useEffect(() => {
    try { localStorage.setItem(ANN_KEY, JSON.stringify(annotations)); } catch { /* private mode */ }
  }, [annotations]);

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

  /* Dynamic minimum zoom: the scaled canvas must always cover the whole
     viewport, so the dotted page reaches every edge at any zoom/pan —
     no halo-only void beyond the page. */
  const minScale = () =>
    Math.max(sizeRef.current.w / CANVAS_W, sizeRef.current.h / CANVAS_H, 0.4);
  const clampScale = (s: number) => Math.min(MAX_SCALE, Math.max(minScale(), s));
  const clampPan = (x: number, y: number, s: number, rubber = false) => {
    const vw = sizeRef.current.w;
    const vh = sizeRef.current.h;
    const W = CANVAS_W * s;
    const H = CANVAS_H * s;
    /* While dragging, overshoot past an edge is rubber-banded (damped,
       capped) instead of stopping dead — the standard scroll feel.
       At rest the hard clamp applies, so the page always covers. */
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

  /* Centre the canvas on mount / variant switch. ?zoom=<scale> starts
     zoomed (TEST preview for the fully-zoomed-out state), still clamped
     so the page always covers the viewport. */
  useLayoutEffect(() => {
    measureViewport();
    const wanted = parseFloat(new URLSearchParams(window.location.search).get("zoom") ?? "");
    const s0 = Number.isFinite(wanted) && wanted > 0 ? clampScale(wanted) : 1;
    applyTransform(
      sizeRef.current.w / 2 - CENTER.x * s0,
      sizeRef.current.h / 2 - CENTER.y * s0,
      s0
    );
    setMenu(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  /* Keep cached geometry fresh on resize (rare path — may read layout). */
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

  /* Release motion after a drag: snap/spring back if rubber-banded past
     an edge, otherwise flick inertia (exponential decay, hard edge stop)
     so a fast swipe flies and settles like native scrolling. */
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

  /* Zoom keeping the canvas point under (px, py) — viewport coords — fixed. */
  const zoomAt = (px: number, py: number, nextScale: number) => {
    const t = transformRef.current;
    const s = clampScale(nextScale);
    const cx = (px - t.x) / t.s;
    const cy = (py - t.y) / t.s;
    applyTransform(px - cx * s, py - cy * s, s);
  };

  /* Wheel: plain pans, ctrl-wheel (trackpad pinch) zooms at the pointer. */
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const onWheel = (e: WheelEvent) => {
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
    const phone = phoneRef.current;
    if (!el || !phone) return;
    const r = el.getBoundingClientRect();
    const pr = phone.getBoundingClientRect();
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

    dragRef.current = {
      id: e.pointerId, startX: e.clientX, startY: e.clientY,
      startPanX: transformRef.current.x, startPanY: transformRef.current.y, moved: false,
      lastX: e.clientX, lastY: e.clientY, lastT: performance.now(), vx: 0, vy: 0,
    };
    const target = (e.target as HTMLElement).closest<HTMLElement>("[data-book]");
    const bookId = target?.dataset.book ?? null;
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
    /* Cached rect from pointerdown — no layout read mid-gesture. */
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
    /* Smoothed flick velocity (px/ms) for release inertia. */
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
      /* Resume panning from the remaining pointer without a jump. */
      const rest = [...pointersRef.current.entries()][0];
      if (rest) {
        dragRef.current = {
          id: rest[0], startX: e.clientX, startY: e.clientY,
          startPanX: transformRef.current.x, startPanY: transformRef.current.y, moved: true,
          lastX: e.clientX, lastY: e.clientY, lastT: performance.now(), vx: 0, vy: 0,
        };
      }
      return;
    }
    const d = dragRef.current;
    if (d && d.id === e.pointerId) {
      suppressClickRef.current = d.moved;
      dragRef.current = null;
      if (d.moved) startReleaseMotion(d.vx, d.vy);
    }
    cancelLongPress();
  };

  const onDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const vp = viewportRef.current;
    if (!vp) return;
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
    const emojis = [...cur.emojis, glyph].slice(-4);
    patchAnn(bookId, { emojis });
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

  const zoomButtons = (factor: number) => {
    cancelMomentum();
    setMenu(null);
    zoomAt(sizeRef.current.w / 2, sizeRef.current.h / 2, transformRef.current.s * factor);
  };

  /* Swallow the click that ends a pan / long-press so it can't hit a card
     or instantly dismiss the menu that just opened under the finger. */
  const onPhoneClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      e.preventDefault();
      e.stopPropagation();
    }
  };

  /* TEST preview links: ?menu=paper-boats&menuMode=emoji|note opens the
     long-press menu for that book after mount. */
  useEffect(() => {
    const b = params.get("menu");
    if (!b || !BOOKS.some((x) => x.id === b)) return;
    const t = window.setTimeout(() => {
      openMenu(b);
      const mode = params.get("menuMode");
      if (mode === "emoji" || mode === "note") {
        setMenu((m) => (m ? { ...m, mode } : m));
      }
    }, 350);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const pickVariant = (v: Variant) => {
    setVariant(v);
    setMenu(null);
  };

  const layout = LAYOUTS[variant];
  const menuAnn = menu ? ann(menu.bookId) : null;

  return (
    <div className="ip-page">
      <div
        className="ip-phone"
        data-theme={theme}
        data-variant={variant}
        ref={phoneRef}
        onClickCapture={onPhoneClickCapture}
        /* A stale suppression flag (e.g. after double-tap zoom or a pinch
           ending in pointercancel, where no click follows to clear it)
           must never swallow the next genuine tap — clear it at the
           start of every new gesture, phone-wide. The release-click of
           the gesture that SET the flag still gets swallowed, since no
           new pointerdown intervenes. */
        onPointerDownCapture={() => { suppressClickRef.current = false; }}
      >
        {/* Halo: blurred artwork orbs behind the pool (fixed, canvas pans over it) */}
        <div className="ip-halo" aria-hidden="true">
          <img className="ip-halo-orb ip-halo-a" src={coverBoats} alt="" draggable={false} decoding="async" fetchPriority="low" />
          <img className="ip-halo-orb ip-halo-b" src={coverSun} alt="" draggable={false} decoding="async" fetchPriority="low" />
          <img className="ip-halo-orb ip-halo-c" src={coverGlow} alt="" draggable={false} decoding="async" fetchPriority="low" />
        </div>

        <div
          className="ip-viewport"
          ref={viewportRef}
          role="region"
          aria-label="In progress books canvas. Drag to pan, pinch or double-tap to zoom, long-press a book to add a note or emoji."
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          onDoubleClick={onDoubleClick}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="ip-stage" ref={stageRef}>
            {/* Dot grid as its own layer (so V2 can mask it out around the
                centre heading instead of putting a background behind it). */}
            <div className="ip-dots" aria-hidden="true" />
            {variant === 4 && (
              <div className="ip-rings" aria-hidden="true">
                <span className="ip-ring ip-ring-outer" />
                <span className="ip-ring ip-ring-inner" />
                <span className="ip-ring-tick ip-tick-top">✦</span>
                <span className="ip-ring-tick ip-tick-bottom">✦</span>
                <span className="ip-ring-tick ip-tick-left">✦</span>
                <span className="ip-ring-tick ip-tick-right">✦</span>
              </div>
            )}

            {BOOKS.map((b, i) => {
              const g = layout[b.id];
              const a = ann(b.id);
              return (
                <button
                  key={b.id}
                  type="button"
                  data-book={b.id}
                  ref={(el) => { cardRefs.current[b.id] = el; }}
                  className="ip-card"
                  style={{ left: g.left, top: g.top, width: g.width, "--ip-rot": `${g.rot}deg` } as React.CSSProperties}
                  aria-label={`${b.aria}. Long-press to add a note or emoji.`}
                  onClick={() => { if (suppressClickRef.current) suppressClickRef.current = false; }}
                >
                  <span className="ip-card-frame">
                    {g.tape && <span className="ip-tape" aria-hidden="true" />}
                    <span className="ip-card-art" style={{ height: g.imgHeight }}>
                      <img src={b.img} alt="" draggable={false} decoding="async" />
                      <span className="ip-card-scrim" aria-hidden="true" />
                      <span className={`ip-card-pill ip-pill-${b.pillSide}`}>{b.pill}</span>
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

            {/* Legibility behind the centre heading: V1/V2/V4 keep the soft
                radial scrim; V3 uses the rounded-rect plate (24px radius,
                higher-opacity fill + border) which reads in dark mode too. */}
            {variant === 3 ? (
              <div className="ip-center-plate" aria-hidden="true" />
            ) : variant === 4 ? (
              <div className="ip-center-scrim" aria-hidden="true" />
            ) : null}

            {/* Centre title: plain heading, no card/circle. Gesture
                instructions live in the subtitle (where "Pan outward…"
                used to be); there is no bottom instructions card. */}
            <div className="ip-compass">
              {variant === 4 && <span className="ip-compass-star" aria-hidden="true">✦</span>}
              <h1 className="ip-compass-title">In Progress</h1>
              <p className="ip-compass-sub">Pinch to zoom<br />Long-press a book to add a note or emoji</p>
            </div>
          </div>
        </div>

        {/* Exact production header (core app-head): Back + theme only, floating over the canvas. Nothing at the bottom. */}
        <header className="app-head ip-head">
          <button
            type="button"
            className="app-icon-btn glass"
            aria-label="Back"
            onClick={() => { window.location.href = "./shelf-final.html"; }}
          >
            {IconBack}
          </button>
          <button
            type="button"
            className="app-icon-btn glass"
            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            onClick={toggleTheme}
          >
            {theme === "light" ? IconMoon : IconSun}
          </button>
        </header>

        {/* TEST lab switcher (never product UI): variant + zoom, top-centre between the header buttons. */}
        <div className="ip-lab" role="group" aria-label="Test controls">
          <div className="ip-lab-pill" role="group" aria-label="Variant">
            {([1, 2, 3, 4] as Variant[]).map((v) => (
              <button key={v} type="button" aria-pressed={variant === v} onClick={() => pickVariant(v)}>V{v}</button>
            ))}
          </div>
          <div className="ip-lab-pill" role="group" aria-label="Zoom">
            <button type="button" aria-label="Zoom out" onClick={() => zoomButtons(1 / 1.3)}>−</button>
            <button type="button" aria-label="Zoom in" onClick={() => zoomButtons(1.3)}>+</button>
            <button type="button" aria-label="Reset zoom and centre" onClick={() => { setMenu(null); centerOnCanvas(1); }}>Reset</button>
          </div>
        </div>

        {/* Recenter: appears bottom-centre only once the canvas has been
            panned/zoomed away from its centred home position. */}
        {!atCenter && !menu && (
          <button type="button" className="ip-recenter glass" onClick={recenter} aria-label="Recenter canvas">
            {IconRecenter}<span>Recenter</span>
          </button>
        )}

        {/* Long-press menu (anchored to the pressed card) */}
        {menu && (
          <>
            <button type="button" className="ip-menu-backdrop" aria-label="Close options" onClick={() => setMenu(null)} />
            <div
              className="ip-menu glass"
              role="dialog"
              aria-label={`Options for ${BOOKS.find((b) => b.id === menu.bookId)?.title ?? "book"}`}
              style={{
                left: menu.left,
                top: menu.top,
                transform: menu.below ? "translateX(-50%)" : "translate(-50%, -100%)",
              }}
            >
              <p className="ip-menu-title">{BOOKS.find((b) => b.id === menu.bookId)?.title}</p>
              <p className="ip-menu-meta">
                {menu.mode === "emoji" ? "Choose an emoji" : `${BOOKS.find((b) => b.id === menu.bookId)?.genre} · ${BOOKS.find((b) => b.id === menu.bookId)?.pill}`}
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
                    placeholder="e.g. resume at the quay"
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
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode><App /></StrictMode>,
);
