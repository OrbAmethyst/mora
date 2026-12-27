import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./profile-desk.css";
import avatarImg from "./assets/avatar.webp";
import coverBoats from "./assets/cover5.webp";
import coverTimberline from "./assets/cover3.webp";
import coverClay from "./assets/cover6.webp";
import coverStill from "./assets/cover4.webp";

/* TEST ONLY — Stitch "Profile V3-A1: Scallop Cookie & Desk"
   (project 5945989385549778761, node_c788918d-75e3-4a61-b95b-0adcd00475b2,
   retrieved 26 Dec 2026), adapted to Mora's system — NOT a verbatim copy:
   - Chrome follows the other screens: floating app-head pattern (44px
     glass Back left, glass theme circle right, no backing bar, §3.8;
     centre "Reading Desk" pill mirrors Reader's centre control) and the
     real Mora dock (Home circle + Shelf/Ritual/avatar group, Profile
     selected) instead of Stitch's home/add/explore dock.
   - Glass is the single token recipe (core tokens.css, blur(20px) only,
     standard backdrop-filter only, §3.5); Stitch's blur(24/18/28px) +
     -webkit- twins and Material icons are replaced by Mora stroke SVGs.
   - Stitch's remote 3D-sticker images are substituted with local Mora
     artwork crops in the same glass tiles (notebook tile: Mora book
     line-icon; documented in the CSS).
   - HIG: 44px targets (invisible ::after on small pills), --focus rings,
     aria labels/state, reduced-motion + reduced-transparency, safe-area
     clearance above the fixed dock. Links hop between TEST lab pages.
   - V2 baked (27 Dec 2026; ?v=1 = V1 for reference):
     Desk Mat + postcard + notebook cards take the Bookstore Categories
     tile fill (core shelf.css .shx-genre themed backgrounds verbatim —
     warm-white glass in light, graphite-black in dark), the avatar
     frame gains the approved soft-white dark shadow (In Progress dark
     card values), and the centre Reading Desk pill is removed
     (Detail-style empty header middle). V1 keeps the original fills.
      Medium shadows baked as the default (user pick 27 Dec;
      ?sh=subtle|strong overrides) — the earlier harness bars are
      gone; shadow/frame/theme now live on the Settings page (its own
      view via the circular gear by the stat pills; all five frames):
      Pill = baked default).
   The earlier profile mock-up (TEST/profile.html) is untouched; this
   page is not wired into core/. */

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
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4 1.4M17.7 6.3l1.4 1.4" /></svg>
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
const IconSound = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke} strokeWidth="2"><path d="M4 10v4M8.5 7v10M13 4v16M17.5 7v10M21 10v4" /></svg>
);
const IconBook = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
);
const IconChevron = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M9 5l7 7-7 7" /></svg>
);
const IconGear = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
);

const EDGE_NOTES = ["Quietly reading", "Tea & p. 48", "Unhurried", "Morning light"];
const SOUNDS = ["Harbor Rain", "Library Hum", "Morning Kettle", "Quiet Room"];
const STICKY_NOTES = ["“Read slowly.”", "“Keep the quiet.”", "“Page 48 next.”"];

const STATS = [
  { img: coverBoats, label: "6d Streak" },
  { img: coverClay, label: "5 min" },
  { img: coverTimberline, label: "23 Reads" },
];

/* Picture-frame shapes (harness toggle, 26 Dec 2026): faithful web port
   of MaterialShapes Cookie7Sided / Ghostish / PixelCircle / Bun —
   source vertex lists + the graphics-shapes RoundedPolygon algorithm
   (repeat/mirror, corner cuts, flanking curves, circular arcs,
   normalized()), each rendered at its NATURAL aspect in the wrap.
   Pill = current frame, untouched. */
type FrameShape = "pill" | "cookie" | "ghost" | "pixel" | "bun";
type Pt = [number, number];
type Rounding = { radius: number; smoothing: number };
type CubicT = [Pt, Pt, Pt, Pt];
type Pnr = { o: Pt; r: Rounding };

const EPS = 1e-5;
const NO_ROUND: Rounding = { radius: 0, smoothing: 0 };
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const mul = (a: Pt, s: number): Pt => [a[0] * s, a[1] * s];
const len = (a: Pt) => Math.hypot(a[0], a[1]);
const unit = (a: Pt): Pt => {
  const l = len(a);
  return l > 0 ? [a[0] / l, a[1] / l] : [0, 0];
};
const dot = (a: Pt, b: Pt) => a[0] * b[0] + a[1] * b[1];
const rot90 = (a: Pt): Pt => [-a[1], a[0]];
const lerpPt = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const straight = (p: Pt, q: Pt): CubicT => [p, lerpPt(p, q, 1 / 3), lerpPt(p, q, 2 / 3), q];
const reversed = (c: CubicT): CubicT => [c[3], c[2], c[1], c[0]];

