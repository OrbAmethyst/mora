import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { STORIES } from "../data/stories";
import type { MoraState, ShelfMode } from "../lib/stamina";
import type { DockView } from "./Dock";
import { PhoneD } from "./PhoneD";
import { DashboardHome, type DashView } from "./DashboardHome";
import { PlaceholderScreen } from "./Screens";
import { ShelfMobile } from "./Shelf";
import { ProfileDesk } from "./ProfileDesk";
import { ProfileSettings } from "./ProfileSettings";
import { PatchNotes } from "./PatchNotes";
import "../styles/phone-d.css";

/* Responsive shell for /home, /shelf, /ritual and /profile:
   desktop (>900px) stays in the dashboard UI (96px rail + centred
   carousel) for all four routes — only the selected rail icon and the
   main column change; mobile (<=900px) keeps the locked Mobile D:
   /home = PhoneD carousel, /shelf = ShelfMobile (same dock + phone shell),
   /ritual = placeholder; /profile = ProfileDesk (Reading Desk,
   standalone); /profile/settings = ProfileSettings sub-page.
   Wiring: theme/active are App-controlled; tapping side cards shuffles;
   front card / Begin opens Detail; on mobile (locked D has no Begin
   button) tapping the CENTRE card opens Detail. */

export interface HomeProps {
  state: MoraState;
  view: DashView;
  active: number;
  setActive: (i: number) => void;
  onOpenDetail: (slug: string) => void;
  onOpenInProgress: () => void;
  /** Bookstore card tap: opens Detail with Back returning to /shelf. */
  onOpenShelfStory: (slug: string) => void;
  onNavigate: (view: DockView) => void;
  onToggleTheme: () => void;
  /** Shelf presentation: "v4" active, "v3" reserved (Profile → Settings later) */
  shelfMode: ShelfMode;
  setState: Dispatch<SetStateAction<MoraState>>;
  /** Gear on the Reading Desk → /profile/settings (history push). */
  onOpenSettings: () => void;
  /** Settings Back: history pop when arrived in-app, else /profile. */
  onBackToProfile: () => void;
  /** Settings > Patch notes → /profile/settings/patch-notes (push). */
  onOpenPatchNotes: () => void;
  /** Patch Notes Back: history pop when arrived in-app, else Settings. */
  onBackToSettings: () => void;
}

export function useIsMobile(): boolean {
  const [mobile, setMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 900px)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px)");
    const fn = (e: MediaQueryListEvent) => setMobile(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return mobile;
}

export function Home(props: HomeProps) {
  const isMobile = useIsMobile();
  if (isMobile) {
    if (props.view === "shelf") {
      return (
        <ShelfMobile
          theme={props.state.theme}
          onToggleTheme={props.onToggleTheme}
          onNavigate={props.onNavigate}
          onOpenInProgress={props.onOpenInProgress}
          onOpenShelfStory={props.onOpenShelfStory}
          shelfMode={props.shelfMode}
        />
      );
    }
    if (props.view === "profile") {
      return (
        <ProfileDesk
          state={props.state}
          onToggleTheme={props.onToggleTheme}
          onNavigate={props.onNavigate}
          onOpenSettings={props.onOpenSettings}
          onOpenInProgress={props.onOpenInProgress}
          onOpenDetail={props.onOpenDetail}
        />
      );
    }
    if (props.view === "profile-settings") {
      return (
        <ProfileSettings
          state={props.state}
          setState={props.setState}
          onBack={props.onBackToProfile}
          onToggleTheme={props.onToggleTheme}
          onNavigate={props.onNavigate}
          onOpenPatchNotes={props.onOpenPatchNotes}
        />
      );
    }
    if (props.view === "patch-notes") {
      return (
        <PatchNotes
          state={props.state}
          onBack={props.onBackToSettings}
          onToggleTheme={props.onToggleTheme}
          onNavigate={props.onNavigate}
        />
      );
    }
    if (props.view !== "home") {
      return (
        <PlaceholderScreen
          tab="ritual"
          theme={props.state.theme}
          img={STORIES[props.active].ambImg}
          onNavigate={props.onNavigate}
          onToggleTheme={props.onToggleTheme}
        />
      );
    }
    return (
      <div className="mobile-root">
        <div className="mobile-frame">
          <PhoneD
            stories={STORIES}
            theme={props.state.theme}
            onToggleTheme={props.onToggleTheme}
            active={props.active}
            setActive={props.setActive}
            onOpenDetail={props.onOpenDetail}
            onNavigate={props.onNavigate}
          />
        </div>
      </div>
    );
  }
  return <DashboardHome {...props} />;
}
