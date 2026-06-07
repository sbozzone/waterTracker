import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { DailyLog } from '@/domain/types';
import { useHydrationStore } from '@/store/useHydrationStore';
import { storage } from '@/services/storage';
import { mergeToday, recentSummaries, summarizeWindow } from '@/domain/history';
import { toDisplay, unitLabel } from '@/domain/units';
import { HistoryChart, ChartLegend } from '@/components/HistoryChart';
import { SegmentedControl } from '@/components/SegmentedControl';
import { colors, radius, shadow, spacing, typography } from '@/theme';

type Range = '7' | '30';

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function HistoryScreen() {
  const unit = useHydrationStore(s => s.settings.unit);
  const today = useHydrationStore(s => s.today);
  const [history, setHistory] = useState<DailyLog[]>([]);
  const [range, setRange] = useState<Range>('7');

  // Reload archived logs each time the screen is focused so a freshly rolled
  // day shows up without restarting the app.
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

  const hasData = summaries.length > 0;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SegmentedControl<Range>
        segments={[
          { value: '7', label: '7 days' },
          { value: '30', label: '30 days' },
        ]}
        value={range}
        onChange={setRange}
      />

      {hasData ? (
        <>
          <View style={styles.card}>
            <HistoryChart summaries={summaries} />
            <ChartLegend />
          </View>

          <View style={styles.statsRow}>
            <Stat
              value={`${stats.goalsMet}/${stats.dayCount}`}
              label="Days goal met"
            />
            <Stat
              value={`${Math.round(stats.averageFraction * 100)}%`}
              label="Avg of goal"
            />
            <Stat
              value={`${toDisplay(stats.averageConsumedMl, unit)} ${unitLabel(unit)}`}
              label="Avg per day"
            />
          </View>
        </>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No history yet 💧</Text>
          <Text style={styles.emptyBody}>
            Each completed day is saved here automatically. Check back tomorrow to
            start seeing how you trend against your goal.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.lg,
    ...shadow,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    ...shadow,
  },
  statValue: { ...typography.title, color: colors.primaryDk },
  statLabel: {
    ...typography.caption,
    color: colors.textLo,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  empty: {
    marginTop: spacing.xxl,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: { ...typography.subtitle, color: colors.textHi },
  emptyBody: {
    ...typography.body,
    color: colors.textLo,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 22,
  },
});
