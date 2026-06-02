import { useEffect, useState } from 'react';
import tipsData from '@/data/tips.json';
import { pickTip, pushRecent, type Tip } from '@/domain/tips';
import { storage } from '@/services/storage';

const tips = tipsData as Tip[];
const KEEP_RECENT = Math.min(6, Math.floor(tips.length / 2));

/** Provides a tip that rotates (without recent repeats) on each call to next(). */
export function useRotatingTip(): { tip: Tip; next: () => void } {
  const [recent, setRecent] = useState<number[]>([]);
  const [current, setCurrent] = useState(() => pickTip(tips, [], Date.now()));

  useEffect(() => {
    void (async () => {
      const saved = await storage.getTipState();
      const picked = pickTip(tips, saved.recent, Date.now());
      setRecent(pushRecent(saved.recent, picked.index, KEEP_RECENT));
      setCurrent(picked);
    })();
  }, []);

  const next = () => {
    const picked = pickTip(tips, recent, Date.now());
    const nextRecent = pushRecent(recent, picked.index, KEEP_RECENT);
    setRecent(nextRecent);
    setCurrent(picked);
    void storage.setTipState({ recent: nextRecent });
  };

  return { tip: current.tip, next };
}
