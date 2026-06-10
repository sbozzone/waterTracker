import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius, typography } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';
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
  const t = useTheme();
  const dec = () => onChange(Math.max(min, value - stepMinutes));
  const inc = () => onChange(Math.min(max, value + stepMinutes));
  const btn = { backgroundColor: t.surface, borderColor: t.stroke };
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Earlier"
        onPress={dec}
        style={({ pressed }) => [styles.btn, btn, pressed && styles.pressed]}>
        <Text style={[styles.btnText, { color: t.primaryDk }]}>−</Text>
      </Pressable>
      <Text style={[styles.value, { color: t.textHi }]}>{formatMinuteOfDay(value)}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Later"
        onPress={inc}
        style={({ pressed }) => [styles.btn, btn, pressed && styles.pressed]}>
        <Text style={[styles.btnText, { color: t.primaryDk }]}>+</Text>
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
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { transform: [{ scale: 0.9 }] },
  btnText: { fontSize: 28, fontWeight: '700' },
  value: { ...typography.title, minWidth: 160, textAlign: 'center' },
});
