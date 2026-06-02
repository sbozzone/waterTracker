module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['./jest.setup.ts'],
  // Only *.test.ts(x) are test files, so shared fixtures can live in __tests__.
  testMatch: ['**/__tests__/**/*.test.ts?(x)'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  // Domain logic under src/domain is pure and needs no native mocks; component
  // and service tests rely on the mocks registered in jest.setup.ts.
  transformIgnorePatterns: [
    'node_modules/(?!(?:@react-native|react-native|@react-navigation|react-native-.*|@notifee)/)',
  ],
};
