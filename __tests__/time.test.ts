import {
  clamp,
  dayKey,
  epochAtMinutes,
  formatMinuteOfDay,
  isNewDay,
  minutesSinceMidnight,
} from '@/domain/time';
import { mlToOz, ozToMl, toDisplay } from '@/domain/units';
import { at } from './factories';

describe('time helpers', () => {
  it('computes a local day key', () => {
    expect(dayKey(at(13, 0))).toBe('2026-06-02');
  });

  it('computes minutes since midnight', () => {
    expect(minutesSinceMidnight(at(13, 30))).toBeCloseTo(13 * 60 + 30);
  });

  it('round-trips epochAtMinutes', () => {
    const e = epochAtMinutes(at(13, 0), 19 * 60);
    expect(minutesSinceMidnight(e)).toBeCloseTo(19 * 60);
    expect(dayKey(e)).toBe('2026-06-02');
  });

  it('detects a new day', () => {
    expect(isNewDay('2026-06-01', at(13, 0))).toBe(true);
    expect(isNewDay('2026-06-02', at(13, 0))).toBe(false);
  });

  it('clamps values', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(99, 0, 10)).toBe(10);
  });

  it('formats minute-of-day', () => {
    expect(formatMinuteOfDay(0)).toBe('12:00 AM');
    expect(formatMinuteOfDay(13 * 60 + 5)).toBe('1:05 PM');
    expect(formatMinuteOfDay(19 * 60)).toBe('7:00 PM');
  });
});

describe('units', () => {
  it('converts oz <-> ml', () => {
    expect(ozToMl(1)).toBeCloseTo(29.5735);
    expect(mlToOz(29.5735)).toBeCloseTo(1);
  });

  it('rounds for display', () => {
    expect(toDisplay(ozToMl(72), 'oz')).toBe(72);
    expect(toDisplay(2130, 'ml')).toBe(2130);
  });
});
