import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Unit, Vessel } from '@/domain/types';
import { colors, radius, shadow, spacing, typography } from '@/theme';
import { formatVolume, ozToMl } from '@/domain/units';
import { QUICK_OZ_SIZES } from '@/data/vessels';

interface Props {
  defaultVessel: Vessel;
  unit: Unit;
  onLog: (volumeMl: number) => void;
}

/**
 * Frictionless logging. One big button logs the default vessel; chips below
 * cover other common sizes. Minimum taps to record a drink: one.
 */
export function QuickLogBar({ defaultVessel, unit, onLog }: Props) {
  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Log ${defaultVessel.label}`}
        onPress={() => onLog(defaultVessel.volumeMl)}
        style={({ pressed }) => [styles.primary, pressed && styles.pressed]}>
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
              style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
              <Text style={styles.chipText}>{formatVolume(ml, unit)}</Text>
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
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    ...shadow,
  },
  primaryLabel: { ...typography.title, color: colors.white },
  primarySub: { ...typography.caption, color: colors.white, opacity: 0.9, marginTop: 2 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  chip: {
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.ring,
  },
  chipText: { ...typography.caption, color: colors.primaryDk, fontWeight: '700' },
});
