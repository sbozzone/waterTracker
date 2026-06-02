import { computeIntervalMin, computeReminderPlan } from '@/domain/reminders';
import { at, entry, makeState } from './factories';

describe('computeReminderPlan — inactive reasons', () => {
  it('is inactive before any drink is logged', () => {
    const plan = computeReminderPlan(makeState({ nowHour: 9 }));
    expect(plan.active).toBe(false);
    expect(plan.reason).toBe('no-drink');
    expect(plan.nextAt).toBeNull();
  });

  it('is inactive after the cutoff', () => {
    const plan = computeReminderPlan(
      makeState({ nowHour: 20, entries: [entry(500, 8)] }),
    );
    expect(plan.reason).toBe('past-cutoff');
  });

  it('is inactive once the goal is met', () => {
    const plan = computeReminderPlan(
      makeState({ nowHour: 12, entries: [entry(2000, 8)], settings: { goalMl: 2000 } }),
    );
    expect(plan.reason).toBe('goal-met');
  });

  it('is inactive when reminders are disabled', () => {
    const plan = computeReminderPlan(
      makeState({ nowHour: 12, entries: [entry(500, 8)], settings: { remindersEnabled: false } }),
    );
    expect(plan.reason).toBe('disabled');
  });
});

describe('computeIntervalMin — adaptivity', () => {
  const settings = { goalMl: 2000, minIntervalMin: 30, maxIntervalMin: 120 } as const;

  it('shrinks the interval when behind (compresses vs a flat split)', () => {
    // Early, barely any consumed: lots remaining, far behind the curve.
    const s = makeState({ nowHour: 9, entries: [entry(250, 8)], settings });
    const interval = computeIntervalMin(s);

    const tNow = 9 * 60;
    const minutesLeft = settings.goalMl ? 19 * 60 - tNow : 0;
    const drinksNeeded = Math.ceil((2000 - 250) / makeState({ nowHour: 9, settings }).settings.defaultVessel.volumeMl);
    const flatSplit = minutesLeft / drinksNeeded;

    expect(interval).toBeLessThan(flatSplit);
    expect(interval).toBeGreaterThanOrEqual(settings.minIntervalMin);
  });

  it('grows the interval when comfortably ahead', () => {
    const behind = computeIntervalMin(
      makeState({ nowHour: 13, entries: [entry(400, 8)], settings }),
    );
    const ahead = computeIntervalMin(
      makeState({ nowHour: 13, entries: [entry(1700, 8)], settings }),
    );
    expect(ahead).toBeGreaterThan(behind);
  });

  it('always respects the clamp bounds', () => {
    const s = makeState({ nowHour: 18, entries: [entry(1900, 8)], settings });
    const interval = computeIntervalMin(s);
    expect(interval).toBeGreaterThanOrEqual(settings.minIntervalMin);
    expect(interval).toBeLessThanOrEqual(settings.maxIntervalMin);
  });
});

describe('computeReminderPlan — schedule shape', () => {
  const settings = { goalMl: 2000 } as const;

  it('produces a strictly increasing schedule, all before cutoff', () => {
    const s = makeState({ nowHour: 9, entries: [entry(300, 8)], settings });
    const plan = computeReminderPlan(s);
    const cutoffMs = at(19, 0);

    expect(plan.active).toBe(true);
    expect(plan.schedule.length).toBeGreaterThan(0);
    for (let i = 1; i < plan.schedule.length; i++) {
      expect(plan.schedule[i]).toBeGreaterThan(plan.schedule[i - 1]);
    }
    plan.schedule.forEach(t => expect(t).toBeLessThan(cutoffMs));
    expect(plan.nextAt).toBe(plan.schedule[0]);
  });

  it('front-loads: gaps are non-decreasing through the day', () => {
    const s = makeState({ nowHour: 9, entries: [entry(300, 8)], settings });
    const { schedule } = computeReminderPlan(s);
    const gaps = schedule.slice(1).map((t, i) => t - schedule[i]);
    for (let i = 1; i < gaps.length; i++) {
      // allow tiny float noise
      expect(gaps[i]).toBeGreaterThanOrEqual(gaps[i - 1] - 1000);
    }
  });

  it('is deterministic for a fixed now', () => {
    const mk = () => computeReminderPlan(makeState({ nowHour: 10, entries: [entry(500, 8)], settings }));
    expect(mk().schedule).toEqual(mk().schedule);
  });
});
