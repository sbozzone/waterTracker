import { nextTipIndex, pickTip, pushRecent, type Tip } from '@/domain/tips';

const tips: Tip[] = Array.from({ length: 6 }, (_, i) => ({
  title: `t${i}`,
  body: `b${i}`,
}));

describe('nextTipIndex', () => {
  it('never returns a recently shown index while the pool has room', () => {
    const recent = [0, 1, 2];
    for (let seed = 0; seed < 20; seed++) {
      const idx = nextTipIndex(tips.length, recent, seed);
      expect(recent).not.toContain(idx);
    }
  });

  it('resets but avoids the immediate last when all are recent', () => {
    const recent = [0, 1, 2, 3, 4, 5];
    const idx = nextTipIndex(tips.length, recent, 3);
    expect(idx).not.toBe(5); // last shown
  });

  it('is deterministic given a seed', () => {
    expect(nextTipIndex(tips.length, [0], 7)).toBe(nextTipIndex(tips.length, [0], 7));
  });

  it('handles a single tip', () => {
    expect(nextTipIndex(1, [], 99)).toBe(0);
  });
});

describe('pushRecent', () => {
  it('keeps only the last N indices', () => {
    let recent: number[] = [];
    [0, 1, 2, 3, 4].forEach(i => {
      recent = pushRecent(recent, i, 3);
    });
    expect(recent).toEqual([2, 3, 4]);
  });
});

describe('pickTip', () => {
  it('rotates through all tips without repeating until exhausted', () => {
    let recent: number[] = [];
    const seen = new Set<number>();
    for (let i = 0; i < tips.length; i++) {
      const { index } = pickTip(tips, recent, i * 13 + 1);
      expect(seen.has(index)).toBe(false);
      seen.add(index);
      recent = pushRecent(recent, index, tips.length);
    }
    expect(seen.size).toBe(tips.length);
  });
});
