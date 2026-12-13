import { useEffect, useState } from "react";
import { Detail } from "./components/Detail";
import { Home } from "./components/Home";
import { Reader } from "./components/Reader";
import { PlaceholderScreen } from "./components/Screens";
import { STORIES, getStory } from "./data/stories";
import { loadState, saveState } from "./lib/store";
import type { MoraState } from "./lib/stamina";

/* Mora main — canonical builds per docs/DESIGN_REFERENCE.md:
   Desktop = Variant C, Mobile = Variant D (responsive in Home.tsx).
   Flow: Home → tap card → Detail → Begin/Continue (local progress) →
   Reader (mini → halfway gate → mini end or full story) → Completion.
   No version/weight toggles in main; theme toggle is product UI. */

type View = "home" | "library" | "progress";
interface ReaderReq {
  slug: string;
  version: "mini" | "full";
  returnTo: "detail" | "home";
}

export default function App() {
  const [state, setState] = useState<MoraState>(() => loadState());
  const [view, setView] = useState<View>("home");
  const [detailSlug, setDetailSlug] = useState<string | null>(null);
  const [readerReq, setReaderReq] = useState<ReaderReq | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => saveState(state), [state]);

  // Keep browser chrome / status bar matched to the in-app theme.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", state.theme === "light" ? "#f2f2f7" : "#0a0a0c");
  }, [state.theme]);

  const toggleTheme = () =>
    setState((s) => ({ ...s, theme: s.theme === "light" ? "dark" : "light" }));

  const openDetail = (slug: string) => {
    setDetailSlug(slug);
    setReaderReq(null);
    const idx = STORIES.findIndex((s) => s.slug === slug);
    if (idx >= 0) setActive(idx);
  };

  const beginReader = (slug: string, returnTo: "detail" | "home") =>
    setReaderReq({ slug, version: "mini", returnTo });

  const ambientSlug = readerReq?.slug ?? detailSlug ?? STORIES[active].slug;
  const ambient = getStory(ambientSlug);
  const screen = readerReq ? "reader" : detailSlug ? "detail" : view;

  return (
    <div className="mora-root" data-theme={state.theme} data-screen={screen}>
      {screen !== "home" && (
        <>
          <div key={ambient.slug} className="app-amb" style={{ backgroundImage: `url(${ambient.thumbImg})` }} aria-hidden="true" />
          <div className="app-veil" aria-hidden="true" />
        </>
      )}

      {readerReq ? (
        <Reader
          key={`${readerReq.slug}-${readerReq.version}`}
          story={getStory(readerReq.slug)}
          initialVersion={readerReq.version}
          state={state}
          setState={setState}
          onBack={() => setReaderReq(null)}
          onToggleTheme={toggleTheme}
        />
      ) : detailSlug ? (
        <Detail
          story={getStory(detailSlug)}
          state={state}
          setState={setState}
          onBack={() => setDetailSlug(null)}
          onBegin={(slug) => beginReader(slug, "detail")}
          onToggleTheme={toggleTheme}
        />
      ) : view === "library" ? (
        <PlaceholderScreen tab="shelf" theme={state.theme} img={ambient.thumbImg} onNavigate={setView} onToggleTheme={toggleTheme} />
      ) : view === "progress" ? (
        <PlaceholderScreen tab="ritual" theme={state.theme} img={ambient.thumbImg} onNavigate={setView} onToggleTheme={toggleTheme} />
      ) : (
        <Home
          state={state}
          active={active}
          setActive={setActive}
          onOpenDetail={openDetail}
          onNavigate={setView}
          onToggleTheme={toggleTheme}
        />
      )}
    </div>
  );
}
