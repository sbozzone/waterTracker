import React, { useEffect, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedProps,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { useTheme } from '@/theme/ThemeContext';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedG = Animated.createAnimatedComponent(G);

interface Props {
  /** Actual progress 0..1. */
  fraction: number;
  /** Where the pace line says the user should be, 0..1. */
  paceFraction: number;
  size?: number;
  centerLabel: string;
  centerSub: string;
  color?: string;
  /** Bump to fire a ripple ping on the orb (e.g. the entry count after a log). */
  pulseKey?: number;
}

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}

/** Repeating sine-ish wave: 2x viewport wide so it can slide -50% and loop. */
function wavePath(width: number, amp: number, wavelength: number, depth: number) {
  let d = 'M0 0';
  for (let x = 0; x < width; x += wavelength) {
    d += ` q ${wavelength / 4} ${-amp * 2} ${wavelength / 2} 0 t ${wavelength / 2} 0`;
  }
  return `${d} v ${depth} H 0 Z`;
}

/**
 * The hero "water orb": a glass sphere filling with animated waves, wrapped in a
 * progress arc with a pace tick. Native port of web/components/Ring.tsx — same
 * public API as the old flat ring (with an added optional `pulseKey`).
 */
export function WaterRing({
  fraction,
  paceFraction,
  size = 270,
  centerLabel,
  centerSub,
  color,
  pulseKey = 0,
}: Props) {
  const t = useTheme();
  const ringColor = color ?? t.brand.on;
  const f = clamp01(fraction);

  // Geometry (270-unit viewBox scaled by `size`).
  const vb = 270;
  const c = vb / 2;
  const arcR = 126;
  const arcW = 9;
  const orbR = 106;
  const circ = 2 * Math.PI * arcR;
  const waveW = vb * 2;

  const ang = 2 * Math.PI * clamp01(paceFraction);
  const tickX = c + arcR * Math.sin(ang);
  const tickY = c - arcR * Math.cos(ang);

  // --- animated progress arc ---
  const progress = useSharedValue(f);
  useEffect(() => {
    progress.value = withTiming(f, {
      duration: 800,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    });
  }, [f, progress]);
  const arcProps = useAnimatedProps(() => ({
    strokeDashoffset: circ * (1 - progress.value),
  }));

  // --- animated water level (translateY of the wave group) ---
  const waterY = useDerivedValue(() => c + orbR - progress.value * orbR * 2);
  const waterStyle = useAnimatedProps(() => ({
    transform: [{ translateY: waterY.value }],
  }));

  // --- sliding waves (translateX loop) ---
  const wave1 = useSharedValue(0);
  const wave2 = useSharedValue(0);
  useEffect(() => {
    if (t.reduceMotion) {
      wave1.value = 0;
      wave2.value = 0;
      return;
    }
    wave1.value = withRepeat(withTiming(-vb, { duration: 3400, easing: Easing.linear }), -1);
    wave2.value = withRepeat(withTiming(-vb, { duration: 5500, easing: Easing.linear }), -1);
    return () => {
      cancelAnimation(wave1);
      cancelAnimation(wave2);
    };
  }, [wave1, wave2, t.reduceMotion]);
  const wave1Style = useAnimatedProps(() => ({ transform: [{ translateX: wave1.value }] }));
  const wave2Style = useAnimatedProps(() => ({ transform: [{ translateX: wave2.value }] }));

  // --- log ripple ping ---
  const ping = useSharedValue(0);
  useEffect(() => {
    if (!pulseKey || t.reduceMotion) {
      return;
    }
    ping.value = 0;
    ping.value = withSequence(
      withTiming(1, { duration: 900, easing: Easing.bezier(0.22, 1, 0.36, 1) }),
      withTiming(0, { duration: 0 }),
    );
  }, [pulseKey, ping, t.reduceMotion]);
  const pingProps = useAnimatedProps(() => ({
    opacity: ping.value === 0 ? 0 : 0.9 * (1 - ping.value),
    r: orbR * (0.92 + ping.value * 0.26),
  }));

  const overWater = f > 0.52;

  const bubbles = useMemo(
    () => [
      { x: c - 34, r: 4 },
      { x: c + 10, r: 3 },
      { x: c + 38, r: 5 },
      { x: c - 8, r: 2.5 },
    ],
    [c],
  );

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`}>
        <Defs>
          <LinearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={t.brand.waterTop} />
            <Stop offset="0.55" stopColor={t.brand.waterMid} />
            <Stop offset="1" stopColor={t.brand.waterDeep} />
          </LinearGradient>
          <LinearGradient id="waterGradBack" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={t.brand.accent} stopOpacity={0.75} />
            <Stop offset="1" stopColor={t.brand.waterMid} stopOpacity={0.75} />
          </LinearGradient>
          <ClipPath id="orbClip">
            <Circle cx={c} cy={c} r={orbR} />
          </ClipPath>
        </Defs>

        {/* progress track + arc */}
        <Circle cx={c} cy={c} r={arcR} stroke={t.track} strokeWidth={arcW} fill="none" />
        <AnimatedCircle
          cx={c}
          cy={c}
          r={arcR}
          stroke={ringColor}
          strokeWidth={arcW}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circ}
          animatedProps={arcProps}
          transform={`rotate(-90 ${c} ${c})`}
        />

        {/* pace tick */}
        <Circle
          cx={tickX}
          cy={tickY}
          r={arcW / 2 + 3.5}
          fill={t.surfaceStrong}
          stroke={ringColor}
          strokeWidth={3}
        />

        {/* glass orb */}
        <Circle
          cx={c}
          cy={c}
          r={orbR}
          fill="rgba(255,255,255,0.16)"
          stroke={t.stroke}
          strokeWidth={1.5}
        />

        {/* water fill */}
        <G clipPath="url(#orbClip)">
          <AnimatedG animatedProps={waterStyle}>
            <AnimatedG animatedProps={wave2Style}>
              <Path d={wavePath(waveW, 7, 90, vb + 40)} fill="url(#waterGradBack)" />
            </AnimatedG>
            <AnimatedG animatedProps={wave1Style}>
              <Path d={wavePath(waveW, 5, 64, vb + 40)} fill="url(#waterGrad)" />
            </AnimatedG>
          </AnimatedG>
          {f > 0.06 &&
            bubbles.map((b, i) => (
              <Circle
                key={i}
                cx={b.x}
                cy={c + orbR - 26 - f * orbR * 1.3}
                r={b.r}
                fill="rgba(255,255,255,0.45)"
              />
            ))}
        </G>

        {/* glass highlight */}
        <Ellipse
          cx={c - 42}
          cy={c - 62}
          rx={26}
          ry={13}
          fill="rgba(255,255,255,0.3)"
          transform={`rotate(-34 ${c - 42} ${c - 62})`}
        />

        {/* log ripple ping */}
        <AnimatedCircle
          cx={c}
          cy={c}
          fill="none"
          stroke={ringColor}
          strokeWidth={2.5}
          animatedProps={pingProps}
        />
      </Svg>

      <View style={styles.center} pointerEvents="none">
        <Text
          style={[
            styles.label,
            {
              color: overWater ? '#fff' : t.textHi,
              textShadowColor: overWater ? 'rgba(10,60,120,0.45)' : 'transparent',
            },
          ]}>
          {centerLabel}
        </Text>
        <Text
          style={[
            styles.sub,
            { color: overWater ? 'rgba(255,255,255,0.85)' : t.textLo },
          ]}>
          {centerSub}
        </Text>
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
  label: {
    fontSize: 52,
    fontWeight: '800',
    lineHeight: 56,
    letterSpacing: -1,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 14,
  },
  sub: { fontSize: 14, fontWeight: '600', marginTop: 6 },
});
