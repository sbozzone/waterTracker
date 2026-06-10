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

/** Starting size for a brand-new custom vessel (20 oz). */
export const CUSTOM_VESSEL_DEFAULT_ML = Math.round(ozToMl(20));

/** Build a custom vessel of the given size. */
export const makeCustomVessel = (volumeMl: number): Vessel => ({
  id: 'custom',
  label: 'Custom',
  volumeMl,
});

/** Quick-log chip sizes offered on the Home screen, in oz. */
export const QUICK_OZ_SIZES = [8, 12, 17, 24];
