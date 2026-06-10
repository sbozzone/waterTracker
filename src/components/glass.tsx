/**
 * Glassmorphic surface primitives. React Native has no first-party backdrop
 * blur, so we emulate frosted glass with a translucent phase-tinted fill, a
 * hairline stroke, and a soft shadow — the same visual language as the web's
 * `.card` / `.glass-pill` / `.icon-btn` classes.
 */

import React from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { radius, spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';

const softShadow = {
  shadowColor: '#083154',
  shadowOpacity: 0.18,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 8 },
  elevation: 4,
};

export function GlassCard({
  children,
  style,
  strong,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Use the more opaque surface (better contrast for dense content). */
  strong?: boolean;
}) {
  const t = useTheme();
  return (
    <View
      style={[
        styles.card,
        softShadow,
        {
          backgroundColor: strong ? t.surfaceStrong : t.surface,
          borderColor: t.stroke,
        },
        style,
      ]}>
      {children}
    </View>
  );
}

export function GlassPill({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: t.surface, borderColor: t.stroke },
        style,
      ]}>
      {children}
    </View>
  );
}

export function IconButton({
  children,
  onPress,
  accessibilityLabel,
  size = 44,
}: {
  children: React.ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
  size?: number;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconBtn,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: t.surface,
          borderColor: t.stroke,
        },
        pressed && styles.pressed,
      ]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg + 2,
    borderWidth: StyleSheet.hairlineWidth * 2,
    padding: spacing.lg,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth * 2,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  iconBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  pressed: { transform: [{ scale: 0.88 }] },
});
