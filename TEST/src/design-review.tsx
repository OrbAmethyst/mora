import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./design-review.css";
import deskHomeLight from "./assets/design-review/desk-home-light.png";
import deskShelfLight from "./assets/design-review/desk-shelf-light.png";
import deskStoreLight from "./assets/design-review/desk-store-light.png";
import deskDetailLight from "./assets/design-review/desk-detail-light.png";
import deskReaderLight from "./assets/design-review/desk-reader-light.png";
import deskProgressLight from "./assets/design-review/desk-progress-light.png";
import deskHomeDark from "./assets/design-review/desk-home-dark.png";
import deskStoreDark from "./assets/design-review/desk-store-dark.png";
import deskReaderDark from "./assets/design-review/desk-reader-dark.png";
import deskProgressDark from "./assets/design-review/desk-progress-dark.png";
import mobHomeLight from "./assets/design-review/mob-home-light.png";
import mobShelfLight from "./assets/design-review/mob-shelf-light.png";
import mobStoreLight from "./assets/design-review/mob-store-light.png";
import mobDetailLight from "./assets/design-review/mob-detail-light.png";
import mobReaderLight from "./assets/design-review/mob-reader-light.png";
import mobProgressLight from "./assets/design-review/mob-progress-light.png";
import mobShelfDark from "./assets/design-review/mob-shelf-dark.png";
import mobReaderDark from "./assets/design-review/mob-reader-dark.png";

/* TEST ONLY — Design-review pack for NotebookLM / Gemini (26 Dec 2026).
   Fresh captures of the production build (localhost core) at desktop
   1440×900 and mobile 393×852, light + representative dark. Print this
   page to PDF (TEST/research-pack/mora-design-review-pack.pdf) and
   upload to NotebookLM together with DESIGN.md (repo root: full spec
   + token values) and the production URL. Not part of the app UI. */

type Shot = { src: string; label: string };
type Screen = {
  id: string;
  title: string;
  route: string;
  notes: string;
  judge: string[];
  shots: Shot[];
};

