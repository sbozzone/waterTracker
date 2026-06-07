import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
import { encouragingMessage } from '@/data/messages';
import { formatMinuteOfDay, minutesSinceMidnight } from '@/domain/time';
import { formatVolume, toDisplay, unitLabel } from '@/domain/units';
import { paceColor, colors, spacing, typography } from '@/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const settings = useHydrationStore(s => s.settings);
  const logDrink = useHydrationStore(s => s.logDrink);
  const { consumed, remaining, expected, fraction, paceDelta, status, plan, state } =
    useHydrationState();
  const { tip, next: nextTip } = useRotatingTip();

  useReminderScheduler();

  const [celebrate, setCelebrate] = useState(false);
  const wasMet = useRef(consumed >= settings.goalMl);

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

  let reminderLine: string;
  if (goalMet) {
    reminderLine = "Goal reached — you're set for the day. 🎉";
  } else if (pastCutoff) {
    reminderLine = 'Past your cutoff — rest up and ease off fluids. 🌙';
  } else if (plan.reason === 'no-drink') {
    reminderLine = 'Log your first drink to start smart reminders.';
  } else if (plan.nextAt) {
    reminderLine = `Next nudge around ${formatMinuteOfDay(
      minutesSinceMidnight(plan.nextAt),
    )}`;
  } else {
    reminderLine = 'Stay easy and keep sipping.';
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Today's hydration</Text>
          <Text style={styles.encourage}>{encouragingMessage(status, consumed)}</Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="History"
            onPress={() => navigation.navigate('History')}
            style={styles.gear}>
            <Text style={styles.gearText}>📈</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Settings"
            onPress={() => navigation.navigate('Settings')}
            style={styles.gear}>
            <Text style={styles.gearText}>⚙︎</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <WaterRing
          fraction={fraction}
          paceFraction={paceFraction}
          color={paceColor(status)}
          centerLabel={`${toDisplay(consumed, settings.unit)}`}
          centerSub={`of ${toDisplay(settings.goalMl, settings.unit)} ${unitLabel(
            settings.unit,
          )}`}
        />

        <PaceIndicator status={status} deltaMl={paceDelta} unit={settings.unit} />

        <Text style={styles.remaining}>
          {goalMet
            ? 'Goal complete!'
            : `${formatVolume(remaining, settings.unit)} to go`}
        </Text>
        <Text style={styles.reminder}>{reminderLine}</Text>

        <View style={styles.logWrap}>
          <QuickLogBar
            defaultVessel={settings.defaultVessel}
            unit={settings.unit}
            onLog={ml => logDrink(ml)}
          />
        </View>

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
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
  },
  greeting: { ...typography.subtitle, color: colors.textHi },
  encourage: { ...typography.caption, color: colors.textLo, marginTop: 2, maxWidth: 260 },
  gear: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gearText: { fontSize: 20, color: colors.primaryDk },
  headerActions: { flexDirection: 'row', gap: spacing.sm },
  body: { alignItems: 'center', padding: spacing.xl, paddingTop: spacing.lg },
  remaining: { ...typography.subtitle, color: colors.textHi, marginTop: spacing.lg },
  reminder: { ...typography.caption, color: colors.textLo, marginTop: spacing.xs, textAlign: 'center' },
  logWrap: { width: '100%', marginTop: spacing.xl },
  tipWrap: { width: '100%', marginTop: spacing.xl },
});
