import {
  mergeToday,
  recentSummaries,
  summarizeDay,
  summarizeWindow,
} from '@/domain/history';
import type { DailyLog } from '@/domain/types';

function log(dayKey: string, volumes: number[], goalMl = 2000): DailyLog {
  return {
    dayKey,
    goalMl,
    cutoffMinutes: 19 * 60,
    entries: volumes.map((v, i) => ({ id: `${dayKey}-${i}`, volumeMl: v, at: 0 })),
  };
}

describe('summarizeDay', () => {
  it('sums intake and computes fraction against the day goal', () => {
    const s = summarizeDay(log('2026-06-01', [500, 750], 2000));
    expect(s.consumedMl).toBe(1250);
    expect(s.goalMl).toBe(2000);
    expect(s.fraction).toBeCloseTo(0.625);
    expect(s.goalMet).toBe(false);
  });

  it('flags goalMet when consumed reaches the goal', () => {
    const s = summarizeDay(log('2026-06-01', [2000], 2000));
    expect(s.goalMet).toBe(true);
    expect(s.fraction).toBe(1);
  });

  it('allows fraction above 1 when the goal is beaten', () => {
    const s = summarizeDay(log('2026-06-01', [3000], 2000));
    expect(s.fraction).toBeCloseTo(1.5);
    expect(s.goalMet).toBe(true);
  });

  it('treats a zero goal as fraction 0 and not met', () => {
    const s = summarizeDay(log('2026-06-01', [500], 0));
    expect(s.fraction).toBe(0);
    expect(s.goalMet).toBe(false);
  });
});

describe('recentSummaries', () => {
  const history = [
    log('2026-06-03', [1000]),
    log('2026-06-01', [2000]),
    log('2026-06-02', [1500]),
  ];

  it('sorts oldest to newest by day key', () => {
    const keys = recentSummaries(history, 7).map(s => s.dayKey);
    expect(keys).toEqual(['2026-06-01', '2026-06-02', '2026-06-03']);
  });

  it('keeps only the most recent N days', () => {
    const keys = recentSummaries(history, 2).map(s => s.dayKey);
    expect(keys).toEqual(['2026-06-02', '2026-06-03']);
  });

  it('does not mutate the input array', () => {
    const input = [...history];
    recentSummaries(input, 7);
    expect(input).toEqual(history);
  });

  it('returns empty for empty history', () => {
    expect(recentSummaries([], 7)).toEqual([]);
  });
});

describe('mergeToday', () => {
  const history = [log('2026-06-01', [2000]), log('2026-06-02', [1500])];

  it('appends today as the trailing entry', () => {
    const merged = mergeToday(history, log('2026-06-03', [500]));
    expect(merged.map(l => l.dayKey)).toEqual([
      '2026-06-01',
      '2026-06-02',
      '2026-06-03',
    ]);
    expect(recentSummaries(merged, 7).at(-1)?.consumedMl).toBe(500);
  });

  it('replaces an archived entry that shares today’s dayKey', () => {
    const today = log('2026-06-02', [1800]);
    const merged = mergeToday(history, today);
    expect(merged.filter(l => l.dayKey === '2026-06-02')).toHaveLength(1);
    expect(merged.find(l => l.dayKey === '2026-06-02')).toBe(today);
  });

  it('returns history unchanged when there is no today', () => {
    expect(mergeToday(history, null)).toEqual(history);
  });
});

describe('summarizeWindow', () => {
  it('returns zeros for an empty window', () => {
    expect(summarizeWindow([])).toEqual({
      dayCount: 0,
      goalsMet: 0,
      averageFraction: 0,
      averageConsumedMl: 0,
    });
  });

  it('aggregates counts and averages', () => {
    const summaries = recentSummaries(
      [
        log('2026-06-01', [2000], 2000), // met, 1.0
        log('2026-06-02', [1000], 2000), // not met, 0.5
      ],
      7,
    );
    const stats = summarizeWindow(summaries);
    expect(stats.dayCount).toBe(2);
    expect(stats.goalsMet).toBe(1);
    expect(stats.averageFraction).toBeCloseTo(0.75);
    expect(stats.averageConsumedMl).toBe(1500);
  });
});
