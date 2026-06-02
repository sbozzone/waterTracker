/**
 * Keeps scheduled OS notifications in sync with the live reminder plan.
 * Reschedules whenever the plan's shape changes (a new log, settings change,
 * day rollover) and whenever the app returns to the foreground.
 */

import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useHydrationStore } from '@/store/useHydrationStore';
import { computeReminderPlan } from '@/domain/reminders';
import { paceStatus } from '@/domain/pace';
import { scheduleReminders } from '@/services/notifications';

export function useReminderScheduler(): void {
  const settings = useHydrationStore(s => s.settings);
  const today = useHydrationStore(s => s.today);
  const rolloverIfNeeded = useHydrationStore(s => s.rolloverIfNeeded);
  const lastKey = useRef<string>('');

  function reschedule() {
    const now = Date.now();
    const state = { now, log: useHydrationStore.getState().today, settings: useHydrationStore.getState().settings };
    const plan = computeReminderPlan(state);
    // Only hit the native layer when the schedule actually changes.
    const key = `${plan.active}:${plan.schedule.join(',')}`;
    if (key === lastKey.current) {
      return;
    }
    lastKey.current = key;
    void scheduleReminders(plan, paceStatus(state));
  }

  // Reschedule on relevant state changes.
  useEffect(() => {
    reschedule();
  }, [today.entries.length, settings]);

  // Reschedule + day-rollover on foreground.
  useEffect(() => {
    const sub = AppState.addEventListener('change', next => {
      if (next === 'active') {
        rolloverIfNeeded();
        reschedule();
      }
    });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