function circularArc(centre: Pt, from: Pt, to: Pt): CubicT {
  const p0d = unit(sub(from, centre));
  const p1d = unit(sub(to, centre));
  const rp0 = rot90(p0d);
  const rp1 = rot90(p1d);
  const clockwise = dot(rp0, sub(to, centre)) >= 0;
  const cosa = dot(p0d, p1d);
  if (cosa > 0.999) return straight(from, to);
  const distC = len(sub(from, centre));
  const k =
    ((distC * 4) / 3) *
    ((Math.sqrt(2 * (1 - cosa)) - Math.sqrt(Math.max(0, 1 - cosa * cosa))) / (1 - cosa)) *
    (clockwise ? 1 : -1);
  return [from, add(from, mul(rp0, k)), sub(to, mul(rp1, k)), to];
}

function lineIntersection(p0: Pt, d0: Pt, p1: Pt, d1: Pt): Pt | null {
  const rd1 = rot90(d1);
  const den = dot(d0, rd1);
  if (Math.abs(den) < EPS) return null;
  const num = dot(sub(p1, p0), rd1);
  if (Math.abs(den) < EPS * Math.abs(num)) return null;
  return add(p0, mul(d0, num / den));
}

function flankingCurve(
  arcCut: number,
  smooth: number,
  corner: Pt,
  sideStart: Pt,
  csi: Pt,
  otherCsi: Pt,
  centre: Pt,
  radius: number,
): CubicT {
  const sideDir = unit(sub(sideStart, corner));
  const curveStart = add(corner, mul(sideDir, arcCut * (1 + smooth)));
  const mid: Pt = [(csi[0] + otherCsi[0]) / 2, (csi[1] + otherCsi[1]) / 2];
  const p = lerpPt(csi, mid, smooth);
  const curveEnd = add(centre, mul(unit(sub(p, centre)), radius));
  const tangent = rot90(sub(curveEnd, centre));
  const anchorEnd = lineIntersection(sideStart, sideDir, curveEnd, tangent) ?? csi;
  const anchorStart: Pt = [(curveStart[0] + anchorEnd[0] * 2) / 3, (curveStart[1] + anchorEnd[1] * 2) / 3];
  return [curveStart, anchorStart, anchorEnd, curveEnd];
}

function roundedCubics(verts: Pt[], roundings: Rounding[]): CubicT[] {
  const n = verts.length;
  const corners = verts.map((p1, i) => {
    const p0 = verts[(i + n - 1) % n];
    const p2 = verts[(i + 1) % n];
    const d1 = unit(sub(p0, p1));
    const d2 = unit(sub(p2, p1));
    const radius = roundings[i].radius;
    const smoothing = roundings[i].smoothing;
    const cosA = dot(d1, d2);
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const erc = sinA > 1e-3 ? (radius * (cosA + 1)) / sinA : 0;
    return { p0, p1, p2, d1, d2, radius, smoothing, erc, ec: (1 + smoothing) * erc };
  });
  const cutAdjusts = corners.map((c, ix) => {
    const nxt = corners[(ix + 1) % n];
    const ercSum = c.erc + nxt.erc;
    const ecSum = c.ec + nxt.ec;
    const sideSize = len(sub(verts[(ix + 1) % n], verts[ix]));
    if (ercSum > sideSize) return [sideSize / ercSum, 0];
    if (ecSum > sideSize) return [1, (sideSize - ercSum) / (ecSum - ercSum)];
    return [1, 1];
  });
  const allowedFor = (i: number, side: 0 | 1) => {
    const [rr, cr] = cutAdjusts[(i + n - 1 + side) % n];
    const c = corners[i];
    return c.erc * rr + (c.ec - c.erc) * cr;
  };
  const cornerCubics: CubicT[][] = corners.map((c, i) => {
    const a0 = allowedFor(i, 0);
    const a1 = allowedFor(i, 1);
    const allowed = Math.min(a0, a1);
    if (c.erc < EPS || allowed < EPS || c.radius < EPS) return [straight(c.p1, c.p1)];
    const arcCut = Math.min(allowed, c.erc);
    const smoothFor = (al: number) =>
      al > c.ec ? c.smoothing : al > c.erc && c.ec > c.erc ? c.smoothing * ((al - c.erc) / (c.ec - c.erc)) : 0;
    const actualR = (c.radius * arcCut) / c.erc;
    const centreDist = Math.sqrt(actualR * actualR + arcCut * arcCut);
    const centre = add(c.p1, mul(unit(add(c.d1, c.d2)), centreDist));
    const ci0 = add(c.p1, mul(c.d1, arcCut));
    const ci2 = add(c.p1, mul(c.d2, arcCut));
    const f0 = flankingCurve(arcCut, smoothFor(a0), c.p1, c.p0, ci0, ci2, centre, actualR);
    const f2 = reversed(flankingCurve(arcCut, smoothFor(a1), c.p1, c.p2, ci2, ci0, centre, actualR));
    return [f0, circularArc(centre, f0[3], f2[0]), f2];
  });
  const cubics: CubicT[] = [];
  for (let i = 0; i < n; i++) {
    cubics.push(...cornerCubics[i]);
    cubics.push(straight(cornerCubics[i][cornerCubics[i].length - 1][3], cornerCubics[(i + 1) % n][0][0]));
  }
  return cubics;
}

