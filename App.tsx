/**
 * Hydrate Better — front-loaded hydration tracker.
 * @format
 */

import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '@/navigation/RootNavigator';
import { ensureChannel } from '@/services/notifications';
import { colors } from '@/theme';

function App() {
  useEffect(() => {
    // Create the notification channel once at startup (Android).
    void ensureChannel();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bg} />
      <RootNavigator />
    </SafeAreaProvider>
  );
}

export default App;
