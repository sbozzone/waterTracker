/**
 * Notifee adapter. Translates a domain ReminderPlan into scheduled local
 * notifications, cancelling any previous water reminders first so state stays
 * consistent on every reschedule.
 */

import notifee, {
  AndroidImportance,
  TimestampTrigger,
  TriggerType,
} from '@notifee/react-native';
import type { PaceStatus, ReminderPlan } from '@/domain/types';
import { reminderBody } from '@/data/messages';

const CHANNEL_ID = 'water-reminders';
const ID_PREFIX = 'water-reminder-';

let channelReady = false;

export async function ensureChannel(): Promise<void> {
  if (channelReady) {
    return;
  }
  await notifee.createChannel({
    id: CHANNEL_ID,
    name: 'Hydration reminders',
    importance: AndroidImportance.DEFAULT, // gentle, not alarming
  });
  channelReady = true;
}

async function cancelAll(): Promise<void> {
  const ids = await notifee.getTriggerNotificationIds();
  const ours = ids.filter(id => id.startsWith(ID_PREFIX));
  if (ours.length > 0) {
    await notifee.cancelTriggerNotifications(ours);
  }
}

/**
 * Reschedule all water reminders to match `plan`. Cancels existing ones, then
 * creates a timestamp trigger for each scheduled epoch (already capped + bound
 * to before the cutoff by the domain layer).
 */
export async function scheduleReminders(
  plan: ReminderPlan,
  status: PaceStatus,
): Promise<void> {
  await ensureChannel();
  await cancelAll();

  if (!plan.active) {
    return;
  }

  await Promise.all(
    plan.schedule.map((timestamp, i) => {
      const trigger: TimestampTrigger = {
        type: TriggerType.TIMESTAMP,
        timestamp,
        alarmManager: { allowWhileIdle: true },
      };
      return notifee.createTriggerNotification(
        {
          id: `${ID_PREFIX}${i}`,
          title: 'Time to hydrate 💧',
          body: reminderBody(status, timestamp),
          android: { channelId: CHANNEL_ID, pressAction: { id: 'default' } },
        },
        trigger,
      );
    }),
  );
}

export async function cancelReminders(): Promise<void> {
  await cancelAll();
}
