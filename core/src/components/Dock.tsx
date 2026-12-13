import { IconHome, IconLeaf, IconLibrary } from "./icons";

/* Persistent Mobile D dock — promoted from TEST/navbar.html (approved
   13 Dec 2026). Pinned at the phone bottom on Home / Shelf / Ritual; the
   smoked selection follows the active screen. Shelf/Ritual are
   placeholders for now ("coming in the next build"). Styles: phone-d.css
   (.dock-d / .dock-item-d; Today circle keeps its glass frame inactive). */

export type DockTab = "today" | "shelf" | "ritual";
export type DockView = "home" | "library" | "progress";

interface Props {
  active: DockTab;
  onNavigate: (view: DockView) => void;
}

export function DockNav({ active, onNavigate }: Props) {
  return (
    <nav className="dock-wrap" aria-label="Primary">
      <div className="dock-d" role="tablist" aria-label="Primary">
        <button
          type="button"
          role="tab"
          aria-selected={active === "today"}
          aria-label="Home"
          className={`dock-item-d circle-item${active === "today" ? " dock-active" : ""}`}
          onClick={() => onNavigate("home")}
        >
          {IconHome}
        </button>
        <div className="dock-group glass glass-refract">
          <button
            type="button"
            role="tab"
            aria-selected={active === "shelf"}
            className={`dock-item-d${active === "shelf" ? " dock-active" : ""}`}
            onClick={() => onNavigate("library")}
          >
            {IconLibrary}Shelf
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={active === "ritual"}
            className={`dock-item-d${active === "ritual" ? " dock-active" : ""}`}
            onClick={() => onNavigate("progress")}
          >
            {IconLeaf}Ritual
          </button>
        </div>
      </div>
    </nav>
  );
}
