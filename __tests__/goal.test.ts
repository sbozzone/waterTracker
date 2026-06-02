import { isGoalMet, justCompleted } from '@/domain/goal';
import { entry, makeLog, makeSettings, makeState } from './factories';

describe('goal', () => {
  it('treats consumed === goal as met (boundary)', () => {
    const s = makeState({ nowHour: 12, entries: [entry(2000, 8)], settings: { goalMl: 2000 } });
    expect(isGoalMet(s)).toBe(true);
  });

  it('is not met just under goal', () => {
    const s = makeState({ nowHour: 12, entries: [entry(1999, 8)], settings: { goalMl: 2000 } });
    expect(isGoalMet(s)).toBe(false);
  });

  it('justCompleted only fires on the crossing', () => {
    const settings = makeSettings({ goalMl: 2000 });
    const prevUnder = makeLog([entry(1500, 8)], settings);
    const nextMet = makeState({ nowHour: 12, entries: [entry(2000, 8)], settings: { goalMl: 2000 } });
    expect(justCompleted(prevUnder, nextMet)).toBe(true);

    const prevMet = makeLog([entry(2000, 8)], settings);
    expect(justCompleted(prevMet, nextMet)).toBe(false);
  });
});
