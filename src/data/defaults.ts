import type { Settings } from '@/domain/types';
import { ozToMl } from '@/domain/units';
import { DEFAULT_VESSEL } from './vessels';

export const DEFAULT_SETTINGS: Settings = {
  goalMl: Math.round(ozToMl(72)), // ~2130 ml
  cutoffMinutes: 19 * 60, // 7:00 PM
  startMinutes: 7 * 60, // 7:00 AM
  defaultVessel: DEFAULT_VESSEL,
  unit: 'oz',
  minIntervalMin: 30,
  maxIntervalMin: 120,
  remindersEnabled: true,
  soundEnabled: true,
  showSplash: true,
  frontLoadBias: 0.65,
};

/** Goal presets shown during onboarding, in oz. */
export const GOAL_OZ_PRESETS = [64, 72, 80, 100];
