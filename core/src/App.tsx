import { useEffect, useRef, useState } from "react";
import { Detail } from "./components/Detail";
import { Home, useIsMobile } from "./components/Home";
import { Welcome } from "./components/Welcome";
import { Reader } from "./components/Reader";
import { InProgress } from "./components/InProgress";
import type { DockView } from "./components/Dock";
import { STORIES, getStory } from "./data/stories";
import { loadState, saveState } from "./lib/store";
import type { MoraState } from "./lib/stamina";

/* Mora main — per docs/DESIGN_REFERENCE.md:
   / = Welcome; /home = desktop dashboard (rail + carousel) / mobile
   Mobile D layout (responsive in Home.tsx).
   Flow: Welcome → Open → Home → tap card/Begin → Detail →
   Begin/Continue (local progress) → Reader (mini → halfway gate →
   mini end or full story) → Completion. Theme toggle is product UI.

   Routing: real per-screen URLs on the History API so screens are
   shareable/deep-linkable and browser/Android/iOS back pops one screen
   instead of exiting (map updated 15 Dec 2026, local promotion):
     /            Welcome (entry screen; Open -> /home)
     /home        Home — desktop: dashboard; mobile: Mobile D layout
     /shelf       Shelf — the approved V4 Shelf screen on both shells
                  (desktop: inside the dashboard shell; mobile: Mobile D
                  .phone frame + shared dock). The V3 look is selectable
                  in state (shelfMode) from Profile → Settings.
     /ritual      Ritual placeholder — same shell behaviour as /shelf
     /profile     Profile (Reading Desk) — shell behaviour as /shelf
     /profile/settings Settings sub-page (own history entry pushed from
                    the desk gear button, so in-app Back and the
                    browser/Android/iOS gesture both return to /profile)
     /profile/settings/patch-notes Patch Notes sub-page (pushed from
                    Settings > Your data; Back/gesture return to Settings)
     /in-progress In Progress canvas — opened from the Shelf fan hero
                   (the In Progress frame); Back returns to /shelf
     /story/:slug Detail
     /read/:slug  Reader mini        /read/:slug?version=full  Reader full
   In-app navigation pushes entries; the Reader version toggle only
   replaces the current entry (back from either version → Detail).
   Unknown paths/slugs silently replace to `/home`. Carousel flips are
   not navigation and create no entries. */

type Route =
  | { name: "welcome" }
  | { name: "home" }
  | { name: "shelf" }
  | { name: "ritual" }
  | { name: "profile" }
  | { name: "profile-settings" }
  | { name: "patch-notes" }
  | { name: "in-progress" }
  | { name: "detail"; slug: string }
  | { name: "reader"; slug: string; version: "mini" | "full" };

const HOME: Route = { name: "home" };

