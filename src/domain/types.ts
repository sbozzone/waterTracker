/**
 * Core domain types. All volumes are stored internally in MILLILITERS (ml);
 * conversion to the user's display unit happens only at the UI edge.
 */

export type Unit = 'oz' | 'ml';

export type VesselId = 'cup' | 'bottle' | 'tumbler' | 'custom';

export interface Vessel {
  id: VesselId;
  label: string;
  volumeMl: number;
}

export interface Settings {
  /** Daily hydration goal in ml. */
  goalMl: number;
  /** Minutes from local midnight after which reminders stop (e.g. 19*60). */
  cutoffMinutes: number;
  /** Earliest minute-of-day used as the pace-window start (e.g. 7*60). */
  startMinutes: number;
  /** The default one-tap drinking vessel. */
  defaultVessel: Vessel;
  /** Display unit. */
  unit: Unit;
  /** Reminder spacing clamp floor in minutes. */
  minIntervalMin: number;
  /** Reminder spacing clamp ceiling in minutes. */
  maxIntervalMin: number;
  /** Master toggle for reminders. */
  remindersEnabled: boolean;
  /** Play a chime on goal completion. */
  soundEnabled: boolean;
  /** Show the splash screen on launch (dismissed by tapping). */
  showSplash: boolean;
  /**
   * Front-loading strength, 0..1. 0 = linear pacing, higher = more intake
   * expected earlier in the day. Default ~0.65.
   */
  frontLoadBias: number;
}

export interface DrinkEntry {
  id: string;
  volumeMl: number;
  /** Epoch milliseconds when logged. */
  at: number;
}

export interface DailyLog {
  /** Local calendar day, 'YYYY-MM-DD'. */
  dayKey: string;
  entries: DrinkEntry[];
  /** Snapshot of the goal for this day. */
  goalMl: number;
  /** Snapshot of the cutoff for this day. */
  cutoffMinutes: number;
}

export type PaceStatus = 'ahead' | 'on' | 'behind';

/**
 * A complete, self-contained snapshot used by every pure domain function.
 * `now` is injected (never read from the system clock inside domain code) so
 * all calculations are deterministic and unit-testable.
 */
export interface HydrationState {
  now: number;
  log: DailyLog;
  settings: Settings;
}

export type ReminderInactiveReason =
  | 'disabled'
  | 'no-drink'
  | 'past-cutoff'
  | 'goal-met';

export interface ReminderPlan {
  active: boolean;
  reason?: ReminderInactiveReason;
  /** Computed spacing for the next reminder, in minutes. */
  intervalMin: number;
  /** Epoch ms of the next reminder, or null when inactive. */
  nextAt: number | null;
  /** All upcoming reminder epochs up to the cutoff. */
  schedule: number[];
}
