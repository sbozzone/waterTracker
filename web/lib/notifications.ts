// Web notifications (best-effort PWA reminders).
//
// Unlike the native app's Notifee triggers, browsers can't reliably fire
// scheduled local notifications in the background. We schedule the NEXT
// reminder with a timer while the app is open (or installed and running), which
// covers the common foreground case. The scheduling math is identical — it
// comes straight from the shared domain `computeReminderPlan`.
import type { PaceStatus, ReminderPlan } from '@/domain/types';
import { reminderBody } from '@/data/messages';

let timer: ReturnType<typeof setTimeout> | null = null;

export async function requestNotificationPermission(): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  const result = await Notification.requestPermission();
  return result === 'granted';
}

function show(body: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  try {
    new Notification('Time to hydrate 💧', { body, icon: '/icon-192.png' });
  } catch {
    /* ignore */
  }
}

/** Schedule (in-tab) the next reminder described by the plan. */
export function scheduleNext(
  plan: ReminderPlan,
  status: PaceStatus,
  onFire?: () => void,
): void {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  if (!plan.active || plan.nextAt == null) return;
  const delay = plan.nextAt - Date.now();
  if (delay <= 0) return;
  // setTimeout caps around ~24.8 days; our reminders are minutes away.
  timer = setTimeout(() => {
    show(reminderBody(status, Date.now()));
    onFire?.();
  }, delay);
}

export function cancelReminders(): void {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
}
