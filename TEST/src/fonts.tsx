import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./fonts.css";
import { MINI_PARAS } from "./gate-data";

/* TEST ONLY — reader font specimen. Same text, same size/leading for every
   option so the choice is apples-to-apples. Nothing here is applied to the
   gate/product until the user picks. */

const TEASER = "Are you enjoying the story? Would you like to…";

const TEASER_SAMPLES = [
  { label: "Current — Instrument Serif Italic · 400 (only weight it ships)", family: "'Instrument Serif', Georgia, serif", weight: 400 },
  { label: "One step down — Source Serif 4 Italic · Light 300", family: "'Source Serif 4', Georgia, serif", weight: 300 },
  { label: "One step down — Newsreader Italic · Light 300", family: "'Newsreader', Georgia, serif", weight: 300 },
];

const SPECIMENS = [
  { name: "Instrument Serif", meta: "Serif · 400 · current reader font", family: "'Instrument Serif', Georgia, serif", weight: 400 },
  { name: "Source Serif 4", meta: "Serif · 400 · clean book serif, has Light", family: "'Source Serif 4', Georgia, serif", weight: 400 },
  { name: "Newsreader", meta: "Serif · 400 · editorial, literary feel", family: "'Newsreader', Georgia, serif", weight: 400 },
  { name: "Lora", meta: "Serif · 400 · soft, rounded", family: "'Lora', Georgia, serif", weight: 400 },
  { name: "Crimson Pro", meta: "Serif · 400 · classic book serif", family: "'Crimson Pro', Georgia, serif", weight: 400 },
  { name: "EB Garamond", meta: "Serif · 400 · elegant, small x-height (reads smaller)", family: "'EB Garamond', Georgia, serif", weight: 400 },
  { name: "Inter", meta: "Sans · 400 · clean sans control (your suggestion)", family: "'Inter', system-ui, sans-serif", weight: 400 },
];

function FontsTest() {
  return (
    <div className="fonts-root">
      <p className="fonts-kicker">Mora — test</p>
      <h1 className="fonts-h1">Reader font options</h1>
      <p className="fonts-sub">
        Same paragraph, same size (21px) and leading in every sample. Pick a number and I’ll apply it to the
        reader gate — titles/UI stay Instrument Serif + Plus Jakarta Sans either way.
      </p>

      <section className="fonts-teasers">
        <h2 className="fonts-h2">Gate teaser line — current vs one step lighter</h2>
        {TEASER_SAMPLES.map((s) => (
          <div key={s.label} className="fonts-teaser-row">
            <p className="fonts-teaser" style={{ fontFamily: s.family, fontWeight: s.weight }}>{TEASER}</p>
            <p className="fonts-teaser-label">{s.label}</p>
          </div>
        ))}
      </section>

      {SPECIMENS.map((s, i) => (
        <section key={s.name} className="spec">
          <div className="spec-head">
            <span className="spec-name">{i + 1}. {s.name}</span>
            <span className="spec-meta">{s.meta}</span>
          </div>
          <div className="spec-body" style={{ fontFamily: s.family, fontWeight: s.weight }}>
            <p>{MINI_PARAS[0]}</p>
            <p>{MINI_PARAS[4]}</p>
          </div>
        </section>
      ))}

      <p className="fonts-foot">Test specimen only — no font has been applied to the reader gate yet.</p>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <FontsTest />
  </StrictMode>,
);
