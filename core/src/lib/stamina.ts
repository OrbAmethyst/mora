// Pure stamina / progression logic.
// Kept framework-free on purpose: this is the module that ports 1:1 to Kotlin
// (:shared) for the Android/iOS builds. No DOM, no React, no storage here.

export const STAMINA_LEVELS = [2, 3, 5, 10, 15] as const;
export type StaminaMinutes = (typeof STAMINA_LEVELS)[number];
export type Difficulty = "tooEasy" | "justRight" | "tooHard";

export interface ReadMeta {
  id: string;
  title: string;
  author: string;
  source: string;
  minutes: number;
  difficulty: "gentle" | "steady" | "deep";
  theme: string;
  paragraphs: string[];
}

/** Shelf presentation mode (promoted from TEST shelf-final variants):
 *  "v4" = current build — frameless fan hero + rich tinted glass collection
 *         tiles (light + dark enhanced).
 *  "v3" = reserved inactive mode — frameless fan hero + frameless
 *         collection tiles (covers float on the ambient). Kept in code for
 *         the upcoming Profile → Settings appearance toggle; default "v4".
 *  loadState() spreads over createState() so old saves pick up "v4". */
export type ShelfMode = "v4" | "v3";

/** Profile avatar picture-frame shape (Settings > Picture frame;
 *  Pill = baked default; others are MaterialShapes ports). */
export type AvatarFrame = "pill" | "cookie" | "ghost" | "pixel" | "bun";

/** Card shadow depth, app-wide (Settings > Card shadows): "standard"
 *  (baked default, resolves to the former Medium layers) vs "subtle"
 *  (token shadow only, current approved In Progress values). */
export type CardShadow = "subtle" | "standard";

export interface MoraState {
  onboarded: boolean;
  stamina: StaminaMinutes;
  finishesAtLevel: number;
  /** readId -> ISO date finished */
  finishes: Record<string, string>;
  /** unique ISO dates with at least one finish, ascending */
  daysRead: string[];
  reflections: Record<string, string>;
  difficultyById: Record<string, Difficulty>;
  /** readId -> scroll fraction 0..1 (for Resume), mini version */
  progressById: Record<string, number>;
  /** readId -> scroll fraction 0..1, full-story version */
  progressFullById: Record<string, number>;
  /** storyId -> liked (detail heart) */
  likes: Record<string, boolean>;
  /** storyId -> explicitly removed from shelf (absent = on today's shelf) */
  shelfRemoved: Record<string, boolean>;
  /** storyId -> stopped from In Progress via "Stop reading" (hidden from
   *  the canvas while progress is 0; reappears automatically once the
   *  book is begun again and progress > 0) */
  readingStopped: Record<string, boolean>;
  theme: "light" | "dark";
  textSize: "s" | "m" | "l";
  /** Shelf look: "v4" (active) or "v3" (reserved, not activated yet) */
  shelfMode: ShelfMode;
  /** Profile avatar frame shape (Settings > Picture frame) */
  avatarFrame: AvatarFrame;
  /** Card shadow depth app-wide (Settings > Card shadows) */
  cardShadow: CardShadow;
  /** Daily reminder opt-in (Settings; off by default, no scheduler yet) */
  reminderOn: boolean;
}

export function createState(stamina: StaminaMinutes = 2): MoraState {
  return {
    onboarded: false,
    stamina,
    finishesAtLevel: 0,
    finishes: {},
    daysRead: [],
    reflections: {},
    difficultyById: {},
    progressById: {},
    progressFullById: {},
    likes: {},
    shelfRemoved: {},
    readingStopped: {},
    theme: "light",
    textSize: "m",
    shelfMode: "v4",
    avatarFrame: "pill",
    cardShadow: "standard",
    reminderOn: false,
  };
}

/** Rough reading-time estimate at ~200 wpm (used to sanity-check seed data). */
export function minutesForText(paragraphs: string[]): number {
  const words = paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/**
 * Pick today's read: the longest unfinished read that fits current stamina;
 * if none fits, the shortest unfinished read (never block the user).
 */
export function pickTodaysRead(reads: ReadMeta[], state: MoraState): ReadMeta | null {
  const unfinished = reads.filter((r) => !state.finishes[r.id]);
  if (unfinished.length === 0) return null;
  const fitting = unfinished
    .filter((r) => r.minutes <= state.stamina)
    .sort((a, b) => b.minutes - a.minutes);
  if (fitting.length > 0) return fitting[0];
  return [...unfinished].sort((a, b) => a.minutes - b.minutes)[0];
}

export interface FinishOutcome {
  state: MoraState;
  leveledUp: boolean;
  leveledDown: boolean;
  alreadyFinished: boolean;
}

/**
 * Apply a finish. Rules (deliberately forgiving — no shame, no reset):
 * - 3 finishes at a level (not "too hard") -> level up one step (max 15)
 * - "too hard" -> drop one step (min 2), counter resets
 * - missed days never change anything (freeze, not reset)
 */
export function applyFinish(
  state: MoraState,
  readId: string,
  difficulty: Difficulty,
  reflection: string,
  todayISO: string,
): FinishOutcome {
  const alreadyFinished = Boolean(state.finishes[readId]);
  const next: MoraState = {
    ...state,
    finishes: { ...state.finishes, [readId]: todayISO },
    daysRead: state.daysRead.includes(todayISO)
      ? state.daysRead
      : [...state.daysRead, todayISO].sort(),
    reflections: { ...state.reflections, [readId]: reflection.trim() },
    difficultyById: { ...state.difficultyById, [readId]: difficulty },
    progressById: { ...state.progressById, [readId]: 1 },
  };
  if (alreadyFinished) {
    return { state: next, leveledUp: false, leveledDown: false, alreadyFinished: true };
  }
  const levelIndex = STAMINA_LEVELS.indexOf(state.stamina);
  if (difficulty === "tooHard") {
    const down = Math.max(0, levelIndex - 1);
    return {
      state: { ...next, stamina: STAMINA_LEVELS[down], finishesAtLevel: 0 },
      leveledUp: false,
      leveledDown: down !== levelIndex,
      alreadyFinished: false,
    };
  }
  const count = state.finishesAtLevel + 1;
  if (count >= 3 && levelIndex < STAMINA_LEVELS.length - 1) {
    return {
      state: { ...next, stamina: STAMINA_LEVELS[levelIndex + 1], finishesAtLevel: 0 },
      leveledUp: true,
      leveledDown: false,
      alreadyFinished: false,
    };
  }
  return {
    state: { ...next, finishesAtLevel: count % 3 },
    leveledUp: false,
    leveledDown: false,
    alreadyFinished: false,
  };
}
