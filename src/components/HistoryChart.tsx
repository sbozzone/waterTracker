import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { format, parseISO } from 'date-fns';
import type { DaySummary } from '@/domain/history';
import { colors, typography } from '@/theme';

interface Props {
  summaries: DaySummary[];
  height?: number;
}

const PAD = { top: 16, right: 8, bottom: 24, left: 8 };

/**
 * Bar chart of daily intake. Each bar is one day, scaled against the tallest
 * of consumed/goal across the window. A dashed line per bar marks that day's
 * goal, and bars are tinted green when the goal was met. X labels thin out as
 * the window grows so they stay legible.
 */
export function HistoryChart({ summaries, height = 200 }: Props) {
  const [width, setWidth] = React.useState(0);

  const maxValue = Math.max(
    1,
    ...summaries.map(s => Math.max(s.consumedMl, s.goalMl)),
  );

  const chartW = Math.max(0, width - PAD.left - PAD.right);
  const chartH = height - PAD.top - PAD.bottom;
  const n = summaries.length;
  const slot = n > 0 ? chartW / n : 0;
  const barW = Math.max(2, slot * 0.6);

  // Label every bar at 7, otherwise roughly six evenly spaced labels.
  const labelEvery = n <= 7 ? 1 : Math.ceil(n / 6);

  const yFor = (ml: number) => PAD.top + chartH * (1 - ml / maxValue);

  return (
    <View
      style={[styles.wrap, { height }]}
      onLayout={e => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && n > 0 ? (
        <Svg width={width} height={height}>
          {summaries.map((s, i) => {
            const cx = PAD.left + slot * i + slot / 2;
            const x = cx - barW / 2;
            const barTop = yFor(Math.min(s.consumedMl, maxValue));
            const barH = Math.max(0, PAD.top + chartH - barTop);
            const goalY = yFor(s.goalMl);
            const showLabel = i % labelEvery === 0 || i === n - 1;
            return (
              <G key={s.dayKey}>
                <Rect
                  x={x}
                  y={barTop}
                  width={barW}
                  height={barH}
                  rx={3}
                  fill={s.goalMet ? colors.ahead : colors.primary}
                  opacity={s.goalMet ? 1 : 0.85}
                />
                {/* Per-day goal marker */}
                <Line
                  x1={cx - barW / 2 - 1}
                  y1={goalY}
                  x2={cx + barW / 2 + 1}
                  y2={goalY}
                  stroke={colors.behind}
                  strokeWidth={2}
                  strokeDasharray="3 2"
                />
                {showLabel ? (
                  <SvgText
                    x={cx}
                    y={height - 8}
                    fontSize={10}
                    fill={colors.textLo}
                    textAnchor="middle">
                    {format(parseISO(s.dayKey), n <= 7 ? 'EEE' : 'M/d')}
                  </SvgText>
                ) : null}
              </G>
            );
          })}
        </Svg>
      ) : null}
    </View>
  );
}

/** Compact legend explaining the chart's color + goal-line encoding. */
export function ChartLegend() {
  return (
    <View style={styles.legend}>
      <View style={styles.legendItem}>
        <View style={styles.swatch} />
        <Text style={styles.legendText}>Goal met</Text>
      </View>
      <View style={styles.legendItem}>
        <View style={[styles.swatch, styles.swatchUnder]} />
        <Text style={styles.legendText}>Under goal</Text>
      </View>
      <View style={styles.legendItem}>
        <View style={styles.goalDash} />
        <Text style={styles.legendText}>Daily goal</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%' },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'center',
    marginTop: 8,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 12, height: 12, borderRadius: 3, backgroundColor: colors.ahead },
  swatchUnder: { backgroundColor: colors.primary, opacity: 0.85 },
  goalDash: {
    width: 14,
    height: 0,
    borderTopWidth: 2,
    borderColor: colors.behind,
    borderStyle: 'dashed',
  },
  legendText: { ...typography.caption, color: colors.textLo },
});
