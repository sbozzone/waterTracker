'use client';

import { useEffect, useState } from 'react';
import tipsData from '@/data/tips.json';
import { pickTip, pushRecent, type Tip } from '@/domain/tips';
import { storage } from './storage';

const tips = tipsData as Tip[];
const KEEP = Math.min(6, Math.floor(tips.length / 2));

export function useTip() {
  const [recent, setRecent] = useState<number[]>([]);
  const [current, setCurrent] = useState<Tip>(tips[0]);

  useEffect(() => {
    const saved = storage.getTipState();
    const picked = pickTip(tips, saved.recent, Date.now());
    setRecent(pushRecent(saved.recent, picked.index, KEEP));
    setCurrent(picked.tip);
  }, []);

  const next = () => {
    const picked = pickTip(tips, recent, Date.now());
    const nr = pushRecent(recent, picked.index, KEEP);
    setRecent(nr);
    setCurrent(picked.tip);
    storage.setTipState({ recent: nr });
  };

  return { tip: current, next };
}
