import { consumedMl, progressFraction, remainingMl } from '@/domain/progress';
import { entry, makeState } from './factories';

describe('progress', () => {
  it('sums consumed volume', () => {
    const s = makeState({ nowHour: 12, entries: [entry(250, 8), entry(500, 10)] });
    expect(consumedMl(s.log)).toBe(750);
  });

  it('floors remaining at 0 when over goal', () => {
    const s = makeState({ nowHour: 12, entries: [entry(2500, 8)], settings: { goalMl: 2000 } });
    expect(remainingMl(s)).toBe(0);
  });

  it('reports remaining correctly under goal', () => {
    const s = makeState({ nowHour: 12, entries: [entry(750, 8)], settings: { goalMl: 2000 } });
    expect(remainingMl(s)).toBe(1250);
  });

  it('clamps fraction to [0, 1]', () => {
    const over = makeState({ nowHour: 12, entries: [entry(3000, 8)], settings: { goalMl: 2000 } });
    expect(progressFraction(over)).toBe(1);
    const none = makeState({ nowHour: 12, settings: { goalMl: 2000 } });
    expect(progressFraction(none)).toBe(0);
  });
});
