/**
 * Typed AsyncStorage wrappers. Keys are namespaced under '@waterTracker/'.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DailyLog, Settings } from '@/domain/types';

const KEYS = {
  settings: '@waterTracker/settings',
  onboarded: '@waterTracker/onboarded',
  today: '@waterTracker/today',
  history: '@waterTracker/history',
  tipState: '@waterTracker/tipState',
  schemaVersion: '@waterTracker/schemaVersion',
} as const;

export const SCHEMA_VERSION = '1';

async function getJSON<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function setJSON(key: string, value: unknown): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  getSettings: () => getJSON<Settings>(KEYS.settings),
  setSettings: (s: Settings) => setJSON(KEYS.settings, s),

  isOnboarded: async () => (await AsyncStorage.getItem(KEYS.onboarded)) === 'true',
  setOnboarded: () => AsyncStorage.setItem(KEYS.onboarded, 'true'),

  getToday: () => getJSON<DailyLog>(KEYS.today),
  setToday: (log: DailyLog) => setJSON(KEYS.today, log),

  getHistory: async () => (await getJSON<DailyLog[]>(KEYS.history)) ?? [],
  setHistory: (logs: DailyLog[]) => setJSON(KEYS.history, logs),

  getTipState: async () =>
    (await getJSON<{ recent: number[] }>(KEYS.tipState)) ?? { recent: [] },
  setTipState: (state: { recent: number[] }) => setJSON(KEYS.tipState, state),

  ensureSchema: () => AsyncStorage.setItem(KEYS.schemaVersion, SCHEMA_VERSION),
};
