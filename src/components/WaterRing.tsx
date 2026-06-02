import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { colors, typography } from '@/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Props {
  /** Actual progress 0..1. */
  fraction: number;
  /** Where the pace line says the user should be, 0..1. */
  paceFraction: number;
  size?: number;
  strokeWidth?: number;
  centerLabel: string;
  centerSub: string;
  color?: string;
}

/**
 * Circular progress ring. The solid arc is the user's actual progress; a small
 * tick on the track marks the front-loaded pace target, so it's immediately
 * clear whether you're ahead of or behind where you "should" be.
 */
export function WaterRing({
  fraction,
  paceFraction,
  size = 240,
  strokeWidth = 18,
  centerLabel,
  centerSub,
  color = colors.primary,
}: Props) {
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(Math.min(1, Math.max(0, fraction)), {
      duration: 700,
    });
  }, [fraction, progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));

  // Position of the pace tick around the circle.
  const paceAngle = 2 * Math.PI * Math.min(1, Math.max(0, paceFraction));
  const cx = size / 2;
  const cy = size / 2;
  const tickX = cx + r * Math.sin(paceAngle);
  const tickY = cy - r * Math.cos(paceAngle);

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <G rotation={0} origin={`${cx}, ${cy}`}>
          <Circle
            cx={cx}
            cy={cy}
            r={r}
            stroke={colors.ring}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <AnimatedCircle
            cx={cx}
            cy={cy}
            r={r}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            animatedProps={animatedProps}
            // start at 12 o'clock
            transform={`rotate(-90 ${cx} ${cy})`}
          />
          <Circle
            cx={tickX}
            cy={tickY}
            r={strokeWidth / 2 + 2}
            fill={colors.white}
            stroke={colors.behind}
            strokeWidth={3}
          />
        </G>
      </Svg>
      <View style={styles.center} pointerEvents="none">
        <Text style={styles.label}>{centerLabel}</Text>
        <Text style={styles.sub}>{centerSub}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { ...typography.display, color: colors.textHi },
  sub: { ...typography.caption, color: colors.textLo, marginTop: 4 },
});
