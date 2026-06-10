import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { useHydrationStore } from '@/store/useHydrationStore';
import { ScreenBackground } from '@/components/ScreenBackground';
import { DropFillIcon } from '@/components/Icons';
import { typography } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const MIN_SPLASH_MS = 1200;

export function SplashScreen({ navigation }: Props) {
  const t = useTheme();
  const hydrate = useHydrationStore(s => s.hydrate);
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);
  const bob = useSharedValue(0);

  useEffect(() => {
    scale.value = withTiming(1, { duration: 600 });
    opacity.value = withTiming(1, { duration: 600 });
    if (!t.reduceMotion) {
      bob.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 1600, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
      );
    }

    const started = Date.now();
    void (async () => {
      await hydrate();
      const onboarded = useHydrationStore.getState().onboarded;
      const wait = Math.max(0, MIN_SPLASH_MS - (Date.now() - started));
      setTimeout(() => {
        navigation.replace(onboarded ? 'Home' : 'Onboarding');
      }, wait);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));
  const badgeStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -10 * bob.value },
      { rotate: `${-2 + bob.value * 4}deg` },
    ],
  }));

  return (
    <ScreenBackground>
      <View style={styles.container}>
        <Animated.View style={[styles.logoWrap, logoStyle]}>
          <Animated.View style={[styles.badge, badgeStyle]}>
            <DropFillIcon size={62} color="#fff" />
          </Animated.View>
          <Text style={[styles.title, { color: t.textHi }]}>Hydrate Better</Text>
          <Text style={[styles.tagline, { color: t.textLo }]}>
            Win your day early. Hydrate ahead.
          </Text>
        </Animated.View>
      </View>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logoWrap: { alignItems: 'center' },
  badge: {
    width: 112,
    height: 112,
    borderRadius: 40,
    backgroundColor: '#2f9bf2',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1668c9',
    shadowOpacity: 0.45,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 16 },
    elevation: 10,
  },
  title: { ...typography.display, fontSize: 42, marginTop: 22 },
  tagline: { ...typography.body, marginTop: 8 },
});
