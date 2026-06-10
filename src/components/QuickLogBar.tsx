import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { Unit, Vessel } from '@/domain/types';
import { radius, spacing, typography } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';
import { formatVolume, ozToMl } from '@/domain/units';
import { QUICK_OZ_SIZES } from '@/data/vessels';

interface Props {
  defaultVessel: Vessel;
  unit: Unit;
  onLog: (volumeMl: number) => void;
}

/**
 * Frictionless logging. One big glass button logs the default vessel; frosted
 * chips below cover other common sizes. Minimum taps to record a drink: one.
 */
export function QuickLogBar({ defaultVessel, unit, onLog }: Props) {
  const t = useTheme();
  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Log ${defaultVessel.label}`}
        onPress={() => onLog(defaultVessel.volumeMl)}
        style={({ pressed }) => [styles.primary, pressed && styles.pressed]}>
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
          <Defs>
            <LinearGradient id="qlGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#4fc0f8" />
              <Stop offset="0.55" stopColor={t.brand.primary} />
              <Stop offset="1" stopColor={t.brand.waterDeep} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" rx={radius.lg} fill="url(#qlGrad)" />
        </Svg>
        <Text style={styles.primaryLabel}>+ {defaultVessel.label}</Text>
        <Text style={styles.primarySub}>
          {formatVolume(defaultVessel.volumeMl, unit)}
        </Text>
      </Pressable>

      <View style={styles.chips}>
        {QUICK_OZ_SIZES.map(oz => {
          const ml = Math.round(ozToMl(oz));
          return (
            <Pressable
              key={oz}
              accessibilityRole="button"
              onPress={() => onLog(ml)}
              style={({ pressed }) => [
                styles.chip,
                { backgroundColor: t.surface, borderColor: t.stroke },
                pressed && styles.chipPressed,
              ]}>
              <Text style={[styles.chipText, { color: t.textOnGlass }]}>
                {formatVolume(ml, unit)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', alignItems: 'center' },
  primary: {
    width: '100%',
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#1668c9',
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  primaryLabel: { ...typography.title, color: '#fff', fontWeight: '800' },
  primarySub: { ...typography.caption, color: '#fff', opacity: 0.9, marginTop: 2 },
  pressed: { transform: [{ scale: 0.97 }] },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  chip: {
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  chipPressed: { transform: [{ scale: 0.9 }] },
  chipText: { ...typography.caption, fontWeight: '800' },
});
