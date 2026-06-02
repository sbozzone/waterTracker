import { useMemo } from 'react';
import type { HydrationState, PaceStatus } from '@/domain/types';
import { useHydrationStore } from '@/store/useHydrationStore';
import { useNow } from './useNow';
import { consumedMl, progressFraction, remainingMl } from '@/domain/progress';
import { expectedConsumedMl, paceDeltaMl, paceStatus } from '@/domain/pace';
import { computeReminderPlan } from '@/domain/reminders';

export interface DerivedHydration {
  state: HydrationState;
  consumed: number;
  remaining: number;
  expected: number;
  fraction: number;
  paceDelta: number;
  status: PaceStatus;
  plan: ReturnType<typeof computeReminderPlan>;
}

/** Builds the current HydrationState and all UI-facing derived values. */
export function useHydrationState(): DerivedHydration {
  const settings = useHydrationStore(s => s.settings);
  const log = useHydrationStore(s => s.today);
  const now = useNow();

  return useMemo(() => {
    const state: HydrationState = { now, log, settings };
    return {
      state,
      consumed: consumedMl(log),
      remaining: remainingMl(state),
      expected: expectedConsumedMl(state),
      fraction: progressFraction(state),
      paceDelta: paceDeltaMl(state),
      status: paceStatus(state),
      plan: computeReminderPlan(state),
    };
  }, [now, log, settings]);
}
