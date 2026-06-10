import React from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { Ambient } from './Ambient';
import { useTheme } from '@/theme/ThemeContext';

/**
 * Full-bleed ambient backdrop (sky gradient + glows + bubbles + night stars)
 * behind a screen's content. Also drives the status-bar style by phase.
 */
export function ScreenBackground({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={styles.root}>
      <StatusBar barStyle={t.isDark ? 'light-content' : 'dark-content'} />
      <Ambient />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0b1740' },
});
