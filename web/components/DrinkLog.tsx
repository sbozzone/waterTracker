'use client';

import type { DrinkEntry, Unit } from '@/domain/types';
import { formatMinuteOfDay, minutesSinceMidnight } from '@/domain/time';
import { formatVolume } from '@/domain/units';

/** Today's logged drinks, newest first, each with its time, volume, and a remove control. */
export function DrinkLog({
  entries,
  unit,
  onRemove,
}: {
  entries: DrinkEntry[];
  unit: Unit;
  onRemove: (id: string) => void;
}) {
  if (entries.length === 0) return null;

  const sorted = [...entries].sort((a, b) => b.at - a.at);

  return (
    <div className="card" style={{ width: '100%' }}>
      <div className="h-sub" style={{ marginBottom: 4 }}>Today&apos;s drinks</div>
      <div className="muted" style={{ fontSize: 13, marginBottom: 8 }}>
        {entries.length} {entries.length === 1 ? 'drink' : 'drinks'} logged
      </div>
      {sorted.map((e, i) => (
        <div
          key={e.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 0',
            borderTop: i === 0 ? 'none' : '1px solid var(--surface-alt)',
          }}
        >
          <span style={{ color: 'var(--text-lo)', fontSize: 14 }}>
            {formatMinuteOfDay(minutesSinceMidnight(e.at))}
          </span>
          <span style={{ fontWeight: 700, marginLeft: 'auto', marginRight: 12 }}>
            {formatVolume(e.volumeMl, unit)}
          </span>
          <button
            onClick={() => onRemove(e.id)}
            aria-label={`Remove ${formatVolume(e.volumeMl, unit)} drink`}
            style={{
              width: 28,
              height: 28,
              borderRadius: 999,
              background: 'var(--surface-alt)',
              color: 'var(--text-lo)',
              fontSize: 14,
              lineHeight: 1,
            }}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
