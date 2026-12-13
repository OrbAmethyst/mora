import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./desktop-host.css";
import { DesktopA } from "./versions/DesktopA";
import { DesktopB } from "./versions/DesktopB";
import { DesktopC } from "./versions/DesktopC";
import { DesktopD } from "./versions/DesktopD";

/* Desktop version switcher — small toggle top-left for reference versions.
   A = original fuller layout · B = minimal centered · C = split, one screen. */
type Ver = "A" | "B" | "C" | "D";

function Host() {
  const [ver, setVer] = useState<Ver>("C");
  return (
    <div className="ver-host">
      <div className="ver-toggle d-glass" role="group" aria-label="Desktop version">
        {(["A", "B", "C", "D"] as Ver[]).map((v) => (
          <button key={v} type="button" aria-pressed={ver === v} onClick={() => setVer(v)}>{v}</button>
        ))}
      </div>
      <div className="ver-body">
        {ver === "A" && <DesktopA />}
        {ver === "B" && <DesktopB />}
        {ver === "C" && <DesktopC />}
        {ver === "D" && <DesktopD />}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Host />
  </StrictMode>,
);
