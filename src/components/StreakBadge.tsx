import React, { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { GlassPill } from './glass';
import { FlameIcon } from './Icons';
import { useTheme } from '@/theme/ThemeContext';

/** Streak badge: a glass pill with a gently flickering flame, ported from web. */
export function StreakBadge({
  streak,
  goalMet,
  style,
}: {
  streak: number;
  goalMet: boolean;
  style?: object;
}) {
  const t = useTheme();
  const flick = useSharedValue(0);

  useEffect(() => {
    if (t.reduceMotion) {
      flick.value = 0;
      return;
    }
    flick.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 800, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
    );
    return () => cancelAnimation(flick);
  }, [flick, t.reduceMotion]);

  const flame = useAnimatedStyle(() => ({
    transform: [
      { scale: 1 + flick.value * 0.12 },
      { rotate: `${-2 + flick.value * 4}deg` },
    ],
  }));

  if (streak <= 0) {
    return null;
  }

  return (
    <GlassPill style={[styles.pill, style]}>
      <Animated.View style={flame}>
        <FlameIcon size={15} color="#ff9f43" />
      </Animated.View>
      <Text style={[styles.text, { color: t.textOnGlass }]}>
        {streak}-day streak{goalMet ? '' : ' — finish today to keep it'}
      </Text>
    </GlassPill>
  );
}

const styles = StyleSheet.create({
  pill: { paddingVertical: 5, paddingHorizontal: 12 },
  text: { fontSize: 12.5, fontWeight: '700' },
});
