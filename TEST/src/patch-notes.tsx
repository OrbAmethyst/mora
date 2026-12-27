import { StrictMode, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "./profile-desk.css";
import "./patch-notes.css";
import avatarImg from "./assets/avatar.webp";
import coverBoats from "./assets/cover5.webp";
import mdRaw from "../../core/src/content/retail-patch-notes.md?raw";

/* TEST ONLY — Patch Notes page preview (27 Dec 2026), reached from
   Settings > Your data ("Patch notes") on the Reading Desk page.
   Renders core/src/content/retail-patch-notes.md directly (?raw
   import — the simplified, reader-facing copy modelled on Overwatch
   retail patch notes: dated releases, plain category sections). The
   technical PATCH_NOTES.md stays the internal version history and is
   NOT rendered here. Chrome follows the desk pattern: floating Back
   (returns to Settings) + theme circle, Paper Boats ambient, Mora
   dock (Profile selected). Core route: /profile/settings/patch-notes
   (promoted 27 Dec); this TEST page remains the preview. */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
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
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M4 20V7a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0 2-2z" /><path d="M4 20a2 2 0 0 1 2-2h13" /><path d="M8 9h7" /></svg>
);
const IconLeaf = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M5 19C5 10 12 4 20 4c0 8-6 15-15 15z" /><path d="M5 19c3-6 7-9.5 11-11" /></svg>
);

type Block =
  | { type: "section"; title: string }
  | { type: "subhead"; text: string }
  | { type: "bullet"; text: string }
  | { type: "para"; text: string };

function parseMd(raw: string): Block[] {
  const blocks: Block[] = [];
  for (const line of raw.split("\n")) {
    const t = line.trim();
    if (!t) continue;
    if (t.startsWith("# ")) continue; // page supplies its own title
    if (t.startsWith("## ")) {
      blocks.push({ type: "section", title: t.slice(3) });
      continue;
    }
    if (t.startsWith("### ")) {
      blocks.push({ type: "subhead", text: t.slice(4) });
      continue;
    }
    if (t.startsWith("- ")) {
      blocks.push({ type: "bullet", text: t.slice(2) });
      continue;
    }
    const last = blocks[blocks.length - 1];
    if (/^\s/.test(line) && last?.type === "bullet") {
      last.text += " " + t; // wrapped bullet continuation
    } else if (last?.type === "para") {
      last.text += " " + t;
    } else {
      blocks.push({ type: "para", text: t });
    }
  }
  return blocks;
}

function renderInline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={i}>{part.slice(1, -1)}</code>;
    }
    return <span key={i}>{part}</span>;
  });
}

function go(page: string) {
  window.location.href = page;
}

function PatchNotesPage() {
  const [theme, setTheme] = useState<"light" | "dark">(
    () => (new URLSearchParams(window.location.search).get("theme") === "dark" ? "dark" : "light"),
  );
  const dark = theme === "dark";
  const blocks = parseMd(mdRaw);

  // Group bullets/paras under their section heading for panel rendering.
  type Item = Extract<Block, { type: "bullet" | "para" | "subhead" }>;
  const sections: { title: string | null; items: Item[] }[] = [];
  for (const b of blocks) {
    if (b.type === "section") sections.push({ title: b.title, items: [] });
    else {
      if (!sections.length) sections.push({ title: null, items: [] });
      sections[sections.length - 1].items.push(b);
    }
  }

  return (
    <div className="pd-root" data-theme={theme}>
      <div className="pd-amb" aria-hidden="true">
        <img src={coverBoats} alt="" draggable={false} />
        <span className="pd-amb-veil" />
      </div>

      <div className="pd-col">
        <header className="pd-head">
          <button
            type="button"
            className="pd-icon-btn pd-glass"
            aria-label="Back to settings"
            onClick={() => go("./profile-desk.html?view=settings")}
          >
            {IconBack}
          </button>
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

        <main className="pd-main">
          <h1 className="pn-title">Patch Notes</h1>

          {sections.map((sec, si) =>
            sec.title === null ? (
              <div key={si} className="pn-intro">
                {sec.items.map((b, bi) => (
                  <p key={bi} className="pn-para">{b.type === "para" ? renderInline(b.text) : null}</p>
                ))}
              </div>
            ) : (
              <section key={si} className="pn-panel pd-glass" aria-label={sec.title}>
                <h2 className="pn-section-title">{sec.title}</h2>
                <ul className="pn-list">
                  {sec.items.map((b, bi) =>
                    b.type === "subhead" ? (
                      <li key={bi} className="pn-subhead-li"><h3 className="pn-subhead">{renderInline(b.text)}</h3></li>
                    ) : b.type === "bullet" ? (
                      <li key={bi}>{renderInline(b.text)}</li>
                    ) : (
                      <li key={bi} className="pn-para-li">{renderInline(b.text)}</li>
                    ),
                  )}
                </ul>
              </section>
            ),
          )}

          <p className="pn-foot">Rendered from retail-patch-notes.md · TEST preview — the plain-language edition for readers; the technical history stays in our notebooks.</p>
        </main>
      </div>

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
    <PatchNotesPage />
  </StrictMode>,
);
