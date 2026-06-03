import type { Vessel } from '@/domain/types';
import { ozToMl } from '@/domain/units';

/** Preset vessels (volumes defined in oz, stored as ml). */
export const VESSEL_PRESETS: Vessel[] = [
  { id: 'cup', label: 'Cup', volumeMl: Math.round(ozToMl(8)) },
  { id: 'tumbler', label: 'Tumbler', volumeMl: Math.round(ozToMl(12)) },
  { id: 'bottle', label: 'Bottle', volumeMl: Math.round(ozToMl(17)) },
];

export const DEFAULT_VESSEL: Vessel =
  VESSEL_PRESETS.find(v => v.id === 'bottle') ?? VESSEL_PRESETS[0];

/** Quick-log chip sizes offered on the Home screen, in oz. */
export const QUICK_OZ_SIZES = [8, 12, 17, 24];
