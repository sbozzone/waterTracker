// Web persistence via localStorage, mirroring the native AsyncStorage shapes.
import type { DailyLog, Settings } from '@/domain/types';

const KEYS = {
  settings: '@waterTracker/settings',
  onboarded: '@waterTracker/onboarded',
  today: '@waterTracker/today',
  history: '@waterTracker/history',
  tipState: '@waterTracker/tipState',
} as const;

function get<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function set(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / private mode — ignore */
  }
}

export const storage = {
  getSettings: () => get<Settings>(KEYS.settings),
  setSettings: (s: Settings) => set(KEYS.settings, s),
  isOnboarded: () =>
    typeof window !== 'undefined' &&
    window.localStorage.getItem(KEYS.onboarded) === 'true',
  setOnboarded: () =>
    typeof window !== 'undefined' &&
    window.localStorage.setItem(KEYS.onboarded, 'true'),
  getToday: () => get<DailyLog>(KEYS.today),
  setToday: (log: DailyLog) => set(KEYS.today, log),
  getHistory: () => get<DailyLog[]>(KEYS.history) ?? [],
  setHistory: (logs: DailyLog[]) => set(KEYS.history, logs),
  getTipState: () => get<{ recent: number[] }>(KEYS.tipState) ?? { recent: [] },
  setTipState: (s: { recent: number[] }) => set(KEYS.tipState, s),
};
