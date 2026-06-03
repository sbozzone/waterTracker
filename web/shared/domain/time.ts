/**
 * Local-time helpers. These wrap date math so the rest of the domain works in
 * "minutes from local midnight" and 'YYYY-MM-DD' day keys.
 */

import { format, startOfDay } from 'date-fns';

/** Local calendar day key, 'YYYY-MM-DD'. */
export function dayKey(epochMs: number): string {
  return format(new Date(epochMs), 'yyyy-MM-dd');
}

/** Minutes elapsed since local midnight, 0..1439 (with seconds as fraction). */
export function minutesSinceMidnight(epochMs: number): number {
  const d = new Date(epochMs);
  return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
}

/** Epoch ms for a given minute-of-day on the same local day as `epochMs`. */
export function epochAtMinutes(epochMs: number, minutes: number): number {
  const base = startOfDay(new Date(epochMs)).getTime();
  return base + Math.round(minutes * 60_000);
}

/** True when `nowMs` falls on a different local day than `prevKey`. */
export function isNewDay(prevKey: string, nowMs: number): boolean {
  return prevKey !== dayKey(nowMs);
}

/** Clamp a number into [lo, hi]. */
export function clamp(value: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, value));
}

/** Format a minute-of-day as 'h:mm AM/PM'. */
export function formatMinuteOfDay(minutes: number): string {
  const total = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(total / 60);
  const m = total % 60;
  const period = h24 < 12 ? 'AM' : 'PM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}