function normalizedCubics(cubics: CubicT[]): CubicT[] {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const c of cubics)
    for (const p of c) {
      minX = Math.min(minX, p[0]);
      minY = Math.min(minY, p[1]);
      maxX = Math.max(maxX, p[0]);
      maxY = Math.max(maxY, p[1]);
    }
  const w = maxX - minX;
  const h = maxY - minY;
  const side = Math.max(w, h);
  const ox = (side - w) / 2 - minX;
  const oy = (side - h) / 2 - minY;
  const t = (p: Pt): Pt => [(p[0] + ox) / side, (p[1] + oy) / side];
  return cubics.map((c): CubicT => [t(c[0]), t(c[1]), t(c[2]), t(c[3])]);
}

function repeatMirrored(points: Pnr[], reps: number, centre: Pt = [0.5, 0.5]): Pnr[] {
  const angles = points.map((p) => {
    const d = sub(p.o, centre);
    return (Math.atan2(d[1], d[0]) * 180) / Math.PI;
  });
  const dists = points.map((p) => len(sub(p.o, centre)));
  const actualReps = reps * 2;
  const section = 360 / actualReps;
  const out: Pnr[] = [];
  for (let it = 0; it < actualReps; it++) {
    for (let idx = 0; idx < points.length; idx++) {
      const i = it % 2 === 0 ? idx : points.length - 1 - idx;
      if (i > 0 || it % 2 === 0) {
        const aDeg = section * it + (it % 2 === 0 ? angles[i] : section - angles[i] + 2 * angles[0]);
        const a = (aDeg / 360) * 2 * Math.PI;
        out.push({ o: [centre[0] + dists[i] * Math.cos(a), centre[1] + dists[i] * Math.sin(a)], r: points[i].r });
      }
    }
  }
  return out;
}

function customCubics(points: Pnr[], reps: number): CubicT[] {
  const actual = repeatMirrored(points, reps);
  return normalizedCubics(roundedCubics(actual.map((p) => p.o), actual.map((p) => p.r)));
}

function cookieCubics(): CubicT[] {
  // MaterialShapes.cookie7(): star(7, innerRadius .75, rounding .5) rotated -90°
  const verts: Pt[] = [];
  const roundings: Rounding[] = [];
  for (let i = 0; i < 7; i++) {
    const ao = (Math.PI / 7) * 2 * i;
    verts.push([Math.cos(ao), Math.sin(ao)]);
    roundings.push({ radius: 0.5, smoothing: 0 });
    const ai = (Math.PI / 7) * (2 * i + 1);
    verts.push([0.75 * Math.cos(ai), 0.75 * Math.sin(ai)]);
    roundings.push({ radius: 0.5, smoothing: 0 });
  }
  const rotated = verts.map(([x, y]) => [y, -x] as Pt);
  return normalizedCubics(roundedCubics(rotated, roundings));
}

/* Display geometry per shape: uniform scale so the shape's longer side
   is 196px (natural aspect preserved, centred in the 208px wrap). */
const FRAME_SCALE = 196;
type FrameGeo = { w: number; h: number; top: number; outer: string; inner: string };

