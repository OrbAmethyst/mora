import { useEffect, useState } from "react";
import { Detail } from "./components/Detail";
import { Home } from "./components/Home";
import { Reader } from "./components/Reader";
import { PlaceholderScreen } from "./components/Screens";
import type { DockView } from "./components/Dock";
import { STORIES, getStory } from "./data/stories";
import { loadState, saveState } from "./lib/store";
import type { MoraState } from "./lib/stamina";

/* Mora main — canonical builds per docs/DESIGN_REFERENCE.md:
   Desktop = Variant C, Mobile = Variant D (responsive in Home.tsx).
   Flow: Home → tap card → Detail → Begin/Continue (local progress) →
   Reader (mini → halfway gate → mini end or full story) → Completion.
   No version/weight toggles in main; theme toggle is product UI.

   Routing (13 Dec 2026): real per-screen URLs on the History API so
   screens are shareable/deep-linkable and browser/Android/iOS back
   pops one screen instead of exiting:
     /            Home
     /shelf       Shelf placeholder (mobile dock; renders on desktop too)
     /ritual      Ritual placeholder
     /story/:slug Detail
     /read/:slug  Reader mini        /read/:slug?version=full  Reader full
   In-app navigation pushes entries; the Reader version toggle only
   replaces the current entry (back from either version → Detail).
   Unknown paths/slugs replace to `/` (Home). Carousel flips are not
   navigation and create no entries. */

type Route =
  | { name: "home" }
  | { name: "shelf" }
  | { name: "ritual" }
  | { name: "detail"; slug: string }
  | { name: "reader"; slug: string; version: "mini" | "full" };

const HOME: Route = { name: "home" };

function parseRoute(pathname: string, search: string): Route | null {
  const p = pathname.replace(/\/+$/, "") || "/";
  if (p === "/") return HOME;
  if (p === "/shelf") return { name: "shelf" };
  if (p === "/ritual") return { name: "ritual" };
  const story = p.match(/^\/story\/([^/]+)$/);
  if (story && STORIES.some((s) => s.slug === story[1])) return { name: "detail", slug: story[1] };
  const read = p.match(/^\/read\/([^/]+)$/);
  if (read && STORIES.some((s) => s.slug === read[1])) {
    const version = new URLSearchParams(search).get("version") === "full" ? "full" : "mini";
    return { name: "reader", slug: read[1], version };
  }
  return null;
}

function currentRoute(): Route {
  return parseRoute(window.location.pathname, window.location.search) ?? HOME;
}

