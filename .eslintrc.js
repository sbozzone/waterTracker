module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // `void promise` is used intentionally to mark fire-and-forget async calls.
    'no-void': 'off',
  },
};
