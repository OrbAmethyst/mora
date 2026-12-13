import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { LensFilter, Phone } from "./App";
import { SET_A, SET_B } from "./data/stories";

type Pick = "A" | "B" | "C" | "D";

const CONFIG: Record<Pick, { variant: "obsidian" | "horizon" | "horizonGlass" | "d"; stories: typeof SET_A; theme: "dark" | "light"; pill: string }> = {
  A: { variant: "obsidian", stories: SET_A, theme: "dark", pill: "6d streak · 3 min" },
  B: { variant: "horizon", stories: SET_B, theme: "light", pill: "6d · 4m" },
  C: { variant: "horizonGlass", stories: SET_B, theme: "light", pill: "6d · 4m" },
  D: { variant: "d", stories: SET_B, theme: "light", pill: "6d · 4m" },
};

function Mobile() {
  const params = new URLSearchParams(window.location.search);
  const initial = params.get("v");
  const [pick, setPick] = useState<Pick>(
    initial === "B" || initial === "C" || initial === "D" ? initial : "A",
  );
  const clean = params.get("clean") === "1"; // capture mode: no toggle (Figma export)
  const cfg = CONFIG[pick];
  return (
    <div className="mobile-root">
      <LensFilter />
      <div className="mobile-frame">
        {/* A/B/C/D toggle — top-left, replaces the "Daily Curated / Today" block */}
        {!clean && (
          <div className="mobile-toggle" role="group" aria-label="Variant">
            {(["A", "B", "C", "D"] as Pick[]).map((p) => (
              <button key={p} type="button" aria-pressed={pick === p} onClick={() => setPick(p)}>
                {p}
              </button>
            ))}
          </div>
        )}
        <Phone
          key={pick}
          variant={cfg.variant}
          stories={cfg.stories}
          initialTheme={cfg.theme}
          pill={cfg.pill}
          label=""
          hideTitle
        />
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Mobile />
  </StrictMode>,
);
