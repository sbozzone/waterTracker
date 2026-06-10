import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';

export interface Segment<T extends string> {
  value: T;
  label: string;
  sub?: string;
}

interface Props<T extends string> {
  segments: Segment<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({
  segments,
  value,
  onChange,
}: Props<T>) {
  const t = useTheme();
  return (
    <View style={[styles.row, { backgroundColor: t.surfaceDim, borderColor: t.stroke }]}>
      {segments.map(seg => {
        const active = seg.value === value;
        return (
          <Pressable
            key={seg.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(seg.value)}
            style={[
              styles.item,
              active && { backgroundColor: t.surfaceStrong },
            ]}>
            <Text
              style={[
                styles.label,
                { color: active ? t.primaryDk : t.textLo },
              ]}>
              {seg.label}
            </Text>
            {seg.sub ? (
              <Text
                style={[
                  styles.sub,
                  { color: active ? t.primaryDk : t.textLo },
                ]}>
                {seg.sub}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  item: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.md - 2,
    alignItems: 'center',
  },
  label: { ...typography.subtitle, fontWeight: '700' },
  sub: { ...typography.caption, marginTop: 2, opacity: 0.85 },
});
