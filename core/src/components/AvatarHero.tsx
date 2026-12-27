import type { AvatarFrame } from "../lib/stamina";
import { STORIES } from "../data/stories";

/* Avatar picture frames — faithful web port of MaterialShapes
   Cookie7Sided / Ghostish / PixelCircle / Bun (source vertex lists +
   the graphics-shapes RoundedPolygon algorithm: repeat/mirror, corner
   cuts, flanking curves, circular arcs, normalized()), each rendered
   at its NATURAL aspect. Pill = baked default frame. Promoted from
   TEST profile-desk (27 Dec 2026) unchanged in geometry; sticker
   tiles use core story artwork (Timberline/Clay/Still thumbs +
   Timberline ambient lantern). */
const avatarImg = "/avatar.webp"; /* public path, preloaded in index.html */
const imgTimberline = STORIES[0].thumbImg;
const imgClay = STORIES[1].thumbImg;
const imgStill = STORIES[2].thumbImg;
const imgLantern = STORIES[0].ambImg;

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
export type FrameGeo = { w: number; h: number; top: number; outer: string; inner: string };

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

export const FRAME_GEO: Record<Exclude<AvatarFrame, "pill">, FrameGeo> = {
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
export const FRAME_OPTIONS: { value: AvatarFrame; label: string; aria: string }[] = [
  { value: "pill", label: "Pill", aria: "Pill frame" },
  { value: "cookie", label: "Cookie", aria: "7-sided cookie frame" },
  { value: "ghost", label: "Ghost", aria: "Ghost-ish frame" },
  { value: "pixel", label: "Pixel", aria: "Pixel circle frame" },
  { value: "bun", label: "Bun", aria: "Bun frame" },
];

export function AvatarHero({ geo, clipId, edgeNote, onEdgeNote }: {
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
      <img src={imgTimberline} alt="" draggable={false} />
    </div>
    <div className="pd-sticker pd-stk-coffee pd-glass" aria-hidden="true">
      <img src={imgClay} alt="" draggable={false} />
    </div>
    <div className="pd-sticker pd-stk-pin pd-glass" aria-hidden="true">
      <img src={imgStill} alt="" draggable={false} />
    </div>
    <div className="pd-sticker pd-stk-lantern pd-glass" aria-hidden="true">
      <img src={imgLantern} alt="" draggable={false} />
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
