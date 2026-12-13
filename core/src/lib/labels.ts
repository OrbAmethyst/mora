import type { Story } from "../data/stories";
import type { MoraState } from "./stamina";

/** Dynamic primary-CTA label from local mini-read progress (v1: localStorage). */
export function beginLabel(story: Story, state: MoraState): string {
  if (state.finishes[story.slug]) return `Read again · ${story.minutes} min`;
  const p = state.progressById[story.slug] ?? 0;
  if (p > 0.01 && p < 0.99) return `Continue · ${Math.round(p * 100)}%`;
  if (p >= 0.99) return `Read again · ${story.minutes} min`;
  return `Begin ${story.minutes} min read`;
}

export function isShelved(story: Story, state: MoraState): boolean {
  return !state.shelfRemoved[story.slug];
}

export function isLiked(story: Story, state: MoraState): boolean {
  return Boolean(state.likes[story.slug]);
}