function frameGeo(cubics: CubicT[]): FrameGeo {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const c of cubics)
    for (const p of c) {
      minX = Math.min(minX, p[0]);
      minY = Math.min(minY, p[1]);
      maxX = Math.max(maxX, p[0]);
      maxY = Math.max(maxY, p[1]);
    }
  const w = (maxX - minX) * FRAME_SCALE;
  const h = (maxY - minY) * FRAME_SCALE;
  const build = (inset: number) => {
    const sx = inset ? (w - 2 * inset) / w : 1;
    const sy = inset ? (h - 2 * inset) / h : 1;
    const tx = (p: Pt): Pt => {
      const x = (p[0] - minX) * FRAME_SCALE;
      const y = (p[1] - minY) * FRAME_SCALE;
      return [w / 2 + (x - w / 2) * sx, h / 2 + (y - h / 2) * sy];
    };
    const f = (p: Pt) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    return (
      cubics
        .map((c, ci) => {
          const tc = c.map(tx);
          return `${ci === 0 ? `M${f(tc[0])}` : ""}C${f(tc[1])} ${f(tc[2])} ${f(tc[3])}`;
        })
        .join(" ") + " Z"
    );
  };
  return { w, h, top: (208 - h) / 2, outer: build(0), inner: build(4) };
}

const FRAME_GEO: Record<Exclude<FrameShape, "pill">, FrameGeo> = {
  cookie: frameGeo(cookieCubics()),
  ghost: frameGeo(
    customCubics(
      [
        { o: [0.5, 0], r: { radius: 1, smoothing: 0 } },
        { o: [1, 0], r: { radius: 1, smoothing: 0 } },
        { o: [1, 1.14], r: { radius: 0.254, smoothing: 0.106 } },
        { o: [0.575, 0.906], r: { radius: 0.253, smoothing: 0 } },
      ],
      1,
    ),
  ),
  pixel: frameGeo(
    customCubics(
      [
        { o: [0.5, 0], r: NO_ROUND },
        { o: [0.704, 0], r: NO_ROUND },
        { o: [0.704, 0.065], r: NO_ROUND },
        { o: [0.843, 0.065], r: NO_ROUND },
        { o: [0.843, 0.148], r: NO_ROUND },
        { o: [0.926, 0.148], r: NO_ROUND },
        { o: [0.926, 0.296], r: NO_ROUND },
        { o: [1, 0.296], r: NO_ROUND },
      ],
      2,
    ),
  ),
  bun: frameGeo(
    customCubics(
      [
        { o: [0.796, 0.5], r: NO_ROUND },
        { o: [0.853, 0.518], r: { radius: 1, smoothing: 0 } },
        { o: [0.992, 0.631], r: { radius: 1, smoothing: 0 } },
        { o: [0.968, 1], r: { radius: 1, smoothing: 0 } },
      ],
      2,
    ),
  ),
};

/* All five frame shapes stay available in Settings (user, 27 Dec):
   Pill is the baked default; Cookie/Ghost/Pixel/Bun are selectable
   there and preview live on the avatar. */
const FRAME_OPTIONS: { value: FrameShape; label: string; aria: string }[] = [
  { value: "pill", label: "Pill", aria: "Pill frame" },
  { value: "cookie", label: "Cookie", aria: "7-sided cookie frame" },
  { value: "ghost", label: "Ghost", aria: "Ghost-ish frame" },
  { value: "pixel", label: "Pixel", aria: "Pixel circle frame" },
  { value: "bun", label: "Bun", aria: "Bun frame" },
];

function go(page: string) {
  window.location.href = page;
}

/* Profile hero avatar composition (shared verbatim by the desk hero
   and the Settings live preview, so the preview is exactly how the
   frame looks on Profile): framed avatar + four straddling glass
   tiles + edge-note pill. Desk passes onEdgeNote (tappable pill,
   cycles lab copy); Settings preview renders it static. */
