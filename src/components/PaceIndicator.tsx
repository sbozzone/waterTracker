import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import type { PaceStatus, Unit } from '@/domain/types';
import { paceColor, radius, spacing, typography } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';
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
  const t = useTheme();
  const tint = paceColor(status);
  const sign = deltaMl >= 0 ? '+' : '−';
  const detail =
    status === 'on'
      ? 'right on your line'
      : `${sign}${formatVolume(Math.abs(deltaMl), unit)} ${
          deltaMl >= 0 ? 'ahead' : 'behind'
        }`;

  // Gentle pulsing status dot (web's .pulse-dot).
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (t.reduceMotion) {
      pulse.value = 1;
      return;
    }
    pulse.value = withRepeat(
      withTiming(0.75, { duration: 1100, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
    return () => cancelAnimation(pulse);
  }, [pulse, t.reduceMotion]);
  const dotStyle = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <View style={[styles.pill, { backgroundColor: t.surface, borderColor: t.stroke }]}>
      <Animated.View style={[styles.dot, { backgroundColor: tint }, dotStyle]} />
      <Text style={[styles.label, { color: tint }]}>{LABEL[status]}</Text>
      <Text style={[styles.detail, { color: t.textLo }]}>· {detail}</Text>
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
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: spacing.sm },
  label: { ...typography.caption, fontWeight: '700' },
  detail: { ...typography.caption, marginLeft: 6 },
});
