/**
 * Dev-only helper to preview the four time-of-day phases without waiting for the
 * real clock. Returns a mock `now` (epoch ms) for a given phase, or `undefined`
 * to use the live clock. Never used in production paths.
 */

import type { DayPhase } from './phases';

/** A representative local hour for each phase, as epoch ms for "today". */
export function mockNowForPhase(phase: DayPhase): number {
  const hour = { dawn: 7, day: 13, dusk: 19, night: 23 }[phase];
  const d = new Date();
  d.setHours(hour, 0, 0, 0);
  return d.getTime();
}

/**
 * Set `__DEV_PHASE__` (e.g. via the debugger or a temporary edit) to one of
 * 'dawn' | 'day' | 'dusk' | 'night' to lock the ambient palette while testing.
 */
export function devNowOverride(): number | undefined {
  if (!__DEV__) {
    return undefined;
  }
  const g = globalThis as { __DEV_PHASE__?: DayPhase };
  return g.__DEV_PHASE__ ? mockNowForPhase(g.__DEV_PHASE__) : undefined;
}
