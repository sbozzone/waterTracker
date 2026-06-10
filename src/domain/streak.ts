/**
 * Goal streaks: consecutive goal-met days, computed from archived daily logs
 * plus the in-progress day. Pure functions — no storage or clock access here.
 */

import type { DailyLog } from './types';
import { summarizeDay } from './history';

/** The 'YYYY-MM-DD' key for the local calendar day before `dayKey`. */
export function previousDayKey(dayKey: string): string {
  const [y, m, d] = dayKey.split('-').map(Number);
  // Noon avoids any DST edge shifting the calendar day.
  const prev = new Date(y, m - 1, d, 12);
  prev.setDate(prev.getDate() - 1);
  const mm = String(prev.getMonth() + 1).padStart(2, '0');
  const dd = String(prev.getDate()).padStart(2, '0');
  return `${prev.getFullYear()}-${mm}-${dd}`;
}

/**
 * Current streak of consecutive goal-met days ending at `today`.
 *
 * Today only extends the streak once its goal is met; an unfinished today is
 * treated as pending and does not break a streak carried in from yesterday.
 */
export function currentStreak(history: DailyLog[], today: DailyLog): number {
  const metByDay = new Map<string, boolean>();
  for (const log of history) {
    metByDay.set(log.dayKey, summarizeDay(log).goalMet);
  }
  metByDay.set(today.dayKey, summarizeDay(today).goalMet);

  let streak = 0;
  let cursor = today.dayKey;
  if (!metByDay.get(cursor)) {
    // Today is still pending — start counting from yesterday.
    cursor = previousDayKey(cursor);
  }
  while (metByDay.get(cursor)) {
    streak += 1;
    cursor = previousDayKey(cursor);
  }
  return streak;
}

/** Longest run of consecutive goal-met days anywhere in the records. */
export function bestStreak(history: DailyLog[], today: DailyLog): number {
  const met = new Set<string>();
  for (const log of [...history, today]) {
    if (summarizeDay(log).goalMet) {
      met.add(log.dayKey);
    }
  }
  let best = 0;
  for (const dayKey of met) {
    if (met.has(previousDayKey(dayKey))) {
      continue; // not the start of a run
    }
    let length = 0;
    let cursor = dayKey;
    while (met.has(cursor)) {
      length += 1;
      const [y, m, d] = cursor.split('-').map(Number);
      const next = new Date(y, m - 1, d, 12);
      next.setDate(next.getDate() + 1);
      const mm = String(next.getMonth() + 1).padStart(2, '0');
      const dd = String(next.getDate()).padStart(2, '0');
      cursor = `${next.getFullYear()}-${mm}-${dd}`;
    }
    best = Math.max(best, length);
  }
  return best;
}
