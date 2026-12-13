import { StrictMode, useState, type CSSProperties } from "react";
import { createRoot } from "react-dom/client";
import "./rimring.css";
import thumbTimberline from "./assets/thumb-timberline.jpg";
import thumbClay from "./assets/thumb-clay.jpg";
import thumbStill from "./assets/thumb-still.jpg";

/* TEST ONLY — card rim ring A/B (13 Dec 2026, user request).
   Left  = current core cards: flat 1px inset ring rgba(255,255,255,.30)
           dark / .55 light (PhoneD.tsx cardStyle).
   Right = proposed rim ring: masked 1.5px gradient ring (::after with
           mask-composite: exclude, same mechanism as buttons.html rim
           recipe) over the identical glow/drop shadows.
   Same fanned carousel, same artwork, only the edge treatment differs.
   Click a side card in either column to rotate both. NOT wired to core/. */

interface CardStory {
  img: string;
  tag: string;
  minutes: number;
  author: string;
  title: string;
  glow: string;
}

const STORIES: CardStory[] = [
  { img: thumbTimberline, tag: "Featured", minutes: 4, author: "Elena Rostova", title: "First Light on the Timberline", glow: "232,168,108" },
  { img: thumbClay, tag: "Up Next", minutes: 6, author: "Kenji Sato", title: "Patience of Wet Clay", glow: "196,120,84" },
  { img: thumbStill, tag: "Warm-up", minutes: 3, author: "Maren Solberg", title: "Still Water Cabin", glow: "88,138,118" },
];

type Variant = "current" | "rim";
type Theme = "dark" | "light";

function cardStyle(idx: number, active: number, s: CardStory, variant: Variant, theme: Theme): CSSProperties {
  let off = idx - active;
  if (off > 1) off -= STORIES.length;
  if (off < -1) off += STORIES.length;
  const center = off === 0;
  const glowShadow = `0 ${center ? 30 : 16}px ${center ? 64 : 36}px -14px rgba(${s.glow},${center ? ".60" : ".38"}), 0 8px 22px -8px rgba(0,0,0,.30)`;
  const flatRing = theme === "dark" ? "rgba(255,255,255,.30)" : "rgba(255,255,255,.55)";
  return {
    transform: center
      ? "translateX(0) translateY(0) rotate(0deg) scale(1)"
      : `translateX(${off * 118}px) translateY(14px) rotate(${off * 6}deg) scale(.92)`,
    filter: center ? "none" : "brightness(.82)",
    zIndex: center ? 30 : 10,
    boxShadow: variant === "current" ? `inset 0 0 0 1px ${flatRing}, ${glowShadow}` : glowShadow,
  };
}

function Fan({
  variant,
  theme,
  active,
  setActive,
}: {
  variant: Variant;
  theme: Theme;
  active: number;
  setActive: (i: number) => void;
}) {
  const rim = variant === "rim";
  return (
    <section className="rr-col" data-variant={variant}>
      <header className="rr-head">
        <h2>{rim ? "With rim ring · approved → core" : "Current · core today"}</h2>
        <p>{rim ? "masked 1.5px gradient ring (::after)" : "flat 1px inset ring, rgba(255,255,255,.30/.55)"}</p>
      </header>

      <div className="rr-stage">
        <img key={STORIES[active].img} className="rr-halo" src={STORIES[active].img} alt="" aria-hidden="true" />
        <div className="rr-fan">
          {STORIES.map((s, i) => (
            <button
              key={s.title}
              type="button"
              className="rr-card"
              style={cardStyle(i, active, s, variant, theme)}
              aria-label={`${s.title}, ${s.minutes} min read`}
              onClick={() => setActive(i)}
            >
              <img src={s.img} alt="" draggable={false} />
              <span className="rr-card-top">
                <span className="rr-pill">{i === 0 && <span className="rr-dot" />}{s.tag}</span>
                <span className="rr-pill">{s.minutes} min</span>
              </span>
              <span className="rr-card-bottom">
                <span className="rr-author">{s.author}</span>
                <span className="rr-title">{s.title}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function App() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [active, setActive] = useState(2); // Still Water centred, as in the reference screenshot

  return (
    <div className="rr-page" data-theme={theme}>
      <header className="rr-top">
        <div>
          <p className="rr-kicker">TEST · not wired to core</p>
          <h1 className="rr-title">Card rim ring</h1>
        </div>
        <div className="rr-switch" role="group" aria-label="Theme">
          <button type="button" aria-pressed={theme === "dark"} onClick={() => setTheme("dark")}>Dark</button>
          <button type="button" aria-pressed={theme === "light"} onClick={() => setTheme("light")}>Light</button>
        </div>
      </header>

      <div className="rr-grid">
        <Fan variant="current" theme={theme} active={active} setActive={setActive} />
        <Fan variant="rim" theme={theme} active={active} setActive={setActive} />
      </div>

      <footer className="rr-notes">
        <p><b>Left — current:</b> <code>box-shadow: inset 0 0 0 1px rgba(255,255,255,.30)</code> (dark) / <code>.55</code> (light), flat all the way round.</p>
        <p><b>Right — rim ring:</b> <code>::after</code> masked to a 1.5px border ring with a 165deg white gradient — bright at the top edge, easing through the sides, lifting again at the bottom corner. Same glow/drop shadows underneath.</p>
        <p className="rr-dim">Approved 13 Dec 2026 — this ring now ships on the core home cards (desktop + mobile). Click a side card to rotate both carousels. Toggle Light to check the ring over pale artwork.</p>
      </footer>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
