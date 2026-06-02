/**
 * Notification permission handling (iOS + Android 13+).
 */

import notifee, { AuthorizationStatus } from '@notifee/react-native';

export async function requestNotificationPermission(): Promise<boolean> {
  const settings = await notifee.requestPermission();
  return (
    settings.authorizationStatus === AuthorizationStatus.AUTHORIZED ||
    settings.authorizationStatus === AuthorizationStatus.PROVISIONAL
  );
}
