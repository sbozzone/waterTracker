/**
 * Rotating hydration tips. Picks an index that hasn't been shown recently so
 * content feels varied; deterministic given a seed for testability.
 */

export interface Tip {
  title: string;
  body: string;
}

/**
 * Choose the next tip index, avoiding the `recent` indices until the pool is
 * exhausted. `seed` makes the choice deterministic (pass e.g. Date.now()).
 */
export function nextTipIndex(
  total: number,
  recent: number[],
  seed: number,
): number {
  if (total <= 0) {
    return 0;
  }
  if (total === 1) {
    return 0;
  }
  // Candidates not shown recently. If everything is "recent", reset the pool
  // (but still avoid immediately repeating the single most-recent one).
  let candidates = [];
  for (let i = 0; i < total; i++) {
    if (!recent.includes(i)) {
      candidates.push(i);
    }
  }
  if (candidates.length === 0) {
    const last = recent.length > 0 ? recent[recent.length - 1] : -1;
    candidates = [];
    for (let i = 0; i < total; i++) {
      if (i !== last) {
        candidates.push(i);
      }
    }
  }
  const idx = Math.abs(Math.floor(seed)) % candidates.length;
  return candidates[idx];
}

/** Keep the most recent `keep` indices (used to size the avoid-window). */
export function pushRecent(recent: number[], index: number, keep: number): number[] {
  const next = [...recent, index];
  return next.slice(Math.max(0, next.length - keep));
}

export function pickTip(
  tips: Tip[],
  recent: number[],
  seed: number,
): { tip: Tip; index: number } {
  const index = nextTipIndex(tips.length, recent, seed);
  return { tip: tips[index], index };
}
