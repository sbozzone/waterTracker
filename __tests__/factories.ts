/** Shared test fixtures (not a test file — see jest.config testMatch). */

import type { DailyLog, DrinkEntry, HydrationState, Settings } from '@/domain/types';
import { DEFAULT_SETTINGS } from '@/data/defaults';

/** Epoch ms for a given local hour:minute on 2026-06-02. */
export function at(hour: number, minute = 0): number {
  return new Date(2026, 5, 2, hour, minute, 0, 0).getTime();
}

export function makeSettings(patch: Partial<Settings> = {}): Settings {
  return { ...DEFAULT_SETTINGS, goalMl: 2000, ...patch };
}

export function entry(volumeMl: number, hour = 8, minute = 0): DrinkEntry {
  return { id: `${hour}:${minute}`, volumeMl, at: at(hour, minute) };
}

export function makeLog(entries: DrinkEntry[], settings: Settings): DailyLog {
  return {
    dayKey: '2026-06-02',
    entries,
    goalMl: settings.goalMl,
    cutoffMinutes: settings.cutoffMinutes,
  };
}

export function makeState(opts: {
  nowHour: number;
  nowMinute?: number;
  entries?: DrinkEntry[];
  settings?: Partial<Settings>;
}): HydrationState {
  const settings = makeSettings(opts.settings);
  const entries = opts.entries ?? [];
  return {
    now: at(opts.nowHour, opts.nowMinute ?? 0),
    log: makeLog(entries, settings),
    settings,
  };
}
