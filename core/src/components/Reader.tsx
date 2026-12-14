import { useEffect, useMemo, useRef, useState } from "react";
import type { Story } from "../data/stories";
import { applyFinish, type Difficulty, type MoraState } from "../lib/stamina";
import { todayISO } from "../lib/store";
import { IconBack, IconCheck, IconMoon, IconSun } from "./icons";

/* Reader — Inter Light 300 body (20px desktop / 19px mobile, 28px leading),
   no weight/size toggles in main. Mini reads stop at ~50% with the inline
   blur gate (no popup, no spoiler): Continue the mini, or read the full
   expanded story. Progress saves locally per version; finishing either
   version records the finish + reflection/difficulty (core completion). */

type Version = "mini" | "full";

interface Props {
  story: Story;
  initialVersion: Version;
  state: MoraState;
  setState: React.Dispatch<React.SetStateAction<MoraState>>;
  onBack: () => void;
  /** URL sync for the version toggle — App replaces (never pushes) the
      /read/:slug entry so browser/native back still lands on Detail. */
  onVersionChange?: (v: Version) => void;
  onToggleTheme: () => void;
}

function words(p: string): number {
  return p.split(/\s+/).filter(Boolean).length;
}

export function Reader({ story, initialVersion, state, setState, onBack, onVersionChange, onToggleTheme }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const gateRef = useRef<HTMLDivElement>(null);
  const saveTimer = useRef<number | undefined>(undefined);
  const [version, setVersion] = useState<Version>(initialVersion);
  const [frac, setFrac] = useState(0);
  const [difficulty, setDifficulty] = useState<Difficulty>("justRight");
  const [reflection, setReflection] = useState(state.reflections[story.slug] ?? "");
  const [finished, setFinished] = useState(false);
  const [atEnd, setAtEnd] = useState(false); // latched once the end of the current version is reached
  const [outcome, setOutcome] = useState("");

  const gateFrac = useMemo(() => {
    const total = story.miniParas.reduce((s, p) => s + words(p), 0);
    const upto = story.miniParas.slice(0, story.gateSharp).reduce((s, p) => s + words(p), 0);
    return total > 0 ? upto / total : 0.5;
  }, [story]);

  const savedMini = state.progressById[story.slug] ?? 0;
  const [gateDismissed, setGateDismissed] = useState(
    initialVersion === "full" || savedMini > gateFrac + 0.02,
  );

  const savedFrac = version === "mini" ? savedMini : (state.progressFullById[story.slug] ?? 0);

  // Resume saved position (local progress).
  useEffect(() => {
    const el = scrollRef.current;
    if (el && savedFrac > 0.01 && savedFrac < 0.99) {
      const id = window.setTimeout(() => {
        el.scrollTop = savedFrac * (el.scrollHeight - el.clientHeight);
      }, 80);
      return () => window.clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version]);

  // Content that fits the viewport (no scrollable overflow) counts as reached-end.
  useEffect(() => {
    const id = window.setTimeout(() => {
      const el = scrollRef.current;
      if (el && el.scrollHeight - el.clientHeight <= 2) setAtEnd(true);
    }, 120);
    return () => window.clearTimeout(id);
  }, [version, gateDismissed]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    const f = max > 0 ? el.scrollTop / max : 0;
    setFrac(f);
    if (max <= 0 || f >= 0.985) setAtEnd(true);
    const toSave = version === "mini" && !gateDismissed ? Math.min(f, gateFrac * 0.98) : f;
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      setState((s) =>
        version === "mini"
          ? (s.progressById[story.slug] === toSave ? s : { ...s, progressById: { ...s.progressById, [story.slug]: toSave } })
          : (s.progressFullById[story.slug] === toSave ? s : { ...s, progressFullById: { ...s.progressFullById, [story.slug]: toSave } }),
      );
    }, 350);
  };

  const centreGate = () => {
    const cont = scrollRef.current;
    const gate = gateRef.current;
    if (!cont || !gate) return;
    const top = gate.getBoundingClientRect().top - cont.getBoundingClientRect().top + cont.scrollTop;
    cont.scrollTo({ top: Math.max(0, top - cont.clientHeight * 0.4) });
  };

  const continueMini = () => {
    setGateDismissed(true);
    setAtEnd(false);
    window.setTimeout(centreGate, 60);
  };

  const switchVersion = (v: Version) => {
    if (v === version) return;
    setVersion(v);
    onVersionChange?.(v);
    setGateDismissed(v === "full" || savedMini > gateFrac + 0.02);
    setFrac(0);
    setFinished(false);
    setAtEnd(false);
    const saved = v === "mini" ? savedMini : (state.progressFullById[story.slug] ?? 0);
    if (saved <= 0.01) {
      window.setTimeout(() => scrollRef.current?.scrollTo({ top: 0 }), 60);
    }
    // saved > 0.01: the [version] resume effect restores that version's place
  };

  const chooseFull = () => switchVersion("full");

  const finish = () => {
    const res = applyFinish(state, story.slug, difficulty, reflection, todayISO());
    setState(
      version === "full"
        ? { ...res.state, progressFullById: { ...res.state.progressFullById, [story.slug]: 1 } }
        : res.state,
    );
    setOutcome(
      res.alreadyFinished
        ? "Saved. This story was already in your library as finished."
        : res.leveledUp
          ? `Level up — your stamina is now ${res.state.stamina} minutes.`
          : res.leveledDown
            ? `Stepping back to ${res.state.stamina} minutes. That is strategy, not failure.`
            : `Finished. ${res.state.finishesAtLevel} of 3 toward ${res.state.stamina >= 15 ? "the top level" : "the next level"}.`,
    );
    setFinished(true);
  };

  const displayFrac = version === "mini" && !gateDismissed ? Math.min(frac, gateFrac) : frac;
  const progressLabel =
    finished ? "Finished" : version === "mini" && !gateDismissed ? "Halfway" : `${Math.round(displayFrac * 100)}%`;
  const theme = state.theme;

  const finishPanel = !finished && !atEnd ? null : finished ? (
    <section className="rd-done glass fade-up" aria-label="Finished">
      <div className="rd-done-check">{IconCheck}</div>
      <h2 className="rd-done-title">Finished.</h2>
      <p className="rd-done-sub">{outcome}</p>
      <button type="button" className="primary-btn rd-done-btn" onClick={onBack}>Back to story</button>
    </section>
  ) : (
    <section className="rd-finish glass" aria-label="Finish this read">
      <h2 className="rd-finish-title">One line to keep</h2>
      <p className="rd-finish-note">Optional. A sentence you want to remember — it saves to Progress.</p>
      <textarea
        value={reflection}
        onChange={(e) => setReflection(e.target.value)}
        placeholder="The line I want to keep…"
        aria-label="Your one-line reflection"
      />
      <p className="rd-finish-q">How was the length?</p>
      <div className="rd-chip-row" role="radiogroup" aria-label="Difficulty">
        {([["tooEasy", "Too easy"], ["justRight", "Just right"], ["tooHard", "Too hard"]] as [Difficulty, string][]).map(([d, label]) => (
          <button
            key={d}
            type="button"
            role="radio"
            aria-checked={difficulty === d}
            className={`rd-chip${difficulty === d ? " selected" : ""}`}
            onClick={() => setDifficulty(d)}
          >
            {label}
          </button>
        ))}
      </div>
      <button type="button" className="primary-btn" onClick={finish}>Finish read</button>
    </section>
  );

  return (
    <div className="rd-root">
      <div className="rd-sr-live" aria-live="polite">
        {finished ? "Finished." : version === "full" ? "Full story" : !gateDismissed ? "Halfway gate reached" : "Continuing the short read"}
      </div>
      <div className="rd-head-amb" style={{ backgroundImage: `url(${story.ambImg})` }} aria-hidden="true" />
      <header className="app-head">
        <button type="button" className="app-icon-btn glass" aria-label="Back" onClick={onBack}>{IconBack}</button>
        <div className="rd-version glass" role="radiogroup" aria-label="Story version">
          <button
            type="button"
            role="radio"
            aria-checked={version === "mini"}
            className={version === "mini" ? "rd-version-on" : ""}
            onClick={() => switchVersion("mini")}
          >
            {story.minutes} min read
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={version === "full"}
            className={version === "full" ? "rd-version-on" : ""}
            onClick={() => switchVersion("full")}
          >
            Full story
          </button>
        </div>
        <button
          type="button"
          className="app-icon-btn glass"
          aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          onClick={onToggleTheme}
        >
          {theme === "light" ? IconMoon : IconSun}
        </button>
      </header>

      <div className="rd-scroll" ref={scrollRef} onScroll={onScroll} tabIndex={0} role="region" aria-label="Story text">
        <article className="rd-col">
          <p className="rd-kicker">{story.author}</p>
          <h1 className="rd-title">{story.title}</h1>
          <div className="rd-progress" role="progressbar" aria-valuenow={Math.round(displayFrac * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Reading progress">
            <span style={{ width: `${Math.round(displayFrac * 100)}%` }} />
          </div>
          <div className="rd-progress-meta">
            <span>{progressLabel}</span>
          </div>

          {version === "full" ? (
            <>
              <div className="rd-body">
                {story.fullParas.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {finishPanel}
            </>
          ) : (
            <>
              <div className="rd-body">
                {story.miniParas.slice(0, story.gateSharp).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              {!gateDismissed ? (
                <div className="rd-gate-wrap" ref={gateRef}>
                  <div className="rd-blurred" aria-hidden="true">
                    <div className="rd-body rd-body-flush">
                      {story.miniParas.slice(story.gateSharp).map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                  </div>
                  <div className="rd-gate-actions">
                    <p className="rd-teaser">
                      Are we enjoying the story?<br /><span className="rd-teaser-nowrap">Would you like to…</span>
                    </p>
                    <div className="rd-gate-btns">
                      <button type="button" className="primary-btn rd-gate-btn" onClick={continueMini}>
                        Continue {story.minutes} min read
                      </button>
                      <button type="button" className="glass rd-gate-btn-secondary" onClick={chooseFull}>
                        Read the full story
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="rd-body rd-body-flush revealed">
                    {story.miniParas.slice(story.gateSharp).map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                  {finishPanel}
                </>
              )}
            </>
          )}
        </article>
      </div>
    </div>
  );
}
