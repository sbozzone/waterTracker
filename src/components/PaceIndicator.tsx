import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { PaceStatus, Unit } from '@/domain/types';
import { colors, paceColor, radius, spacing, typography } from '@/theme';
import { formatVolume } from '@/domain/units';

interface Props {
  status: PaceStatus;
  deltaMl: number;
  unit: Unit;
}

const LABEL: Record<PaceStatus, string> = {
  ahead: 'Ahead of pace',
  on: 'On track',
  behind: 'Behind pace',
};

export function PaceIndicator({ status, deltaMl, unit }: Props) {
  const tint = paceColor(status);
  const sign = deltaMl >= 0 ? '+' : '−';
  const detail =
    status === 'on'
      ? 'right on your line'
      : `${sign}${formatVolume(Math.abs(deltaMl), unit)} ${
          deltaMl >= 0 ? 'ahead' : 'behind'
        }`;

  return (
    <View style={[styles.pill, { backgroundColor: tint + '22' }]}>
      <View style={[styles.dot, { backgroundColor: tint }]} />
      <Text style={[styles.label, { color: tint }]}>{LABEL[status]}</Text>
      <Text style={styles.detail}>· {detail}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
  },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: spacing.sm },
  label: { ...typography.caption, fontWeight: '700' },
  detail: { ...typography.caption, color: colors.textLo, marginLeft: 6 },
});