function AvatarHero({ geo, clipId, edgeNote, onEdgeNote }: {
  geo: FrameGeo | null;
  clipId: string;
  edgeNote: string;
  onEdgeNote?: () => void;
}) {
  return (
  <div className="pd-avatar-wrap">
    {geo === null ? (
      <div className="pd-avatar-frame">
        <img src={avatarImg} alt="" draggable={false} />
      </div>
    ) : (
      <div
        className="pd-avatar-frame pd-avatar-frame--svg"
        style={{ width: geo.w, height: geo.h, top: geo.top }}
      >
        <svg className="pd-avatar-svg" viewBox={`0 0 ${geo.w} ${geo.h}`} width={geo.w} height={geo.h} aria-hidden="true" focusable="false">
          <defs>
            <clipPath id={clipId}>
              <path d={geo.inner} />
            </clipPath>
          </defs>
          <path className="pd-frame-ring" d={geo.outer} />
          <image href={avatarImg} x="0" y="0" width={geo.w} height={geo.h} preserveAspectRatio="xMidYMin slice" clipPath={`url(#${clipId})`} />
        </svg>
      </div>
    )}

    <div className="pd-sticker pd-stk-book pd-glass" aria-hidden="true">
      <img src={coverTimberline} alt="" draggable={false} />
    </div>
    <div className="pd-sticker pd-stk-coffee pd-glass" aria-hidden="true">
      <img src={coverClay} alt="" draggable={false} />
    </div>
    <div className="pd-sticker pd-stk-pin pd-glass" aria-hidden="true">
      <img src={coverStill} alt="" draggable={false} />
    </div>
    <div className="pd-sticker pd-stk-lantern pd-glass" aria-hidden="true">
      <img src={coverBoats} alt="" draggable={false} />
    </div>

        {onEdgeNote ? (
          <button
            type="button"
            className="pd-edge-note pd-glass"
            aria-label={`Reading note: ${edgeNote}. Activate for another note.`}
            onClick={onEdgeNote}
          >
            {edgeNote}
          </button>
        ) : (
          <span className="pd-edge-note pd-glass">{edgeNote}</span>
        )}
  </div>
  );
}

