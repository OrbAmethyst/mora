import { useLayoutEffect, type ReactNode } from "react";
import type { MoraState } from "../lib/stamina";
import { IconBack, IconHome, IconLeaf, IconLibrary, IconMoon, IconSun } from "./icons";
import type { DockView } from "./Dock";
import mdRaw from "../content/retail-patch-notes.md?raw";
import "../styles/profile-desk.css";
import "../styles/patch-notes.css";

/* Patch Notes — reader-facing release notes (promoted from TEST
   patch-notes, 27 Dec 2026) at /profile/settings/patch-notes, reached
   from Settings > Your data ("Patch notes") via a history push, so
   in-app Back and the browser/phone gesture return to Settings.
   Renders src/content/retail-patch-notes.md directly (?raw import —
   simplified plain-language copy grouped by release date, modelled
   on Overwatch retail patch notes). The technical PATCH_NOTES.md at
   repo root stays the internal version history and is NOT rendered.
   Mobile: standalone page (own ambient/header/dock). Desktop:
   embedded in the dashboard shell (rail stays, profile halo). */

const avatarImg = "/avatar.webp"; /* public path, preloaded in index.html */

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

export function PatchNotes({ state, embedded = false, onBack, onToggleTheme, onNavigate }: {
  state: MoraState;
  embedded?: boolean;
  onBack: () => void;
  onToggleTheme: () => void;
  onNavigate: (view: DockView) => void;
}) {
  const dark = state.theme === "dark";
  const blocks = parseMd(mdRaw);

  /* Open at the top: the previous page's scroll (window on mobile,
     the dashboard's .dash-main on desktop) otherwise carries into
     this page — Settings' Patch notes row sits halfway down. */
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector(".dash-main")?.scrollTo(0, 0);
  }, []);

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
    <div
      className="pd-root"
      data-theme={state.theme}
      data-variant="v2"
      data-shadow={state.cardShadow}
      data-frame={state.avatarFrame}
      data-embedded={embedded}
      data-page="patch-notes"
    >
      {!embedded && (
        <div className="pd-amb" aria-hidden="true">
          <img src={avatarImg} alt="" draggable={false} />
          <span className="pd-amb-veil" />
        </div>
      )}

      <div className="pd-col">
        <header className="pd-head">
          <button
            type="button"
            className="pd-icon-btn pd-glass"
            aria-label="Back to settings"
            onClick={onBack}
          >
            {IconBack}
          </button>
          <button
            type="button"
            className="pd-icon-btn pd-theme-btn pd-glass"
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={dark}
            onClick={onToggleTheme}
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

          <p className="pn-foot">Updated with every release — thanks for reading along.</p>
        </main>
      </div>

      {!embedded && (
        <nav className="pd-dock" aria-label="Primary">
          <div className="pd-dock-inner" role="tablist" aria-label="Primary">
            <button
              type="button"
              role="tab"
              aria-selected={false}
              aria-label="Home"
              className="pd-dock-item pd-dock-circle pd-glass"
              onClick={() => onNavigate("home")}
            >
              {IconHome}
            </button>
            <div className="pd-dock-group pd-glass">
              <button
                type="button"
                role="tab"
                aria-selected={false}
                className="pd-dock-item"
                onClick={() => onNavigate("library")}
              >
                {IconLibrary}Shelf
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={false}
                className="pd-dock-item"
                onClick={() => onNavigate("progress")}
              >
                {IconLeaf}Ritual
              </button>
              <button
                type="button"
                role="tab"
                aria-selected
                aria-label="Profile"
                className="pd-dock-item pd-dock-avatar on"
                onClick={() => onNavigate("profile")}
              >
                <img src={avatarImg} alt="" draggable={false} decoding="async" fetchPriority="high" />
              </button>
            </div>
          </div>
        </nav>
      )}
    </div>
  );
}
