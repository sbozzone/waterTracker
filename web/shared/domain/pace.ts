/**
 * The "pace line": how much the user *should* have consumed by now.
 *
 * The target is intentionally FRONT-LOADED. Instead of a linear ramp from the
 * day's start to the cutoff, we apply a concave easing so more intake is
 * expected earlier:
 *
 *     paceShape(f, bias) = 1 - (1 - f)^k,  where k = 1 + 2*bias
 *
 * With bias = 0.65, k ≈ 2.3, so by the MIDPOINT of the hydration window
 * (f = 0.5) the target is ~0.80 of the goal — i.e. the app nudges users to be
 * roughly 80% done by midday. Being above this curve means "winning the day
 * early", which is exactly the behaviour we want to reinforce.
 */

import type { HydrationState, PaceStatus } from './types';
import { clamp, minutesSinceMidnight } from './time';
import { consumedMl } from './progress';

/** Fraction of the active hydration window elapsed, in [0, 1]. */
export function windowFraction(state: HydrationState): number {
  const { startMinutes, cutoffMinutes } = state.settings;
  const span = cutoffMinutes - startMinutes;
  if (span <= 0) {
    return 1;
  }
  const tNow = minutesSinceMidnight(state.now);
  return clamp((tNow - startMinutes) / span, 0, 1);
}

/** Concave front-loading curve. f, bias in [0,1]; returns [0,1]. */
export function paceShape(fraction: number, bias: number): number {
  const f = clamp(fraction, 0, 1);
  const k = 1 + 2 * clamp(bias, 0, 1);
  return 1 - Math.pow(1 - f, k);
}

/** Target consumed ml at the current moment per the front-loaded curve. */
export function expectedConsumedMl(state: HydrationState): number {
  const f = windowFraction(state);
  return state.settings.goalMl * paceShape(f, state.settings.frontLoadBias);
}

/** Signed difference: positive = ahead of pace, negative = behind. */
export function paceDeltaMl(state: HydrationState): number {
  return consumedMl(state.log) - expectedConsumedMl(state);
}

/**
 * Tolerance band (ml) within which the user counts as "on track" — the larger
 * of half a default vessel or 5% of the goal, so a single drink of slack is
 * never treated as falling behind.
 */
export function paceToleranceMl(state: HydrationState): number {
  return Math.max(
    state.settings.defaultVessel.volumeMl / 2,
    state.settings.goalMl * 0.05,
  );
}

export function paceStatus(state: HydrationState): PaceStatus {
  // Once the goal is met, the user is unambiguously ahead.
  if (consumedMl(state.log) >= state.settings.goalMl) {
    return 'ahead';
  }
  const delta = paceDeltaMl(state);
  const tol = paceToleranceMl(state);
  if (delta > tol) {
    return 'ahead';
  }
  if (delta < -tol) {
    return 'behind';
  }
  return 'on';
}
