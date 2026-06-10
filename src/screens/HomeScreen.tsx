import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { useHydrationStore } from '@/store/useHydrationStore';
import { useHydrationState } from '@/hooks/useHydrationState';
import { useReminderScheduler } from '@/hooks/useReminderScheduler';
import { useRotatingTip } from '@/hooks/useRotatingTip';
import { WaterRing } from '@/components/WaterRing';
import { PaceIndicator } from '@/components/PaceIndicator';
import { QuickLogBar } from '@/components/QuickLogBar';
import { TipCard } from '@/components/TipCard';
import { CelebrationOverlay } from '@/components/CelebrationOverlay';
import { ScreenBackground } from '@/components/ScreenBackground';
import { StreakBadge } from '@/components/StreakBadge';
import { IconButton } from '@/components/glass';
import { BellIcon, ChartIcon, GearIcon, MoonIcon, UndoIcon } from '@/components/Icons';
import { encouragingMessage } from '@/data/messages';
import { storage } from '@/services/storage';
import { currentStreak } from '@/domain/streak';
import { formatMinuteOfDay, minutesSinceMidnight } from '@/domain/time';
import { formatVolume, toDisplay, unitLabel } from '@/domain/units';
import { paceColor, spacing, typography } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';
import type { DailyLog } from '@/domain/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

function greetingFor(now: number): string {
  const h = new Date(now).getHours();
  if (h >= 5 && h < 12) return 'Good morning';
  if (h >= 12 && h < 17) return 'Good afternoon';
  if (h >= 17 && h < 21) return 'Good evening';
  return 'Winding down';
}

