/**
 * Hydrate Better — front-loaded hydration tracker.
 * @format
 */

import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '@/navigation/RootNavigator';
import { ensureChannel } from '@/services/notifications';
import { ThemeProvider } from '@/theme/ThemeContext';
import { devNowOverride } from '@/theme/devPhase';

function App() {
  useEffect(() => {
    // Create the notification channel once at startup (Android).
    void ensureChannel();
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider now={devNowOverride()}>
        {/* Bar style adapts to phase inside RootNavigator via useTheme. */}
        <StatusBar translucent backgroundColor="transparent" />
        <RootNavigator />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
