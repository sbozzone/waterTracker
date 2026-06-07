'use client';

import { useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import type { DailyLog, Unit } from '@/domain/types';
import { mergeToday, recentSummaries, summarizeWindow, type DaySummary } from '@/domain/history';
import { toDisplay, unitLabel } from '@/domain/units';
import { Segmented } from './controls';

type Range = '7' | '30';

const PAD = { top: 16, right: 8, bottom: 24, left: 8 };
const HEIGHT = 200;

function Chart({ summaries }: { summaries: DaySummary[] }) {
  const width = 400; // viewBox space; SVG scales to container via width=100%
  const maxValue = Math.max(1, ...summaries.map(s => Math.max(s.consumedMl, s.goalMl)));
  const chartW = width - PAD.left - PAD.right;
  const chartH = HEIGHT - PAD.top - PAD.bottom;
  const n = summaries.length;
  const slot = n > 0 ? chartW / n : 0;
  const barW = Math.max(2, slot * 0.6);
  const labelEvery = n <= 7 ? 1 : Math.ceil(n / 6);
  const yFor = (ml: number) => PAD.top + chartH * (1 - ml / maxValue);

  return (
    <svg
      width="100%"
      height={HEIGHT}
      viewBox={`0 0 ${width} ${HEIGHT}`}
      preserveAspectRatio="none"
      role="img"
      aria-label="Daily intake versus goal">
      {summaries.map((s, i) => {
        const cx = PAD.left + slot * i + slot / 2;
        const x = cx - barW / 2;
        const barTop = yFor(Math.min(s.consumedMl, maxValue));
        const barH = Math.max(0, PAD.top + chartH - barTop);
        const goalY = yFor(s.goalMl);
        const showLabel = i % labelEvery === 0 || i === n - 1;
        return (
          <g key={s.dayKey}>
            <rect
              x={x}
              y={barTop}
              width={barW}
              height={barH}
              rx={3}
              fill={s.goalMet ? 'var(--ahead)' : 'var(--primary)'}
              opacity={s.goalMet ? 1 : 0.85}
            />
            <line
              x1={cx - barW / 2 - 1}
              y1={goalY}
              x2={cx + barW / 2 + 1}
              y2={goalY}
              stroke="var(--behind)"
              strokeWidth={2}
              strokeDasharray="3 2"
            />
            {showLabel && (
              <text
                x={cx}
                y={HEIGHT - 8}
                fontSize={10}
                fill="var(--text-lo)"
                textAnchor="middle"
                // viewBox is non-uniformly scaled; keep label glyphs upright/legible
                style={{ vectorEffect: 'non-scaling-stroke' }}>
                {format(parseISO(s.dayKey), n <= 7 ? 'EEE' : 'M/d')}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="card" style={{ flex: 1, textAlign: 'center', padding: '20px 8px' }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--primary-dk)' }}>{value}</div>
      <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>{label}</div>
    </div>
  );
}

const swatch = (bg: string, opacity = 1): React.CSSProperties => ({
  width: 12,
  height: 12,
  borderRadius: 3,
  background: bg,
  opacity,
});
const legendItem: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 6 };

export function History({
  history,
  today,
  unit,
  onClose,
}: {
  history: DailyLog[];
  today: DailyLog;
  unit: Unit;
  onClose: () => void;
}) {
  const [range, setRange] = useState<Range>('7');
  const days = range === '7' ? 7 : 30;
  const summaries = useMemo(
    () => recentSummaries(mergeToday(history, today), days),
    [history, today, days],
  );
  const stats = useMemo(() => summarizeWindow(summaries), [summaries]);
  const hasData = summaries.length > 0;

  return (
    <div className="phone">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px' }}>
        <button onClick={onClose} aria-label="Back" style={{ fontSize: 22, color: 'var(--primary-dk)' }}>‹</button>
        <h2 className="h-sub" style={{ margin: 0 }}>History</h2>
      </div>

      <div className="scroll">
        <Segmented<Range>
          segments={[{ value: '7', label: '7 days' }, { value: '30', label: '30 days' }]}
          value={range}
          onChange={setRange}
        />

        {hasData ? (
          <>
            <div className="card" style={{ marginTop: 24 }}>
              <Chart summaries={summaries} />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center', marginTop: 8 }}>
                <span style={legendItem}><span style={swatch('var(--ahead)')} /><span className="muted" style={{ fontSize: 13 }}>Goal met</span></span>
                <span style={legendItem}><span style={swatch('var(--primary)', 0.85)} /><span className="muted" style={{ fontSize: 13 }}>Under goal</span></span>
                <span style={legendItem}><span style={{ width: 14, borderTop: '2px dashed var(--behind)' }} /><span className="muted" style={{ fontSize: 13 }}>Daily goal</span></span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16, marginTop: 24 }}>
              <Stat value={`${stats.goalsMet}/${stats.dayCount}`} label="Days goal met" />
              <Stat value={`${Math.round(stats.averageFraction * 100)}%`} label="Avg of goal" />
              <Stat value={`${toDisplay(stats.averageConsumedMl, unit)} ${unitLabel(unit)}`} label="Avg per day" />
            </div>
          </>
        ) : (
          <div className="center" style={{ marginTop: 48, padding: '0 16px' }}>
            <div className="h-sub">No history yet 💧</div>
            <p className="muted" style={{ marginTop: 8, lineHeight: 1.5 }}>
              Each completed day is saved here automatically. Check back tomorrow to start seeing how you
              trend against your goal.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
