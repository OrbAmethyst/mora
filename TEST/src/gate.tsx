import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./gate.css";
import { FULL_NEXT, FULL_OPENING, MINI_PARAS } from "./gate-data";
import cover from "./assets/still-water-cabin-cover.jpg";

/* TEST ONLY — halfway reader gate.
   User reads the 3-min mini story to ~51% (para 7 ends "...walked out of
   frame."), then the remainder blurs and two glass options appear inline
   (no popup): continue the 3 min read, or read the full (expanded) story.
   Nothing spoiling is shown before the gate. Not wired to product yet. */

const GATE_AT = 7; // first 7 mini paragraphs sharp (≈51%)

const ic = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const BackIcon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M15 5l-7 7 7 7" /></svg>);
const SunIcon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
const MoonIcon = (<svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>);

type Mode = "gate" | "mini" | "full";

function GateTest() {
  const params = new URLSearchParams(window.location.search);
  const [theme, setTheme] = useState<"light" | "dark">(params.get("theme") === "dark" ? "dark" : "light");
  const [mode, setMode] = useState<Mode>("gate");
  const [bodyVer, setBodyVer] = useState<"Light" | "Regular">(params.get("body") === "regular" ? "Regular" : "Light");
  const [fullGate, setFullGate] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const gateRef = useRef<HTMLDivElement>(null);

  // Simulate "reader has scrolled to halfway": bring the gate into view on load.
  const centreGate = () => {
    const cont = scrollRef.current;
    const gate = gateRef.current;
    if (!cont || !gate) return;
    const top = gate.getBoundingClientRect().top - cont.getBoundingClientRect().top + cont.scrollTop;
    cont.scrollTo({ top: Math.max(0, top - cont.clientHeight * 0.44) });
  };
  useEffect(() => {
    const id = window.setTimeout(centreGate, 80);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const continueMini = () => {
    setMode("mini");
    window.setTimeout(centreGate, 60);
  };
  const chooseFull = () => {
    setMode("full");
    setFullGate(true);
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const progress = mode === "gate" ? 51 : mode === "mini" ? 100 : 12;
  const progressLabel = mode === "gate" ? "Halfway" : mode === "mini" ? "Finished" : "Full story";

  return (
    <div className="gate-root" data-theme={theme} data-body={bodyVer.toLowerCase()}>
      <img className="gate-amb" src={cover} alt="" aria-hidden="true" />
      <div className="gate-veil" aria-hidden="true" />

      <header className="gate-head">
        <button
          type="button"
          className="gate-icon-btn glass"
          aria-label="Back"
          onClick={() => window.history.back()}
        >
          {BackIcon}
        </button>
        <div className="gate-ver-toggle glass" role="group" aria-label="Body font weight (test)">
          {(["Light", "Regular"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={bodyVer === v} onClick={() => setBodyVer(v)}>{v}</button>
          ))}
        </div>
        <button
          type="button"
          className="gate-icon-btn glass"
          aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
        >
          {theme === "light" ? MoonIcon : SunIcon}
        </button>
      </header>

      <div className="gate-scroll" ref={scrollRef}>
        <article className="gate-col">
          <p className="gate-kicker">Maren Solberg</p>
          <h1 className="gate-title">Still Water Cabin</h1>

          <div className="gate-progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Reading progress">
            <span style={{ width: `${progress}%` }} />
          </div>
          <div className="gate-progress-meta">
            <span>{progressLabel}</span>
            {mode !== "full" && <span>3 min read</span>}
          </div>

          {mode === "full" ? (
            <>
              <div className="gate-body revealed">
                {FULL_OPENING.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {fullGate ? (
                <div className="gate-wrap" ref={gateRef}>
                  <div className="gate-blurred" aria-hidden="true">
                    <div className="gate-body">
                      {FULL_NEXT.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                  </div>
                  <div className="gate-actions">
                    <button type="button" className="gate-btn secondary glass" onClick={() => setFullGate(false)}>
                      Continue reading
                    </button>
                  </div>
                </div>
              ) : (
                <div className="gate-body revealed">
                  {FULL_NEXT.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                  <p className="gate-end" aria-hidden="true">· · ·</p>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="gate-body">
                {MINI_PARAS.slice(0, GATE_AT).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              {mode === "gate" ? (
                <div className="gate-wrap" ref={gateRef}>
                  <div className="gate-blurred" aria-hidden="true">
                    <div className="gate-body">
                      {MINI_PARAS.slice(GATE_AT).map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                  </div>
                  <div className="gate-actions">
                    <p className="gate-teaser">Are you enjoying the story? <span className="gate-teaser-nowrap">Would you like to…</span></p>
                    <div className="gate-btns">
                      <button type="button" className="gate-btn primary" onClick={continueMini}>
                        Continue 3 min read
                      </button>
                      <button type="button" className="gate-btn secondary glass" onClick={chooseFull}>
                        Read the full story
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="gate-body revealed">
                  {MINI_PARAS.slice(GATE_AT).map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                  <p className="gate-end" aria-hidden="true">· · ·</p>
                </div>
              )}
            </>
          )}
        </article>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <GateTest />
  </StrictMode>,
);