const SCREENS: Screen[] = [
  {
    id: "home",
    title: "Home",
    route: "/home — desktop dashboard (96px glass rail) / mobile Mobile D (floating dock)",
    notes: "Fanned artwork carousel with the active story as a halo behind the page, genre + minutes pills on cards, dots + excerpt, smoked-glass Begin CTA (desktop). Desktop rail and mobile dock are the app navigation signatures.",
    judge: ["Card rim ring is the approved exception to the no-rim rule for controls", "Halo strength at full on shell screens", "Type hierarchy: serif display vs UI sans"],
    shots: [
      { src: deskHomeLight, label: "Desktop 1440×900 — light" },
      { src: deskHomeDark, label: "Desktop 1440×900 — dark" },
      { src: mobHomeLight, label: "Mobile 393×852 — light" },
    ],
  },
  {
    id: "shelf",
    title: "My Shelf",
    route: "/shelf (My Shelf side) — fan hero is the entry to /in-progress",
    notes: "Floating glass header (segmented toggle left, theme circle right) over an edge-to-edge scroller with a blurred Paper Boats ambient. Fan hero of four covers, then collection tiles (Read & Finished / Saved Lines / My Notes / Short Essays) with rich tinted glass. No backing bars behind header or dock — content scrolls underneath (§3.8).",
    judge: ["Glass texture: tiles frost the ambient artwork behind them", "Collection glass uses saturate(215%) vs the regular 210% — known minor drift, already logged", "44px invisible hit-area expansions on small visuals"],
    shots: [
      { src: deskShelfLight, label: "Desktop 1440×900 — light" },
      { src: mobShelfLight, label: "Mobile 393×852 — light (fan sits in negative space below the floating header)" },
      { src: mobShelfDark, label: "Mobile 393×852 — dark" },
    ],
  },
  {
    id: "store",
    title: "Bookstore",
    route: "/shelf (Bookstore side) — search, feature banner, Trending, Categories, remaining catalogue",
    notes: "Search pill at container width above the Paper Boats banner, Trending straight book cards (exactly two rows), then a Categories section (serif title + genre tiles grouped as one section), then All stories. Real stories open Detail; placeholder catalogue cards toast “coming soon”. Screen capture shows the top viewport; Categories sit below Trending on scroll.",
    judge: ["Straight cards reuse the In Progress card frame, pill always left", "Section-title rhythm (serif 28px) across Trending / Categories / All stories", "Ambient stays seamless at scroll depth (viewport-fixed)"],
    shots: [
      { src: deskStoreLight, label: "Desktop 1440×900 — light" },
      { src: deskStoreDark, label: "Desktop 1440×900 — dark" },
      { src: mobStoreLight, label: "Mobile 393×852 — light" },
    ],
  },
  {
    id: "detail",
    title: "Story Detail",
    route: "/story/first-light-on-the-timberline",
    notes: "Full-strength blurred artwork wash and veil so glass keeps texture. Author, serif title, blurb, meta (genre/minutes), dynamic CTA (Begin/Continue %/Read again), heart + shelf secondary toggles, About the author. Large cover opposite copy on desktop, stacked on mobile.",
    judge: ["Legibility of text over the wash at both themes", "CTA polarity: smoked dark in light theme, white lens in dark", "Secondary controls are small visuals with expanded hit areas"],
    shots: [
      { src: deskDetailLight, label: "Desktop 1440×900 — light" },
      { src: mobDetailLight, label: "Mobile 393×852 — light" },
    ],
  },
  {
    id: "reader",
    title: "Reader (full story)",
    route: "/read/first-light-on-the-timberline?version=full",
    notes: "Long-form text (Inter/Newsreader family), immersive floating header with Back, version segmented toggle (minutes read | Full story), theme circle, and a 0% progress indicator. Mini version has a halfway blur gate instead of a popup. Header text stays on a faint ambient wash by design so reading stays calm.",
    judge: ["Text size/leading and measure on desktop vs mobile", "Header control legibility over text", "Dark-mode text contrast"],
    shots: [
      { src: deskReaderLight, label: "Desktop 1440×900 — light" },
      { src: deskReaderDark, label: "Desktop 1440×900 — dark" },
      { src: mobReaderLight, label: "Mobile 393×852 — light" },
      { src: mobReaderDark, label: "Mobile 393×852 — dark" },
    ],
  },
  {
    id: "progress",
    title: "In Progress",
    route: "/in-progress — dotted pool canvas opened from the My Shelf fan hero",
    notes: "Half-finished books float on a dotted pool around a centre title (dot grid masked around the heading). Desktop is a fixed bounded composition; mobile is pannable/pinch-zoomable. Long-press a card (600ms) opens a note/emoji menu — not visible in stills. Cards now carry the approved subtle bottom shadow: black layers in light mode, soft white layers in dark mode.",
    judge: ["Card shadow visibility under bottom edges in both themes", "Tilted cards vs straight Bookstore cards — same frame, different presentation", "Centre heading legibility over the dot mask"],
    shots: [
      { src: deskProgressLight, label: "Desktop 1440×900 — light (black bottom shadow)" },
      { src: deskProgressDark, label: "Desktop 1440×900 — dark (soft white bottom shadow)" },
      { src: mobProgressLight, label: "Mobile 393×852 — light (initial canvas position; pinch to zoom in the real app)" },
    ],
  },
];

