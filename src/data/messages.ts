/**
 * Encouraging, never guilt-inducing copy. Selected by pace status.
 */

import type { PaceStatus } from '@/domain/types';

const MESSAGES: Record<PaceStatus, string[]> = {
  ahead: [
    "You're ahead of the day — beautifully done! 🌊",
    'Winning the morning. Your evening self thanks you.',
    'Way to front-load — keep that easy momentum.',
  ],
  on: [
    "Right on pace. Smooth and steady. 💧",
    "You're exactly where you want to be.",
    'Nicely balanced — keep the sips coming.',
  ],
  behind: [
    'A quick sip now puts you right back on track.',
    'No worries — one drink closes the gap.',
    "Let's catch up gently. Grab your bottle?",
  ],
};

const REMINDER_BODIES: Record<PaceStatus, string[]> = {
  ahead: ['Optional top-up? You’re already ahead. 🌊', 'Sip if you like — you’re cruising.'],
  on: ['Time for a sip to stay on pace. 💧', 'Quick drink to keep your streak smooth.'],
  behind: ['A drink now helps you front-load the day.', 'Catch-up sip time — you’ve got this. 💪'],
};

function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(Math.floor(seed)) % arr.length];
}

export function encouragingMessage(status: PaceStatus, seed = Date.now()): string {
  return pick(MESSAGES[status], seed);
}

export function reminderBody(status: PaceStatus, seed = Date.now()): string {
  return pick(REMINDER_BODIES[status], seed);
}
