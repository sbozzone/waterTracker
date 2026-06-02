/**
 * Goal completion detection.
 */

import type { DailyLog, HydrationState } from './types';
import { consumedMl } from './progress';

export function isGoalMet(state: HydrationState): boolean {
  return consumedMl(state.log) >= state.settings.goalMl;
}

/**
 * True only when the goal threshold is crossed between `prev` and `next` —
 * used to fire the celebration exactly once.
 */
export function justCompleted(prev: DailyLog, next: HydrationState): boolean {
  const wasMet = consumedMl(prev) >= next.settings.goalMl;
  return !wasMet && isGoalMet(next);
}