const PROMPTS = [
  "Using only these screenshots and DESIGN.md: assess Liquid Glass compliance screen by screen (§3) — where does the implementation match the recipe (blur 20px, token fills/borders/shadows, no rim on controls, floating controls with no backing bars) and where does it drift? Cite screen + rule for each finding.",
  "Assess visual hierarchy and typography: serif display vs UI sans, title sizes, label contrast over ambient/wash backgrounds, and consistency between mobile and desktop compositions of the same screen.",
  "Assess both themes: is dark mode a true first-class theme (glass inversion, ambient strength, text legibility in the Reader) or merely an inverted light mode? Point to evidence in the captures.",
  "From stills only, flag likely HIG issues: touch-target sizes, spacing rhythm on the 8pt grid, corner-radius consistency, and anything that reads as generic/template UI rather than a designed system. Separate confirmed-visible issues from things stills cannot prove (motion, blur performance, tap behavior).",
  "List the strongest design decisions worth keeping, and the three highest-value fixes — ordered by user-visible impact — with the exact screen and token/rule each fix touches.",
];

function DesignReview() {
  return (
    <div className="dr-root">
      <header className="dr-head">
        <p className="dr-kicker">Mora · Design review pack · Captured 26 Dec 2026</p>
        <h1 className="dr-h1">Look &amp; feel assessment pack</h1>
        <p className="dr-lede">
          Fresh captures of the production build (desktop 1440×900, mobile 393×852; light everywhere,
          dark on representative screens). For NotebookLM/Gemini: upload the printed PDF of this page
          together with <strong>DESIGN.md</strong> (repo root — full design spec + token values) and the
          production URL. Stills cannot show motion, gestures, or live blur performance; §3/§4 of the spec
          states the intended values.
        </p>
        <ul className="dr-index">
          {SCREENS.map((s) => (
            <li key={s.id}><a href={`#${s.id}`}>{s.title}</a> <span>{s.route}</span></li>
          ))}
        </ul>
      </header>

      {SCREENS.map((s) => (
        <section key={s.id} id={s.id} className="dr-screen">
          <h2 className="dr-h2">{s.title}</h2>
          <p className="dr-route">{s.route}</p>
          <p className="dr-notes">{s.notes}</p>
          <div className="dr-shots">
            {s.shots.map((sh) => (
              <figure key={sh.label} className="dr-shot">
                <img src={sh.src} alt={`${s.title} — ${sh.label}`} />
                <figcaption>{s.title} · {sh.label}</figcaption>
              </figure>
            ))}
          </div>
          <h3 className="dr-h3">What to judge here</h3>
          <ul className="dr-judge">
            {s.judge.map((j) => <li key={j}>{j}</li>)}
          </ul>
        </section>
      ))}

      <section className="dr-screen">
        <h2 className="dr-h2">Intentional exceptions &amp; known gaps</h2>
        <p className="dr-notes">
          Already logged by the project — assess whether they matter, don’t treat them as new discoveries:
        </p>
        <ul className="dr-judge">
          <li>Home artwork cards carry a masked gradient rim ring — the one approved exception to “no rim on controls”.</li>
          <li>Shelf collection glass uses saturate(215%) vs the regular 210% recipe; a few focus rings still hardcode a blue instead of the --focus token; home carousel dots are small visual tap targets.</li>
          <li>/ritual and /profile are placeholders in production (profile exists as a TEST concept mock-up only, not captured here).</li>
          <li>Bookstore shows 3 real stories plus placeholder catalogue cards that toast “coming soon”.</li>
          <li>Glass is the control layer only (backdrop + body + content), standard backdrop-filter only, blur(20px) everywhere; reduced-transparency falls back to solid fills, reduced-motion snaps.</li>
        </ul>
      </section>

      <section className="dr-screen">
        <h2 className="dr-h2">Suggested NotebookLM prompts</h2>
        <ol className="dr-prompts">
          {PROMPTS.map((p) => <li key={p}>{p}</li>)}
        </ol>
        <p className="dr-notes">
          Production app: morareading.vercel.app · Spec: DESIGN.md + DESIGN_REFERENCE.md ·
          Tokens: core/src/styles/tokens.css · TEST pack page: this page (print to PDF for upload).
        </p>
      </section>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <DesignReview />
  </StrictMode>,
);
