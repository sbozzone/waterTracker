/**
 * Adaptive reminder engine.
 *
 * Reminders only start after the first logged drink and always stop at the
 * cutoff. The spacing between reminders is computed from the remaining volume,
 * the time left before cutoff, the default vessel size, and how the user is
 * tracking against the front-loaded pace line.
 *
 * Two independent mechanisms push intake EARLIER in the day:
 *   1. Window compression — early on (when a large fraction of the goal
 *      remains) we pretend the usable window is shorter than it really is, so
 *      reminders cluster in the morning/early afternoon.
 *   2. Pace correction — if the user is behind the (front-loaded) pace curve,
 *      intervals shrink; if ahead, they grow.
 */

import type { HydrationState, ReminderPlan } from './types';
import { clamp, minutesSinceMidnight } from './time';
import { consumedMl, remainingMl } from './progress';
import { paceDeltaMl } from './pace';

/** Max number of OS-level pending notifications we ever schedule at once. */
export const MAX_SCHEDULED = 8;

/**
 * Compute the spacing (minutes) until the next reminder for the given state.
 * Assumes the state is already known to be "active" (drink logged, before
 * cutoff, goal not met). Always returns a value within the configured clamp.
 */
export function computeIntervalMin(state: HydrationState): number {
  const { settings } = state;
  const tNow = minutesSinceMidnight(state.now);
  const minutesLeft = Math.max(0, settings.cutoffMinutes - tNow);
  const remaining = remainingMl(state);
  const vessel = Math.max(1, settings.defaultVessel.volumeMl);
  const goal = Math.max(1, settings.goalMl);

  const drinksNeeded = Math.max(1, Math.ceil(remaining / vessel));

  // (1) Front-load compression: squeeze the usable window hardest when a large
  // fraction of the goal still remains (i.e. early in the day).
  const remainingFraction = clamp(remaining / goal, 0, 1);
  const effectiveWindow = Math.max(
    settings.minIntervalMin,
    minutesLeft * (1 - settings.frontLoadBias * remainingFraction),
  );

  const raw = effectiveWindow / drinksNeeded;

  // (2) Pace correction: behind -> shorter interval, ahead -> longer.
  const paceFactor = clamp(1 + paceDeltaMl(state) / goal, 0.5, 1.5);
  const adjusted = raw * paceFactor;

  return clamp(adjusted, settings.minIntervalMin, settings.maxIntervalMin);
}

/**
 * Build the full reminder plan: the next reminder and the forward schedule up
 * to the cutoff. The interval is recomputed at each simulated step, so gaps
 * naturally lengthen through the day (front-loaded distribution).
 */
export function computeReminderPlan(state: HydrationState): ReminderPlan {
  const { settings } = state;

  const inactive = (
    reason: ReminderPlan['reason'],
  ): ReminderPlan => ({ active: false, reason, intervalMin: 0, nextAt: null, schedule: [] });

  if (!settings.remindersEnabled) {
    return inactive('disabled');
  }
  if (state.log.entries.length === 0) {
    return inactive('no-drink');
  }
  const tNow = minutesSinceMidnight(state.now);
  if (tNow >= settings.cutoffMinutes) {
    return inactive('past-cutoff');
  }
  if (remainingMl(state) <= 0) {
    return inactive('goal-met');
  }

  const intervalMin = computeIntervalMin(state);
  const cutoffMs =
    state.now - tNow * 60_000 + settings.cutoffMinutes * 60_000;

  const schedule: number[] = [];
  let cursor = state.now;
  let consumed = consumedMl(state.log);
  let interval = intervalMin;

  while (schedule.length < MAX_SCHEDULED) {
    cursor += interval * 60_000;
    if (cursor >= cutoffMs) {
      break;
    }
    schedule.push(cursor);

    // Simulate the user drinking a default vessel at each reminder, then
    // recompute the next interval from that hypothetical future state.
    consumed += settings.defaultVessel.volumeMl;
    if (consumed >= settings.goalMl) {
      break;
    }
    const futureLog = {
      ...state.log,
      entries: [
        ...state.log.entries,
        { id: 'sim', volumeMl: consumed - consumedMl(state.log), at: cursor },
      ],
    };
    interval = computeIntervalMin({ ...state, now: cursor, log: futureLog });
  }

  return {
    active: true,
    intervalMin,
    nextAt: schedule[0] ?? null,
    schedule,
  };
}
