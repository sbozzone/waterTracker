import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius, typography } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';

interface Props {
  value: number;
  onChange: (next: number) => void;
  step: number;
  min?: number;
  max?: number;
  format: (value: number) => string;
}

export function Stepper({ value, onChange, step, min = 0, max = Infinity, format }: Props) {
  const t = useTheme();
  const dec = () => onChange(Math.max(min, value - step));
  const inc = () => onChange(Math.min(max, value + step));
  const btn = { backgroundColor: t.surface, borderColor: t.stroke };
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Decrease"
        onPress={dec}
        style={({ pressed }) => [styles.btn, btn, pressed && styles.pressed]}>
        <Text style={[styles.btnText, { color: t.primaryDk }]}>−</Text>
      </Pressable>
      <Text style={[styles.value, { color: t.textHi }]}>{format(value)}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase"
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
  value: {
    ...typography.display,
    minWidth: 160,
    textAlign: 'center',
  },
});
