'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DailyLog, DrinkEntry, HydrationState, Settings } from '@/domain/types';
import { dayKey, isNewDay } from '@/domain/time';
import { consumedMl, progressFraction, remainingMl } from '@/domain/progress';
import { expectedConsumedMl, paceDeltaMl, paceStatus } from '@/domain/pace';
import { computeReminderPlan } from '@/domain/reminders';
import { DEFAULT_SETTINGS } from '@/data/defaults';
import { storage } from './storage';
import { scheduleNext } from './notifications';

const HISTORY_LIMIT = 30;

function emptyLog(now: number, s: Settings): DailyLog {
  return { dayKey: dayKey(now), entries: [], goalMl: s.goalMl, cutoffMinutes: s.cutoffMinutes };
}

let seq = 0;
const makeEntry = (volumeMl: number, at: number): DrinkEntry => {
  seq += 1;
  return { id: `${at}-${seq}`, volumeMl, at };
};

export function useApp() {
  const [hydrated, setHydrated] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [today, setToday] = useState<DailyLog>(() => emptyLog(Date.now(), DEFAULT_SETTINGS));
  const [now, setNow] = useState(() => Date.now());
  const wasMet = useRef(false);
  const [celebrate, setCelebrate] = useState(false);

  // Hydrate from storage + daily rollover on mount.
  useEffect(() => {
    const t = Date.now();
    // Spread defaults first so settings persisted before a new field existed
    // (e.g. showSplash) are backfilled rather than left undefined.
    const s: Settings = { ...DEFAULT_SETTINGS, ...(storage.getSettings() ?? {}) };
    let log = storage.getToday() ?? emptyLog(t, s);
    if (isNewDay(log.dayKey, t)) {
      const prev = storage.getToday();
      if (prev) storage.setHistory([...storage.getHistory(), prev].slice(-HISTORY_LIMIT));
      log = emptyLog(t, s);
      storage.setToday(log);
    }
    setSettings(s);
    setOnboarded(storage.isOnboarded());
    setToday(log);
    wasMet.current = consumedMl(log) >= s.goalMl;
    setHydrated(true);
  }, []);

  // Ticking clock.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  const state: HydrationState = useMemo(() => ({ now, log: today, settings }), [now, today, settings]);

  const derived = useMemo(() => {
    const consumed = consumedMl(today);
    return {
      consumed,
      remaining: remainingMl(state),
      expected: expectedConsumedMl(state),
      fraction: progressFraction(state),
      paceDelta: paceDeltaMl(state),
      status: paceStatus(state),
      plan: computeReminderPlan(state),
    };
  }, [state, today]);

  // Reschedule the next web reminder whenever the plan changes.
  useEffect(() => {
    if (!hydrated) return;
    scheduleNext(derived.plan, derived.status, () => setNow(Date.now()));
  }, [hydrated, derived.plan, derived.status]);

  // Celebration on goal crossing.
  useEffect(() => {
    const met = derived.consumed >= settings.goalMl;
    if (met && !wasMet.current) setCelebrate(true);
    wasMet.current = met;
  }, [derived.consumed, settings.goalMl]);

  const logDrink = useCallback((volumeMl: number) => {
    setToday(prev => {
      const next = { ...prev, entries: [...prev.entries, makeEntry(volumeMl, Date.now())] };
      storage.setToday(next);
      return next;
    });
  }, []);

  const undoLast = useCallback(() => {
    setToday(prev => {
      if (prev.entries.length === 0) return prev;
      const next = { ...prev, entries: prev.entries.slice(0, -1) };
      storage.setToday(next);
      return next;
    });
  }, []);

  const removeEntry = useCallback((id: string) => {
    setToday(prev => {
      const next = { ...prev, entries: prev.entries.filter(e => e.id !== id) };
      storage.setToday(next);
      return next;
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings(prev => {
      const s = { ...prev, ...patch };
      storage.setSettings(s);
      setToday(t => {
        const nt = { ...t, goalMl: s.goalMl, cutoffMinutes: s.cutoffMinutes };
        storage.setToday(nt);
        return nt;
      });
      return s;
    });
  }, []);

  const completeOnboarding = useCallback((s: Settings) => {
    const log = emptyLog(Date.now(), s);
    storage.setSettings(s);
    storage.setToday(log);
    storage.setOnboarded();
    setSettings(s);
    setToday(log);
    setOnboarded(true);
  }, []);

  return {
    hydrated,
    onboarded,
    settings,
    today,
    now,
    derived,
    celebrate,
    dismissCelebration: () => setCelebrate(false),
    logDrink,
    undoLast,
    removeEntry,
    updateSettings,
    completeOnboarding,
  };
}
