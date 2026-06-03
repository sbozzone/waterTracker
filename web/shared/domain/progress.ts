/**
 * Progress calculations: how much consumed, how much remains, fraction done.
 */

import type { DailyLog, HydrationState } from './types';
import { clamp } from './time';

/** Total ml consumed today. */
export function consumedMl(log: DailyLog): number {
  return log.entries.reduce((sum, e) => sum + e.volumeMl, 0);
}

/** Remaining ml needed to hit the goal, floored at 0. */
export function remainingMl(state: HydrationState): number {
  return Math.max(0, state.settings.goalMl - consumedMl(state.log));
}

/** Progress toward the goal as a fraction in [0, 1]. */
export function progressFraction(state: HydrationState): number {
  if (state.settings.goalMl <= 0) {
    return 0;
  }
  return clamp(consumedMl(state.log) / state.settings.goalMl, 0, 1);
}
