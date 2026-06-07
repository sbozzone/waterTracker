/**
 * History summaries: turn archived daily logs into chart-ready, per-day
 * intake-vs-goal figures. Pure functions — no storage or clock access here.
 */

import type { DailyLog } from './types';
import { consumedMl } from './progress';

export interface DaySummary {
  /** Local calendar day, 'YYYY-MM-DD'. */
  dayKey: string;
  /** Total ml consumed that day. */
  consumedMl: number;
  /** Goal snapshot for that day, in ml. */
  goalMl: number;
  /** consumed / goal; can exceed 1 on days the goal was beaten. */
  fraction: number;
  /** Whether the goal was reached that day. */
  goalMet: boolean;
}

/** Collapse a single archived log into its intake-vs-goal summary. */
export function summarizeDay(log: DailyLog): DaySummary {
  const consumed = consumedMl(log);
  const goal = log.goalMl;
  return {
    dayKey: log.dayKey,
    consumedMl: consumed,
    goalMl: goal,
    fraction: goal > 0 ? consumed / goal : 0,
    goalMet: goal > 0 && consumed >= goal,
  };
}

/**
 * Combine archived logs with the in-progress day so the chart can show a live
 * trailing bar for today. Today replaces any archived entry sharing its dayKey
 * (defensive — rollover should already prevent overlap).
 */
export function mergeToday(
  history: DailyLog[],
  today: DailyLog | null | undefined,
): DailyLog[] {
  if (!today) {
    return history;
  }
  return [...history.filter(log => log.dayKey !== today.dayKey), today];
}

/**
 * Build chart-ready summaries from archived logs: sorted oldest→newest by day
 * and limited to the most recent `days`.
 */
export function recentSummaries(history: DailyLog[], days: number): DaySummary[] {
  return [...history]
    .sort((a, b) => a.dayKey.localeCompare(b.dayKey))
    .slice(-Math.max(0, days))
    .map(summarizeDay);
}

export interface HistoryStats {
  /** Number of days in the window. */
  dayCount: number;
  /** Days the goal was met. */
  goalsMet: number;
  /** Mean fraction of goal across the window, 0 when empty. */
  averageFraction: number;
  /** Mean ml consumed per day, 0 when empty. */
  averageConsumedMl: number;
}

/** Aggregate stats over a set of day summaries. */
export function summarizeWindow(summaries: DaySummary[]): HistoryStats {
  const dayCount = summaries.length;
  if (dayCount === 0) {
    return { dayCount: 0, goalsMet: 0, averageFraction: 0, averageConsumedMl: 0 };
  }
  const goalsMet = summaries.filter(s => s.goalMet).length;
  const totalFraction = summaries.reduce((sum, s) => sum + s.fraction, 0);
  const totalConsumed = summaries.reduce((sum, s) => sum + s.consumedMl, 0);
  return {
    dayCount,
    goalsMet,
    averageFraction: totalFraction / dayCount,
    averageConsumedMl: totalConsumed / dayCount,
  };
}
