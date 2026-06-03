import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { useHydrationStore } from '@/store/useHydrationStore';
import { colors, typography } from '@/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const MIN_SPLASH_MS = 1200;

export function SplashScreen({ navigation }: Props) {
  const hydrate = useHydrationStore(s => s.hydrate);
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withTiming(1, { duration: 600 });
    opacity.value = withTiming(1, { duration: 600 });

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

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoWrap, logoStyle]}>
        <Text style={styles.drop}>💧</Text>
        <Text style={styles.title}>Hydrate Better</Text>
        <Text style={styles.tagline}>Win your day early. Hydrate ahead.</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrap: { alignItems: 'center' },
  drop: { fontSize: 80, marginBottom: 12 },
  title: { ...typography.display, color: colors.primaryDk },
  tagline: { ...typography.body, color: colors.textLo, marginTop: 8 },
});
