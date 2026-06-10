/**
 * Animated backdrop behind every screen: a time-of-day sky gradient, two
 * drifting light glows, a slow stream of rising bubbles, and (at night) a field
 * of twinkling stars. Native port of web/components/Ambient.tsx.
 */

import React, { useEffect, useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '@/theme/ThemeContext';

/** Deterministic pseudo-random in [0,1) — matches the web's `rand`. */
function rand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function Glow({
  color,
  size,
  style,
  duration,
  reverse,
  reduceMotion,
}: {
  color: string;
  size: number;
  style: object;
  duration: number;
  reverse?: boolean;
  reduceMotion: boolean;
}) {
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) {
      t.value = 0.5;
      return;
    }
    t.value = withRepeat(
      withTiming(1, { duration, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
    return () => cancelAnimation(t);
  }, [t, duration, reduceMotion]);

  const anim = useAnimatedStyle(() => {
    const dir = reverse ? -1 : 1;
    return {
      transform: [
        { translateX: dir * t.value * 36 },
        { translateY: dir * t.value * 30 },
        { scale: 1 + t.value * 0.15 },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.glow,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
        style,
        anim,
      ]}
    />
  );
}

function Bubble({
  cfg,
  height,
  reduceMotion,
}: {
  cfg: { left: number; size: number; duration: number; delay: number };
  height: number;
  reduceMotion: boolean;
}) {
  const t = useTheme();
  const p = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) {
      p.value = 0;
      return;
    }
    p.value = withRepeat(
      withTiming(1, { duration: cfg.duration, easing: Easing.linear }),
      -1,
      false,
    );
    return () => cancelAnimation(p);
  }, [p, cfg.duration, reduceMotion]);

  const anim = useAnimatedStyle(() => {
    const rise = -(height + 80) * p.value;
    const drift = 24 * p.value;
    const opacity =
      p.value < 0.12 ? p.value / 0.12 * 0.7 : p.value > 0.85 ? (1 - p.value) / 0.15 * 0.4 : 0.5;
    return {
      opacity: reduceMotion ? 0.3 : opacity,
      transform: [{ translateY: rise }, { translateX: drift }],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.bubble,
        {
          left: `${cfg.left}%`,
          width: cfg.size,
          height: cfg.size,
          borderRadius: cfg.size / 2,
          backgroundColor: t.bubble,
        },
        anim,
      ]}
    />
  );
}

function Star({
  cfg,
  reduceMotion,
}: {
  cfg: { left: number; top: number; delay: number };
  reduceMotion: boolean;
}) {
  const o = useSharedValue(0.15);
  useEffect(() => {
    if (reduceMotion) {
      o.value = 0.6;
      return;
    }
    o.value = withRepeat(
      withTiming(0.9, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
    return () => cancelAnimation(o);
  }, [o, reduceMotion]);

  const anim = useAnimatedStyle(() => ({ opacity: o.value }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.star, { left: `${cfg.left}%`, top: `${cfg.top}%` }, anim]}
    />
  );
}

export function Ambient() {
  const t = useTheme();
  const { height } = useWindowDimensions();

  const bubbles = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        left: 4 + rand(i) * 92,
        size: 5 + rand(i + 30) * 14,
        duration: (11 + rand(i + 60) * 14) * 1000,
        delay: rand(i + 90) * 22,
      })),
    [],
  );
  const stars = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        left: rand(i + 7) * 96,
        top: rand(i + 47) * 55,
        delay: rand(i + 87) * 3.6,
      })),
    [],
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={t.sky[0]} />
            <Stop offset="0.45" stopColor={t.sky[1]} />
            <Stop offset="1" stopColor={t.sky[2]} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#sky)" />
      </Svg>

      <Glow
        color={t.glowA}
        size={360}
        duration={16000}
        reduceMotion={t.reduceMotion}
        style={{ top: -120, right: -100 }}
      />
      <Glow
        color={t.glowB}
        size={300}
        duration={20000}
        reverse
        reduceMotion={t.reduceMotion}
        style={{ bottom: -60, left: -120 }}
      />

      <View style={[StyleSheet.absoluteFill, styles.bubbleLayer]}>
        {bubbles.map((b, i) => (
          <Bubble key={i} cfg={b} height={height} reduceMotion={t.reduceMotion} />
        ))}
      </View>

      {t.phase === 'night' &&
        stars.map((s, i) => (
          <Star key={`s${i}`} cfg={s} reduceMotion={t.reduceMotion} />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  glow: {
    position: 'absolute',
    opacity: 0.9,
  },
  bubbleLayer: { overflow: 'hidden' },
  bubble: {
    position: 'absolute',
    bottom: -40,
  },
  star: {
    position: 'absolute',
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#fff',
  },
});
