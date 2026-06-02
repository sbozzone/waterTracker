import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, typography } from '@/theme';
import { formatMinuteOfDay } from '@/domain/time';

interface Props {
  /** Minute-of-day value. */
  value: number;
  onChange: (next: number) => void;
  stepMinutes?: number;
  min?: number;
  max?: number;
}

/** Lightweight, dependency-free time adjuster in fixed increments. */
export function TimePicker({
  value,
  onChange,
  stepMinutes = 30,
  min = 12 * 60,
  max = 23 * 60 + 30,
}: Props) {
  const dec = () => onChange(Math.max(min, value - stepMinutes));
  const inc = () => onChange(Math.min(max, value + stepMinutes));
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Earlier"
        onPress={dec}
        style={({ pressed }) => [styles.btn, pressed && styles.pressed]}>
        <Text style={styles.btnText}>−</Text>
      </Pressable>
      <Text style={styles.value}>{formatMinuteOfDay(value)}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Later"
        onPress={inc}
        style={({ pressed }) => [styles.btn, pressed && styles.pressed]}>
        <Text style={styles.btnText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  btn: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  btnText: { fontSize: 28, color: colors.primaryDk, fontWeight: '700' },
  value: { ...typography.title, color: colors.textHi, minWidth: 160, textAlign: 'center' },
});
