import {
  expectedConsumedMl,
  paceDeltaMl,
  paceShape,
  paceStatus,
  windowFraction,
} from '@/domain/pace';
import { entry, makeState } from './factories';

describe('paceShape', () => {
  it('anchors at 0 and 1', () => {
    expect(paceShape(0, 0.65)).toBeCloseTo(0);
    expect(paceShape(1, 0.65)).toBeCloseTo(1);
  });

  it('is linear when bias = 0', () => {
    expect(paceShape(0.5, 0)).toBeCloseTo(0.5);
  });

  it('front-loads with positive bias (>0.7 of goal by midday)', () => {
    expect(paceShape(0.5, 0.65)).toBeGreaterThan(0.7);
  });

  it('higher bias expects more earlier', () => {
    expect(paceShape(0.3, 0.9)).toBeGreaterThan(paceShape(0.3, 0.3));
  });
});

describe('windowFraction', () => {
  it('is 0 before start and 1 at/after cutoff', () => {
    const before = makeState({ nowHour: 6 }); // start 07:00
    expect(windowFraction(before)).toBe(0);
    const after = makeState({ nowHour: 20 }); // cutoff 19:00
    expect(windowFraction(after)).toBe(1);
  });

  it('is ~0.5 at the window midpoint (07:00-19:00 -> 13:00)', () => {
    const mid = makeState({ nowHour: 13 });
    expect(windowFraction(mid)).toBeCloseTo(0.5, 2);
  });
});

describe('expectedConsumedMl', () => {
  it('targets ~80% of goal by midday under default front-load bias', () => {
    const mid = makeState({ nowHour: 13, settings: { goalMl: 2000 } });
    // paceShape(0.5, 0.65) ≈ 0.797 -> ~1594 ml of a 2000 ml goal.
    expect(expectedConsumedMl(mid)).toBeGreaterThan(1550);
    expect(expectedConsumedMl(mid)).toBeLessThan(1700);
  });

  it('is 0 before the window starts and full goal after cutoff', () => {
    expect(expectedConsumedMl(makeState({ nowHour: 6 }))).toBeCloseTo(0);
    expect(expectedConsumedMl(makeState({ nowHour: 20 }))).toBeCloseTo(2000);
  });
});

describe('paceStatus', () => {
  const base = { nowHour: 13, settings: { goalMl: 2000 } } as const;

  it('reports behind when well under the curve', () => {
    const s = makeState({ ...base, entries: [entry(500, 8)] });
    expect(paceStatus(s)).toBe('behind');
    expect(paceDeltaMl(s)).toBeLessThan(0);
  });

  it('reports ahead when over the curve', () => {
    const s = makeState({ ...base, entries: [entry(1950, 8)] });
    expect(paceStatus(s)).toBe('ahead');
  });

  it('reports ahead once the goal is met regardless of time', () => {
    const s = makeState({ nowHour: 9, entries: [entry(2000, 8)], settings: { goalMl: 2000 } });
    expect(paceStatus(s)).toBe('ahead');
  });

  it('is deterministic for a fixed now', () => {
    const mk = () => makeState({ ...base, entries: [entry(500, 8)] });
    expect(paceStatus(mk())).toBe(paceStatus(mk()));
  });
});
