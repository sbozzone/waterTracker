/**
 * Global app state (zustand). Holds settings + today's log and exposes the
 * actions the UI calls. Each mutation persists through to AsyncStorage and is
 * intentionally thin — all calculation lives in src/domain.
 */

import { create } from 'zustand';
import type { DailyLog, DrinkEntry, Settings } from '@/domain/types';
import { dayKey, isNewDay } from '@/domain/time';
import { DEFAULT_SETTINGS } from '@/data/defaults';
import { storage } from '@/services/storage';

const HISTORY_LIMIT = 30;

function emptyLog(now: number, settings: Settings): DailyLog {
  return {
    dayKey: dayKey(now),
    entries: [],
    goalMl: settings.goalMl,
    cutoffMinutes: settings.cutoffMinutes,
  };
}

let entrySeq = 0;
function makeEntry(volumeMl: number, at: number): DrinkEntry {
  entrySeq += 1;
  return { id: `${at}-${entrySeq}`, volumeMl, at };
}

interface HydrationStore {
  hydrated: boolean;
  onboarded: boolean;
  settings: Settings;
  today: DailyLog;

  /** Load persisted state and roll over the day if needed. */
  hydrate: (now?: number) => Promise<void>;
  /** Detect a new local day and archive the old log. Returns true if reset. */
  rolloverIfNeeded: (now?: number) => boolean;
  logDrink: (volumeMl: number, now?: number) => void;
  undoLastDrink: () => void;
  updateSettings: (patch: Partial<Settings>, now?: number) => void;
  completeOnboarding: (settings: Settings, now?: number) => Promise<void>;
}

export const useHydrationStore = create<HydrationStore>((set, get) => ({
  hydrated: false,
  onboarded: false,
  settings: DEFAULT_SETTINGS,
  today: emptyLog(Date.now(), DEFAULT_SETTINGS),

  hydrate: async (now = Date.now()) => {
    const [settings, onboarded, today] = await Promise.all([
      storage.getSettings(),
      storage.isOnboarded(),
      storage.getToday(),
    ]);
    const resolvedSettings = settings ?? DEFAULT_SETTINGS;
    let resolvedToday = today ?? emptyLog(now, resolvedSettings);

    if (isNewDay(resolvedToday.dayKey, now)) {
      if (today) {
        const history = await storage.getHistory();
        history.push(today);
        await storage.setHistory(history.slice(-HISTORY_LIMIT));
      }
      resolvedToday = emptyLog(now, resolvedSettings);
      await storage.setToday(resolvedToday);
    }

    await storage.ensureSchema();
    set({
      hydrated: true,
      onboarded,
      settings: resolvedSettings,
      today: resolvedToday,
    });
  },

  rolloverIfNeeded: (now = Date.now()) => {
    const { today, settings } = get();
    if (!isNewDay(today.dayKey, now)) {
      return false;
    }
    const fresh = emptyLog(now, settings);
    set({ today: fresh });
    void storage.setToday(fresh);
    void (async () => {
      const history = await storage.getHistory();
      history.push(today);
      await storage.setHistory(history.slice(-HISTORY_LIMIT));
    })();
    return true;
  },

  logDrink: (volumeMl, now = Date.now()) => {
    const { today } = get();
    const next: DailyLog = {
      ...today,
      entries: [...today.entries, makeEntry(volumeMl, now)],
    };
    set({ today: next });
    void storage.setToday(next);
  },

  undoLastDrink: () => {
    const { today } = get();
    if (today.entries.length === 0) {
      return;
    }
    const next: DailyLog = { ...today, entries: today.entries.slice(0, -1) };
    set({ today: next });
    void storage.setToday(next);
  },

  updateSettings: (patch, now = Date.now()) => {
    const settings = { ...get().settings, ...patch };
    // Keep today's goal/cutoff snapshot in sync with live settings.
    const today = {
      ...get().today,
      goalMl: settings.goalMl,
      cutoffMinutes: settings.cutoffMinutes,
    };
    set({ settings, today });
    void storage.setSettings(settings);
    void storage.setToday(today);
    void now;
  },

  completeOnboarding: async (settings, now = Date.now()) => {
    const today = emptyLog(now, settings);
    set({ settings, today, onboarded: true });
    await Promise.all([
      storage.setSettings(settings),
      storage.setToday(today),
      storage.setOnboarded(),
    ]);
  },
}));
