import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { radius, spacing, typography } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';

interface Props {
  label: string;
  onPress: () => void;
  variant?: 'solid' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

/** Glassmorphic primary action. Solid = water gradient pill; ghost = frosted. */
export function PrimaryButton({
  label,
  onPress,
  variant = 'solid',
  disabled,
  loading,
  style,
}: Props) {
  const t = useTheme();
  const solid = variant === 'solid';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        solid ? styles.solid : { backgroundColor: t.surfaceDim, borderColor: t.stroke, borderWidth: StyleSheet.hairlineWidth * 2 },
        (disabled || loading) && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}>
      {solid && (
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
          <Defs>
            <LinearGradient id="btnGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#4fc0f8" />
              <Stop offset="0.55" stopColor={t.brand.primary} />
              <Stop offset="1" stopColor={t.brand.waterDeep} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" rx={28} fill="url(#btnGrad)" />
        </Svg>
      )}
      <View style={styles.inner}>
        {loading ? (
          <ActivityIndicator color={solid ? '#fff' : t.brand.primary} />
        ) : (
          <Text style={[styles.label, { color: solid ? '#fff' : t.textOnGlass }]}>
            {label}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 56,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    overflow: 'hidden',
  },
  solid: {
    shadowColor: '#1668c9',
    shadowOpacity: 0.45,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  inner: { alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.5 },
  pressed: { transform: [{ scale: 0.96 }] },
  label: { ...typography.subtitle, fontWeight: '800' },
});