export function HomeScreen({ navigation }: Props) {
  const t = useTheme();
  const settings = useHydrationStore(s => s.settings);
  const today = useHydrationStore(s => s.today);
  const logDrink = useHydrationStore(s => s.logDrink);
  const undoLastDrink = useHydrationStore(s => s.undoLastDrink);
  const { consumed, remaining, expected, fraction, paceDelta, status, plan, state } =
    useHydrationState();
  const { tip, next: nextTip } = useRotatingTip();

  useReminderScheduler();

  const [celebrate, setCelebrate] = useState(false);
  const [history, setHistory] = useState<DailyLog[]>([]);
  const [toast, setToast] = useState<{ id: number; label: string } | null>(null);
  const wasMet = useRef(consumed >= settings.goalMl);

  useEffect(() => {
    storage.getHistory().then(setHistory);
  }, [today]);

  useEffect(() => {
    const met = consumed >= settings.goalMl;
    if (met && !wasMet.current) {
      setCelebrate(true);
    }
    wasMet.current = met;
  }, [consumed, settings.goalMl]);

  const paceFraction = Math.min(1, expected / Math.max(1, settings.goalMl));
  const tNow = minutesSinceMidnight(state.now);
  const pastCutoff = tNow >= settings.cutoffMinutes;
  const goalMet = consumed >= settings.goalMl;
  const streak = currentStreak(history, today);
  const lastEntry = today.entries[today.entries.length - 1];

  let reminderIcon = <BellIcon size={15} color={t.textLo} />;
  let reminderLine: string;
  if (goalMet) {
    reminderLine = "Goal reached — you're set for the day";
  } else if (pastCutoff) {
    reminderLine = 'Past your cutoff — rest up and ease off fluids';
    reminderIcon = <MoonIcon size={15} color={t.textLo} />;
  } else if (plan.reason === 'no-drink') {
    reminderLine = 'Log your first drink to start smart reminders';
  } else if (plan.nextAt) {
    reminderLine = `Next nudge around ${formatMinuteOfDay(
      minutesSinceMidnight(plan.nextAt),
    )}`;
  } else {
    reminderLine = 'Stay easy and keep sipping';
  }

  // Floating "+amount" toast over the orb after a log.
  const toastY = useSharedValue(0);
  const toastOpacity = useSharedValue(0);
  const log = (ml: number) => {
    logDrink(ml);
    setToast({ id: Date.now(), label: `+${formatVolume(ml, settings.unit)}` });
    if (!t.reduceMotion) {
      toastOpacity.value = withSequence(
        withTiming(1, { duration: 200 }),
        withTiming(1, { duration: 500 }),
        withTiming(0, { duration: 400 }),
      );
      toastY.value = 12;
      toastY.value = withTiming(-56, { duration: 1100, easing: Easing.bezier(0.22, 1, 0.36, 1) });
    } else {
      toastOpacity.value = withSequence(withTiming(1, { duration: 1 }), withTiming(0, { duration: 600 }));
    }
  };
  const toastStyle = useAnimatedStyle(() => ({
    opacity: toastOpacity.value,
    transform: [{ translateX: -28 }, { translateY: toastY.value }],
  }));

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.greeting, { color: t.textHi }]}>{greetingFor(state.now)}</Text>
            <Text style={[styles.encourage, { color: t.textLo }]}>
              {encouragingMessage(status, consumed)}
            </Text>
            <StreakBadge streak={streak} goalMet={goalMet} style={styles.streak} />
          </View>
          <View style={styles.headerActions}>
            <IconButton accessibilityLabel="History" onPress={() => navigation.navigate('History')}>
              <ChartIcon size={21} color={t.textOnGlass} />
            </IconButton>
            <IconButton accessibilityLabel="Settings" onPress={() => navigation.navigate('Settings')}>
              <GearIcon size={21} color={t.textOnGlass} />
            </IconButton>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          <View style={styles.ringWrap}>
            <WaterRing
              fraction={fraction}
              paceFraction={paceFraction}
              color={paceColor(status)}
              centerLabel={`${toDisplay(consumed, settings.unit)}`}
              centerSub={`of ${toDisplay(settings.goalMl, settings.unit)} ${unitLabel(
                settings.unit,
              )}`}
              pulseKey={today.entries.length}
            />
            {toast && (
              <Animated.View key={toast.id} style={[styles.toast, toastStyle]}>
                <Text style={styles.toastText}>{toast.label}</Text>
              </Animated.View>
            )}
          </View>

          <PaceIndicator status={status} deltaMl={paceDelta} unit={settings.unit} />

          <View style={styles.center}>
            <Text style={[styles.remaining, { color: t.textHi }]}>
              {goalMet ? 'Goal complete!' : `${formatVolume(remaining, settings.unit)} to go`}
            </Text>
            <View style={styles.reminderRow}>
              {reminderIcon}
              <Text style={[styles.reminder, { color: t.textLo }]}>{reminderLine}</Text>
            </View>
          </View>

          <View style={styles.logWrap}>
            <QuickLogBar
              defaultVessel={settings.defaultVessel}
              unit={settings.unit}
              onLog={log}
            />
          </View>

          {lastEntry && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Undo last drink"
              onPress={() => undoLastDrink()}
              style={({ pressed }) => [
                styles.undo,
                { backgroundColor: t.surfaceDim, borderColor: t.stroke },
                pressed && styles.undoPressed,
              ]}>
              <UndoIcon size={16} color={t.textOnGlass} />
              <Text style={[styles.undoText, { color: t.textOnGlass }]}>
                Undo last ({formatVolume(lastEntry.volumeMl, settings.unit)})
              </Text>
            </Pressable>
          )}

          <View style={styles.tipWrap}>
            <TipCard tip={tip} onNext={nextTip} />
          </View>
        </ScrollView>

        <CelebrationOverlay
          visible={celebrate}
          soundEnabled={settings.soundEnabled}
          onDismiss={() => setCelebrate(false)}
        />
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  greeting: { ...typography.title, fontWeight: '800', letterSpacing: -0.4 },
  encourage: { ...typography.caption, marginTop: 3, maxWidth: 250 },
  streak: { marginTop: 10 },
  headerActions: { flexDirection: 'row', gap: spacing.sm },
  body: { alignItems: 'center', padding: spacing.lg, paddingTop: spacing.md, gap: 14 },
  ringWrap: { position: 'relative', marginTop: 2 },
  toast: {
    position: 'absolute',
    left: '50%',
    top: 14,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#2f9bf2',
    shadowColor: '#1668c9',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  toastText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  center: { alignItems: 'center' },
  remaining: { ...typography.subtitle, fontSize: 19, fontWeight: '700' },
  reminderRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 5 },
  reminder: { ...typography.caption, fontWeight: '600' },
  logWrap: { width: '100%' },
  undo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 44,
    paddingHorizontal: 20,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  undoPressed: { transform: [{ scale: 0.97 }] },
  undoText: { ...typography.caption, fontWeight: '700' },
  tipWrap: { width: '100%' },
});
