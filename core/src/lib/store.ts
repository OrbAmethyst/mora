import { createState, type MoraState } from "./stamina";

const KEY = "mora-v1";

export function loadState(): MoraState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return createState(2);
    const parsed = JSON.parse(raw) as MoraState;
    // Fill any fields added by newer versions so old saves never crash.
    return { ...createState(2), ...parsed };
  } catch {
    return createState(2);
  }
}

export function saveState(state: MoraState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full/blocked: app keeps working in-memory for this session.
  }
}

export function todayISO(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function shiftDays(iso: string, delta: number): string {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + delta);
  return todayISO(d);
}
