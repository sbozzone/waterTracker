/**
 * Jest setup: mock native modules so component/service tests can run in Node.
 * Pure domain tests (src/domain/*) do not depend on any of these.
 */

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@notifee/react-native', () => ({
  __esModule: true,
  default: {
    requestPermission: jest.fn(async () => ({ authorizationStatus: 1 })),
    createChannel: jest.fn(async () => 'water-reminders'),
    createTriggerNotification: jest.fn(async () => 'id'),
    cancelTriggerNotifications: jest.fn(async () => {}),
    cancelAllNotifications: jest.fn(async () => {}),
    getTriggerNotificationIds: jest.fn(async () => []),
  },
  AndroidImportance: { DEFAULT: 3, HIGH: 4 },
  AuthorizationStatus: { DENIED: 0, AUTHORIZED: 1, PROVISIONAL: 2 },
  TriggerType: { TIMESTAMP: 0, INTERVAL: 1 },
  EventType: { DISMISSED: 0, PRESS: 1 },
}));

jest.mock('react-native-sound-player', () => ({
  __esModule: true,
  default: {
    playSoundFile: jest.fn(),
    playAsset: jest.fn(),
    stop: jest.fn(),
  },
}));

jest.mock('react-native-confetti-cannon', () => 'ConfettiCannon');
