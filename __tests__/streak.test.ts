import type { DailyLog } from '@/domain/types';
import { bestStreak, currentStreak, previousDayKey } from '@/domain/streak';

function day(dayKey: string, consumedMl: number, goalMl = 2000): DailyLog {
  return {
    dayKey,
    entries: consumedMl > 0 ? [{ id: dayKey, volumeMl: consumedMl, at: 0 }] : [],
    goalMl,
    cutoffMinutes: 19 * 60,
  };
}

describe('previousDayKey', () => {
  it('steps back within a month', () => {
    expect(previousDayKey('2026-06-02')).toBe('2026-06-01');
  });

  it('crosses month and year boundaries', () => {
    expect(previousDayKey('2026-06-01')).toBe('2026-05-31');
    expect(previousDayKey('2026-01-01')).toBe('2025-12-31');
  });
});

describe('currentStreak', () => {
  it('is 0 with no history and an unmet today', () => {
    expect(currentStreak([], day('2026-06-02', 500))).toBe(0);
  });

  it('counts today once its goal is met', () => {
    expect(currentStreak([], day('2026-06-02', 2000))).toBe(1);
  });

  it('counts consecutive met days ending today', () => {
    const history = [day('2026-05-31', 2200), day('2026-06-01', 2100)];
    expect(currentStreak(history, day('2026-06-02', 2000))).toBe(3);
  });

  it('keeps yesterday-ending streak alive while today is pending', () => {
    const history = [day('2026-05-31', 2200), day('2026-06-01', 2100)];
    expect(currentStreak(history, day('2026-06-02', 500))).toBe(2);
  });

  it('breaks on a missed day', () => {
    const history = [
      day('2026-05-30', 2200),
      day('2026-05-31', 900), // missed
      day('2026-06-01', 2100),
    ];
    expect(currentStreak(history, day('2026-06-02', 2000))).toBe(2);
  });

  it('breaks on a gap with no record at all', () => {
    const history = [day('2026-05-30', 2200)]; // nothing for 05-31 or 06-01
    expect(currentStreak(history, day('2026-06-02', 2000))).toBe(1);
  });

  it('crosses a month boundary', () => {
    const history = [day('2026-05-30', 2200), day('2026-05-31', 2100)];
    expect(currentStreak(history, day('2026-06-01', 2000))).toBe(3);
  });
});

describe('bestStreak', () => {
  it('is 0 when no day ever met the goal', () => {
    expect(bestStreak([day('2026-06-01', 100)], day('2026-06-02', 200))).toBe(0);
  });

  it('finds the longest historical run even if the current streak is shorter', () => {
    const history = [
      day('2026-05-25', 2100),
      day('2026-05-26', 2100),
      day('2026-05-27', 2100),
      day('2026-05-28', 400), // break
      day('2026-06-01', 2100),
    ];
    expect(bestStreak(history, day('2026-06-02', 2000))).toBe(3);
    expect(currentStreak(history, day('2026-06-02', 2000))).toBe(2);
  });
});
