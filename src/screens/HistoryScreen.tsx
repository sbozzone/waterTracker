import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import type { DailyLog } from '@/domain/types';
import { useHydrationStore } from '@/store/useHydrationStore';
import { storage } from '@/services/storage';
import { mergeToday, recentSummaries, summarizeWindow } from '@/domain/history';
import { bestStreak, currentStreak } from '@/domain/streak';
import { toDisplay, unitLabel } from '@/domain/units';
import { HistoryChart, ChartLegend } from '@/components/HistoryChart';
import { SegmentedControl } from '@/components/SegmentedControl';
import { ScreenBackground } from '@/components/ScreenBackground';
import { GlassCard, IconButton } from '@/components/glass';
import { BackIcon, DropIcon, FlameIcon } from '@/components/Icons';
import { spacing, typography } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';

type Props = NativeStackScreenProps<RootStackParamList, 'History'>;
type Range = '7' | '30';

function Stat({
  value,
  label,
  icon,
}: {
  value: string;
  label: string;
  icon?: React.ReactNode;
}) {
  const t = useTheme();
  return (
    <GlassCard style={styles.stat}>
      <View style={styles.statValueRow}>
        {icon}
        <Text style={[styles.statValue, { color: t.primaryDk }]}>{value}</Text>
      </View>
      <Text style={[styles.statLabel, { color: t.textLo }]}>{label}</Text>
    </GlassCard>
  );
}

export function HistoryScreen({ navigation }: Props) {
  const t = useTheme();
  const unit = useHydrationStore(s => s.settings.unit);
  const today = useHydrationStore(s => s.today);
  const [history, setHistory] = useState<DailyLog[]>([]);
  const [range, setRange] = useState<Range>('7');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      storage.getHistory().then(logs => {
        if (active) {
          setHistory(logs);
        }
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const days = range === '7' ? 7 : 30;
  const summaries = useMemo(
    () => recentSummaries(mergeToday(history, today), days),
    [history, today, days],
  );
  const stats = useMemo(() => summarizeWindow(summaries), [summaries]);
  const streakNow = useMemo(() => currentStreak(history, today), [history, today]);
  const streakBest = useMemo(() => bestStreak(history, today), [history, today]);
  const hasData = summaries.length > 0;

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <IconButton accessibilityLabel="Back" size={40} onPress={() => navigation.goBack()}>
            <BackIcon size={18} color={t.textOnGlass} />
          </IconButton>
          <Text style={[styles.title, { color: t.textHi }]}>History</Text>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <SegmentedControl<Range>
            segments={[
              { value: '7', label: '7 days' },
              { value: '30', label: '30 days' },
            ]}
            value={range}
            onChange={setRange}
          />

          <View style={styles.statsRow}>
            <Stat
              value={String(streakNow)}
              label="Current streak"
              icon={<FlameIcon size={19} color="#ff9f43" />}
            />
            <Stat value={String(streakBest)} label="Best streak" />
          </View>

          {hasData ? (
            <>
              <GlassCard style={styles.chartCard}>
                <HistoryChart summaries={summaries} />
                <ChartLegend />
              </GlassCard>

              <View style={styles.statsRow}>
                <Stat value={`${stats.goalsMet}/${stats.dayCount}`} label="Days goal met" />
                <Stat value={`${Math.round(stats.averageFraction * 100)}%`} label="Avg of goal" />
                <Stat
                  value={`${toDisplay(stats.averageConsumedMl, unit)} ${unitLabel(unit)}`}
                  label="Avg per day"
                />
              </View>
            </>
          ) : (
            <View style={styles.empty}>
              <View style={styles.emptyBadge}>
                <DropIcon size={30} color="#fff" />
              </View>
              <Text style={[styles.emptyTitle, { color: t.textHi }]}>No history yet</Text>
              <Text style={[styles.emptyBody, { color: t.textLo }]}>
                Each completed day is saved here automatically. Check back tomorrow to
                start seeing how you trend against your goal.
              </Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: { ...typography.title, fontWeight: '800' },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.md },
  statsRow: { flexDirection: 'row', gap: spacing.md },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 18, paddingHorizontal: 8 },
  statValueRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { ...typography.caption, fontWeight: '600', marginTop: 4, textAlign: 'center' },
  chartCard: {},
  empty: { marginTop: 48, alignItems: 'center', paddingHorizontal: spacing.md },
  emptyBadge: {
    width: 64,
    height: 64,
    borderRadius: 24,
    backgroundColor: '#2f9bf2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: { ...typography.subtitle, fontWeight: '700' },
  emptyBody: {
    ...typography.body,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 22,
  },
});
