/**
 * Unit conversion + formatting. Internal storage is always ml.
 */

import type { Unit } from './types';

export const ML_PER_OZ = 29.5735;

export function mlToOz(ml: number): number {
  return ml / ML_PER_OZ;
}

export function ozToMl(oz: number): number {
  return oz * ML_PER_OZ;
}

/** Convert ml into the given display unit (rounded to a sensible precision). */
export function toDisplay(ml: number, unit: Unit): number {
  return unit === 'oz' ? Math.round(mlToOz(ml)) : Math.round(ml);
}

/** Format a ml volume for display, e.g. "72 oz" or "2130 ml". */
export function formatVolume(ml: number, unit: Unit): string {
  return `${toDisplay(ml, unit)} ${unit}`;
}

export const unitLabel = (unit: Unit): string => (unit === 'oz' ? 'oz' : 'ml');

/** Step size (in ml) used by the goal stepper for each unit. */
export const stepMl = (unit: Unit): number => (unit === 'oz' ? ozToMl(8) : 100);
