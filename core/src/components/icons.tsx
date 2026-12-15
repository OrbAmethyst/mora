const ic = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export const IconHome = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4.5 10.8L12 3.8l7.5 7" /><path d="M6 9.5v9.3a1.7 1.7 0 0 0 1.7 1.7h8.6a1.7 1.7 0 0 0 1.7-1.7V9.5" /><path d="M9.8 20.5v-4.9a2.2 2.2 0 0 1 4.4 0v4.9" /></svg>
);
export const IconBack = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M15 5l-7 7 7 7" /></svg>
);
export const IconSun = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
);
export const IconMoon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.5z" /></svg>
);
export const IconBook = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
);
export const IconLibrary = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M4 20V7a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2z" /><path d="M4 20a2 2 0 0 1 2-2h13" /><path d="M8 9h7" /></svg>
);
export const IconLeaf = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M5 19C5 10 12 4 20 4c0 8-6 15-15 15z" /><path d="M5 19c3-6 7-9.5 11-11" /></svg>
);
export const IconCheck = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic} strokeWidth={2.4}><path d="M4 12.5l5 5L20 6.5" /></svg>
);
export const IconTrash = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
);
export const IconUser = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
);
export const IconBookmark = (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...ic}><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
);

export function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}