function parseRoute(pathname: string, search: string): Route | null {
  const p = pathname.replace(/\/+$/, "") || "/";
  if (p === "/") return { name: "welcome" };
  if (p === "/home") return HOME;
  if (p === "/shelf") return { name: "shelf" };
  if (p === "/ritual") return { name: "ritual" };
  if (p === "/profile") return { name: "profile" };
  if (p === "/profile/settings") return { name: "profile-settings" };
  if (p === "/profile/settings/patch-notes") return { name: "patch-notes" };
  if (p === "/in-progress") return { name: "in-progress" };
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
  /* Where Detail's Back button returns to: "/home" normally,
     "/in-progress" from the In Progress canvas, "/shelf" from a
     Bookstore card (so the round trip remembers its origin). */
  const detailReturnRef = useRef("/home");
  /* In-app history depth (pushes minus pops): lets the Settings Back
     button use a real history pop when it arrived via in-app
     navigation, and fall back to /profile on a cold deep link. */
  const navDepthRef = useRef(0);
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
      window.history.replaceState({}, "", "/home");
      setRoute(HOME);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Browser/Android/iOS back & forward: sync screen from the URL.
  useEffect(() => {
    const onPop = () => {
      navDepthRef.current = Math.max(0, navDepthRef.current - 1);
      const r = parseRoute(window.location.pathname, window.location.search);
      if (r === null) {
        window.history.replaceState({}, "", "/home");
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
      route.name === "welcome" ? "Mora — Read a little. Finish something every day."
      : route.name === "home" ? "Mora — Read a little, every day"
      : route.name === "shelf" ? "Shelf — Mora"
      : route.name === "ritual" ? "Ritual — Mora"
      : route.name === "profile" ? "Profile — Mora"
      : route.name === "profile-settings" ? "Settings — Mora"
      : route.name === "patch-notes" ? "Patch Notes — Mora"
      : route.name === "in-progress" ? "In Progress — Mora"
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
      navDepthRef.current += 1;
    }
    applyRoute(parseRoute(new URL(path, window.location.origin).pathname, new URL(path, window.location.origin).search) ?? HOME);
  };

  // Reader version toggle: replace the current entry so back → Detail.
  const replaceReaderVersion = (slug: string, version: "mini" | "full") => {
    const path = version === "full" ? `/read/${slug}?version=full` : `/read/${slug}`;
    window.history.replaceState({}, "", path);
    setRoute({ name: "reader", slug, version });
  };

  /* Sub-page Back (Settings → Profile, Patch Notes → Settings):
     real history pop when we arrived in-app (so the forward stack +
     gesture stay truthful); fallback push on a cold deep link where
     popping would leave the app. */
  const goBackHist = (fallback: string) => {
    if (navDepthRef.current > 0) window.history.back();
    else navigate(fallback);
  };
  const goBackToProfile = () => goBackHist("/profile");
  const goBackToSettings = () => goBackHist("/profile/settings");

  const toggleTheme = () =>
    setState((s) => ({ ...s, theme: s.theme === "light" ? "dark" : "light" }));

  const openDetail = (slug: string) => {
    detailReturnRef.current = "/home";
    navigate(`/story/${slug}`);
  };
  const beginReader = (slug: string) => navigate(`/read/${slug}`);
  const onNavigateDock = (view: DockView) =>
    navigate(
      view === "home" ? "/home"
      : view === "library" ? "/shelf"
      : view === "progress" ? "/ritual"
      : "/profile",
    );

  const ambientSlug =
    route.name === "reader" || route.name === "detail" ? route.slug : STORIES[active].slug;
  const ambient = getStory(ambientSlug);
  const isMobile = useIsMobile();
  const isShellRoute =
    route.name === "home" || route.name === "shelf" ||
    route.name === "ritual" || route.name === "profile" ||
    route.name === "profile-settings" || route.name === "patch-notes";
  // data-screen values feed index.css ambient strengths — keep the
  // legacy shelf/ritual names ("library"/"progress") they key on. On
  // desktop the four shell routes render inside the dashboard (which
  // paints its own ambient), so they share screen="home" and the app
  // ambient/veil layers stay off; mobile placeholders keep the faint
  // library/progress/profile wash.
  const screen =
    route.name === "reader" ? "reader"
    : route.name === "detail" || route.name === "in-progress" ? "detail"
    : isShellRoute && !isMobile ? "home"
    : route.name === "shelf" ? "library"
    : route.name === "ritual" ? "progress"
    : route.name === "profile" || route.name === "profile-settings" || route.name === "patch-notes" ? "profile"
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
          onBack={() => navigate(detailReturnRef.current)}
          onBegin={(slug) => beginReader(slug)}
          onToggleTheme={toggleTheme}
        />
      ) : route.name === "in-progress" ? (
        <InProgress
          state={state}
          setState={setState}
          onBack={() => navigate("/shelf")}
          onToggleTheme={toggleTheme}
          onOpenStory={(slug) => {
            detailReturnRef.current = "/in-progress";
            navigate(`/story/${slug}`);
          }}
        />
      ) : route.name === "welcome" ? (
        <Welcome theme={state.theme} onToggleTheme={toggleTheme} onOpen={() => navigate("/home")} />
      ) : (
        <Home
          state={state}
          view={route.name}
          active={active}
          setActive={setActive}
          onOpenDetail={openDetail}
          onOpenInProgress={() => navigate("/in-progress")}
          onOpenShelfStory={(slug) => {
            detailReturnRef.current = "/shelf";
            try { sessionStorage.setItem("mora-shelf-tab", "bookstore"); } catch { /* private mode */ }
            navigate(`/story/${slug}`);
          }}
          onNavigate={onNavigateDock}
          onToggleTheme={toggleTheme}
          shelfMode={state.shelfMode}
          setState={setState}
          onOpenSettings={() => navigate("/profile/settings")}
          onBackToProfile={goBackToProfile}
          onOpenPatchNotes={() => navigate("/profile/settings/patch-notes")}
          onBackToSettings={goBackToSettings}
        />
      )}
    </div>
  );
}