export default function App() {
  const [state, setState] = useState<MoraState>(() => loadState());
  const [route, setRoute] = useState<Route>(() => currentRoute());
  const [active, setActive] = useState(() => {
    const r = currentRoute();
    if (r.name === "detail" || r.name === "reader") {
      const idx = STORIES.findIndex((s) => s.slug === r.slug);
      return idx >= 0 ? idx : 0;
    }
    return 0;
  });

  useEffect(() => saveState(state), [state]);

  // Keep browser chrome / status bar matched to the in-app theme.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", state.theme === "light" ? "#f2f2f7" : "#0a0a0c");
  }, [state.theme]);

  // Unknown deep link → Home, replacing the bogus entry (no extra back step).
  useEffect(() => {
    if (parseRoute(window.location.pathname, window.location.search) === null) {
      window.history.replaceState({}, "", "/");
      setRoute(HOME);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Browser/Android/iOS back & forward: sync screen from the URL.
  useEffect(() => {
    const onPop = () => {
      const r = parseRoute(window.location.pathname, window.location.search);
      if (r === null) {
        window.history.replaceState({}, "", "/");
        setRoute(HOME);
        return;
      }
      setRoute(r);
      if (r.name === "detail" || r.name === "reader") {
        const idx = STORIES.findIndex((s) => s.slug === r.slug);
        if (idx >= 0) setActive(idx);
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Per-screen document title (tab strip / share previews).
  useEffect(() => {
    document.title =
      route.name === "home" ? "Mora — Read a little, every day"
      : route.name === "shelf" ? "Shelf — Mora"
      : route.name === "ritual" ? "Ritual — Mora"
      : route.name === "reader" && route.version === "full" ? `${getStory(route.slug).title} (full story) — Mora`
      : `${getStory(route.slug).title} — Mora`;
  }, [route]);

  const applyRoute = (r: Route) => {
    setRoute(r);
    if (r.name === "detail" || r.name === "reader") {
      const idx = STORIES.findIndex((s) => s.slug === r.slug);
      if (idx >= 0) setActive(idx);
    }
  };

  const navigate = (path: string) => {
    if (window.location.pathname + window.location.search !== path) {
      window.history.pushState({}, "", path);
    }
    applyRoute(parseRoute(new URL(path, window.location.origin).pathname, new URL(path, window.location.origin).search) ?? HOME);
  };

  // Reader version toggle: replace the current entry so back → Detail.
  const replaceReaderVersion = (slug: string, version: "mini" | "full") => {
    const path = version === "full" ? `/read/${slug}?version=full` : `/read/${slug}`;
    window.history.replaceState({}, "", path);
    setRoute({ name: "reader", slug, version });
  };

  const toggleTheme = () =>
    setState((s) => ({ ...s, theme: s.theme === "light" ? "dark" : "light" }));

  const openDetail = (slug: string) => navigate(`/story/${slug}`);
  const beginReader = (slug: string) => navigate(`/read/${slug}`);
  const onNavigateDock = (view: DockView) =>
    navigate(view === "home" ? "/" : view === "library" ? "/shelf" : "/ritual");

  const ambientSlug =
    route.name === "reader" || route.name === "detail" ? route.slug : STORIES[active].slug;
  const ambient = getStory(ambientSlug);
  // data-screen values feed index.css ambient strengths — keep the
  // legacy shelf/ritual names ("library"/"progress") they key on.
  const screen =
    route.name === "reader" ? "reader"
    : route.name === "detail" ? "detail"
    : route.name === "shelf" ? "library"
    : route.name === "ritual" ? "progress"
    : "home";

  return (
    <div className="mora-root" data-theme={state.theme} data-screen={screen}>
      {screen !== "home" && (
        <>
          <div key={ambient.slug} className="app-amb" style={{ backgroundImage: `url(${ambient.ambImg})` }} aria-hidden="true" />
          <div className="app-veil" aria-hidden="true" />
        </>
      )}

      {route.name === "reader" ? (
        <Reader
          key={route.slug}
          story={getStory(route.slug)}
          initialVersion={route.version}
          state={state}
          setState={setState}
          onBack={() => navigate(`/story/${route.slug}`)}
          onVersionChange={(v) => replaceReaderVersion(route.slug, v)}
          onToggleTheme={toggleTheme}
        />
      ) : route.name === "detail" ? (
        <Detail
          story={getStory(route.slug)}
          state={state}
          setState={setState}
          onBack={() => navigate("/")}
          onBegin={(slug) => beginReader(slug)}
          onToggleTheme={toggleTheme}
        />
      ) : route.name === "shelf" ? (
        <PlaceholderScreen tab="shelf" theme={state.theme} img={ambient.ambImg} onNavigate={onNavigateDock} onToggleTheme={toggleTheme} />
      ) : route.name === "ritual" ? (
        <PlaceholderScreen tab="ritual" theme={state.theme} img={ambient.ambImg} onNavigate={onNavigateDock} onToggleTheme={toggleTheme} />
      ) : (
        <Home
          state={state}
          active={active}
          setActive={setActive}
          onOpenDetail={openDetail}
          onNavigate={onNavigateDock}
          onToggleTheme={toggleTheme}
        />
      )}
    </div>
  );
}