function ProfileDeskPage() {
  const [theme, setTheme] = useState<"light" | "dark">(
    () => (new URLSearchParams(window.location.search).get("theme") === "dark" ? "dark" : "light"),
  );
  const [variant] = useState<"v1" | "v2">(
    () => (new URLSearchParams(window.location.search).get("v") === "1" ? "v1" : "v2"),
  );
  // Medium is the baked default shadow (user pick, 27 Dec 2026);
  // ?sh=subtle|strong still overrides for review. The live controls
  // for shadow/frame now sit in the Settings panel below, not harness bars.
  const [shadow, setShadow] = useState<"subtle" | "medium" | "strong">(() => {
    const sh = new URLSearchParams(window.location.search).get("sh");
    return sh === "subtle" || sh === "strong" ? sh : "medium";
  });
  const [textSize, setTextSize] = useState<"s" | "m" | "l">("m");
  const [reminder, setReminder] = useState(false);
  // Settings is its own page (page shift from the desk, 27 Dec):
  // the circular gear beside the stat pills opens it; header Back
  // returns to the desk. ?view=settings deep-links for review.
  const [view, setView] = useState<"desk" | "settings">(
    () => (new URLSearchParams(window.location.search).get("view") === "settings" ? "settings" : "desk"),
  );
  const openSettings = () => { setView("settings"); window.scrollTo(0, 0); };
  const closeSettings = () => { setView("desk"); window.scrollTo(0, 0); };
  const [frame, setFrame] = useState<FrameShape>(() => {
    const f = new URLSearchParams(window.location.search).get("frame");
    return f === "cookie" || f === "ghost" || f === "pixel" || f === "bun" ? f : "pill";
  });
  const [edgeIdx, setEdgeIdx] = useState(0);
  const [soundIdx, setSoundIdx] = useState(0);
  const [noteIdx, setNoteIdx] = useState(0);
  const dark = theme === "dark";
  const edgeNote = EDGE_NOTES[edgeIdx];
  const sound = SOUNDS[soundIdx];
  const stickyNote = STICKY_NOTES[noteIdx];
  const frameGeo = frame === "pill" ? null : FRAME_GEO[frame];

  return (
    <div className="pd-root" data-theme={theme} data-variant={variant} data-shadow={shadow} data-frame={frame}>
      {/* Ambient: Paper Boats blurred wash + veil (Shelf/Profile shell
          recipe, pf-amb in profile.css) with Stitch's dotted paper layer
          over it — dots sit in the backdrop so glass frosts them too. */}
      <div className="pd-amb" aria-hidden="true">
        <img src={coverBoats} alt="" draggable={false} />
        <span className="pd-amb-veil" />
        <span className="pd-dots" />
      </div>

      <div className="pd-col">
        {/* Floating header — shared app-head pattern: Back left, theme
            right, centre pill like Reader's version switch. Controls sit
            directly over the scroller; no backing bar (§3.8). */}
        <header className="pd-head">
          <button
            type="button"
            className="pd-icon-btn pd-glass"
            aria-label={view === "settings" ? "Back to profile" : "Back"}
            onClick={() => (view === "settings" ? closeSettings() : go("./shelf-final.html"))}
          >
            {IconBack}
          </button>
          {variant === "v1" && (
            <span className="pd-head-pill pd-glass" aria-hidden="true">
              <img src={coverBoats} alt="" draggable={false} />
              Reading Desk
            </span>
          )}
          <button
            type="button"
            className="pd-icon-btn pd-glass"
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={dark}
            onClick={() => setTheme(dark ? "light" : "dark")}
          >
            {dark ? IconSun : IconMoon}
          </button>
        </header>

        {view === "desk" ? (
        <main className="pd-main">
          {/* Identity — scallop pill avatar with straddling glass tiles.
              Tiles are decorative (aria-hidden) artwork crops standing in
              for Stitch's 3D stickers; the note pill cycles lab copy. */}
          <section className="pd-hero" aria-labelledby="pd-name">
            <AvatarHero geo={frameGeo} clipId="pd-frame-clip" edgeNote={edgeNote} onEdgeNote={() => setEdgeIdx((edgeIdx + 1) % EDGE_NOTES.length)} />

            <h1 id="pd-name" className="pd-name">Clara Vance</h1>
            <div className="pd-stats-row">
              <ul className="pd-stats">
                {STATS.map((s) => (
                  <li key={s.label} className="pd-stat-pill pd-glass">
                    <img src={s.img} alt="" draggable={false} />
                    <span>{s.label}</span>
                  </li>
                ))}
              </ul>
              {/* Settings entry: circular gear (44px glass circle, not a
                  pill) beside the three stat cards; opens Settings as
                  its own page (page shift). */}
              <button
                type="button"
                className="pd-icon-btn pd-gear-btn pd-glass"
                aria-label="Settings"
                onClick={openSettings}
              >
                {IconGear}
              </button>
            </div>
          </section>

          {/* On the Desk Mat — open book + coaster + sticky note. */}
          <section className="pd-mat pd-glass" aria-label="On the desk mat">
            <div className="pd-mat-head">
              <span className="pd-mat-label">On the Desk Mat</span>
              <button
                type="button"
                className="pd-sound-pill pd-glass"
                aria-label={`Ambient sound: ${sound}. Activate to change sound.`}
                onClick={() => setSoundIdx((soundIdx + 1) % SOUNDS.length)}
              >
                {IconSound}
                <span>{sound}</span>
              </button>
            </div>

            <div className="pd-mat-row">
              <a className="pd-open-book" href="./detail.html" aria-label="Paper Boats, 64 percent read. Open book">
                <img src={coverBoats} alt="" draggable={false} />
                <span className="pd-scrim" aria-hidden="true" />
                <span className="pd-open-copy">
                  <span className="pd-open-meta">64% · Open Book</span>
                  <span className="pd-open-title">Paper Boats</span>
                </span>
              </a>

              <div className="pd-mat-side">
                <div className="pd-coaster pd-glass" aria-hidden="true">
                  <img src={coverClay} alt="" draggable={false} />
                </div>
                <button
                  type="button"
                  className="pd-sticky pd-glass"
                  aria-label={`Sticky note: ${stickyNote} Activate for another note.`}
                  onClick={() => setNoteIdx((noteIdx + 1) % STICKY_NOTES.length)}
                >
                  {stickyNote}
                </button>
              </div>
            </div>
          </section>

          {/* Desk accessories — Saved Notes postcard + open-count tile
              (initial design restored 27 Dec; Polaroid rejected). */}
          <div className="pd-accessories">
            <a className="pd-postcard pd-glass" href="./shelf-final.html" aria-label="Saved Notes. Open saved notes">
              <span className="pd-postcard-img">
                <img src={coverStill} alt="" draggable={false} />
                <span className="pd-scrim" aria-hidden="true" />
                <span className="pd-postcard-label">Saved Notes</span>
              </span>
            </a>
            <a className="pd-notebook pd-glass" href="./in-progress.html" aria-label="3 Open. Open In Progress">
              {IconBook}
              <span className="pd-notebook-label">3 Open</span>
            </a>
          </div>
        </main>
        ) : (
        <main className="pd-main">
          {/* Settings page — its own page (page shift from the gear
              beside the stat pills), not a section of Profile. Dark
              panels use graphite glass tokens (27 Dec). Inventory:
              docs/FEATURE_PLAN.md §7, 27 Dec entry. */}
          <section className="pd-settings" aria-labelledby="pd-settings-title">
            <h2 id="pd-settings-title" className="pd-settings-title">Settings</h2>

            <h3 className="pd-set-group">Appearance</h3>
            <div className="pd-set-panel pd-glass">
              <div className="pd-set-row">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Theme</span>
                  <span className="pd-set-sub">Light or dark, everywhere</span>
                </span>
                <span className="pd-seg pd-set-seg" role="group" aria-label="Theme">
                  <button type="button" className={`pd-seg-btn${!dark ? " on" : ""}`} aria-pressed={!dark} onClick={() => setTheme("light")}>Light</button>
                  <button type="button" className={`pd-seg-btn${dark ? " on" : ""}`} aria-pressed={dark} onClick={() => setTheme("dark")}>Dark</button>
                </span>
              </div>
              <div className="pd-set-row pd-set-row--stack">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Picture frame</span>
                  <span className="pd-set-sub">Shape around your photo — live preview below</span>
                </span>
                {/* Live preview box (27 Dec): exact replica of the Profile hero
                    at natural size inside a rectangle viewport —
                    framed avatar, straddling tiles, edge note, name —
                    so the chosen shape shows precisely as it looks on
                    Profile. */}
                <div className="pd-frame-preview">
                  <AvatarHero geo={frameGeo} clipId="pd-preview-clip" edgeNote={edgeNote} />
                  <span className="pd-name">Clara Vance</span>
                </div>
                <div className="pd-frame-opts" role="group" aria-label="Picture frame">
                  {FRAME_OPTIONS.map((o) => {
                    const geo = o.value === "pill" ? null : FRAME_GEO[o.value];
                    return (
                      <button
                        key={o.value}
                        type="button"
                        className={`pd-frame-opt pd-frame-opt--shapes${frame === o.value ? " on" : ""}`}
                        aria-pressed={frame === o.value}
                        aria-label={o.aria}
                        onClick={() => setFrame(o.value)}
                      >
                        {geo === null ? (
                          <span className="pd-frame-thumb-pill" aria-hidden="true" />
                        ) : (
                          <svg className="pd-frame-thumb" viewBox={`0 0 ${geo.w} ${geo.h}`} aria-hidden="true" focusable="false">
                            <path className="pd-frame-thumb-path" d={geo.outer} />
                          </svg>
                        )}
                        <span>{o.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="pd-set-row pd-set-row--stack">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Card shadows</span>
                  <span className="pd-set-sub">Depth on cards everywhere</span>
                </span>
                <span className="pd-seg pd-set-seg" role="group" aria-label="Card shadows">
                  <button type="button" className={`pd-seg-btn${shadow === "subtle" ? " on" : ""}`} aria-pressed={shadow === "subtle"} onClick={() => setShadow("subtle")}>Subtle</button>
                  <button type="button" className={`pd-seg-btn${shadow === "medium" ? " on" : ""}`} aria-pressed={shadow === "medium"} onClick={() => setShadow("medium")}>Standard</button>
                </span>
              </div>
              <div className="pd-set-row">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Shelf appearance</span>
                  <span className="pd-set-sub">Minimal is reserved — not active yet</span>
                </span>
                <span className="pd-seg pd-set-seg" role="group" aria-label="Shelf appearance">
                  <button type="button" className="pd-seg-btn on" aria-pressed aria-label="Shelf appearance Standard, current">Standard</button>
                  <button type="button" className="pd-seg-btn" aria-pressed="false" aria-disabled="true" title="Reserved — coming later" aria-label="Shelf appearance Minimal, reserved">Minimal</button>
                </span>
              </div>
            </div>

            <h3 className="pd-set-group">Reading &amp; ritual</h3>
            <div className="pd-set-panel pd-glass">
              <div className="pd-set-row">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Reader text size</span>
                  <span className="pd-set-sub">Applies in the reader</span>
                </span>
                <span className="pd-seg pd-set-seg" role="group" aria-label="Reader text size">
                  <button type="button" className={`pd-seg-btn${textSize === "s" ? " on" : ""}`} aria-pressed={textSize === "s"} aria-label="Small text" onClick={() => setTextSize("s")}>S</button>
                  <button type="button" className={`pd-seg-btn${textSize === "m" ? " on" : ""}`} aria-pressed={textSize === "m"} aria-label="Medium text" onClick={() => setTextSize("m")}>M</button>
                  <button type="button" className={`pd-seg-btn${textSize === "l" ? " on" : ""}`} aria-pressed={textSize === "l"} aria-label="Large text" onClick={() => setTextSize("l")}>L</button>
                </span>
              </div>
              <div className="pd-set-row">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Daily reminder</span>
                  <span className="pd-set-sub">A gentle nudge, only if you want one</span>
                </span>
                <button
                  type="button"
                  className={`pd-switch${reminder ? " on" : ""}`}
                  role="switch"
                  aria-checked={reminder}
                  aria-label="Daily reminder"
                  onClick={() => setReminder(!reminder)}
                >
                  <span className="pd-switch-knob" aria-hidden="true" />
                </button>
              </div>
              <div className={`pd-set-row${reminder ? "" : " pd-set-row--dim"}`} aria-disabled={!reminder}>
                <span className="pd-set-copy">
                  <span className="pd-set-title">Reminder time</span>
                  <span className="pd-set-sub">{reminder ? "When your nudge arrives" : "Turn on the reminder to choose"}</span>
                </span>
                <span className="pd-set-value">7:00 PM</span>
              </div>
            </div>

            <h3 className="pd-set-group">Accessibility</h3>
            <div className="pd-set-panel pd-glass">
              <div className="pd-set-row">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Motion</span>
                  <span className="pd-set-sub">Calms animation when your system asks</span>
                </span>
                <span className="pd-set-value">Follows your system</span>
              </div>
              <div className="pd-set-row">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Transparency</span>
                  <span className="pd-set-sub">Solid glass when your system asks</span>
                </span>
                <span className="pd-set-value">Follows your system</span>
              </div>
            </div>

            <h3 className="pd-set-group">Your data</h3>
            <div className="pd-set-panel pd-glass">
              <button type="button" className="pd-set-row pd-set-row-btn" aria-label="Export my notes">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Export my notes</span>
                  <span className="pd-set-sub">Your reflections, as a file</span>
                </span>
                <span className="pd-set-chev" aria-hidden="true">{IconChevron}</span>
              </button>
              <a className="pd-set-row pd-set-row-btn" href="./patch-notes.html" aria-label="Patch notes. Open patch notes">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Patch notes</span>
                  <span className="pd-set-sub">What’s new, changed and fixed</span>
                </span>
                <span className="pd-set-chev" aria-hidden="true">{IconChevron}</span>
              </a>
              <div className="pd-set-row">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Sync</span>
                  <span className="pd-set-sub">Invite-only accounts come later</span>
                </span>
                <span className="pd-set-value">This device only</span>
              </div>
              <button type="button" className="pd-set-row pd-set-row-btn" aria-label="Clear reading data on this device">
                <span className="pd-set-copy">
                  <span className="pd-set-title">Clear reading data</span>
                  <span className="pd-set-sub">Start over on this device</span>
                </span>
                <span className="pd-set-chev" aria-hidden="true">{IconChevron}</span>
              </button>
            </div>

            <p className="pd-set-foot">Settings page preview · opened from the gear beside your stats · Nothing is saved yet — core promotion waits for your approval of this page.</p>
          </section>
        </main>
        )}
      </div>

      {/* Bottom dock — production DockNav pattern (core Dock.tsx):
          Home circle + glass group Shelf/Ritual/avatar, Profile selected.
          Fixed over the scroller with safe-area padding (§3.8). */}
      <nav className="pd-dock" aria-label="Primary">
        <div className="pd-dock-inner" role="tablist" aria-label="Primary">
          <button
            type="button"
            role="tab"
            aria-selected={false}
            aria-label="Home"
            className="pd-dock-item pd-dock-circle pd-glass"
            onClick={() => go("./home-final.html")}
          >
            {IconHome}
          </button>
          <div className="pd-dock-group pd-glass">
            <button
              type="button"
              role="tab"
              aria-selected={false}
              className="pd-dock-item"
              onClick={() => go("./shelf-final.html")}
            >
              {IconLibrary}Shelf
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={false}
              className="pd-dock-item"
              onClick={() => go("./ritual.html")}
            >
              {IconLeaf}Ritual
            </button>
            <button
              type="button"
              role="tab"
              aria-selected
              aria-label="Profile"
              className="pd-dock-item pd-dock-avatar on"
              onClick={() => go("./profile-desk.html")}
            >
              <img src={avatarImg} alt="" draggable={false} decoding="async" fetchPriority="high" />
            </button>
          </div>
        </div>
      </nav>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ProfileDeskPage />
  </StrictMode>,
);
