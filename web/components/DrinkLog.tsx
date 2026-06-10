'use client';

import type { DrinkEntry, Unit } from '@/domain/types';
import { formatMinuteOfDay, minutesSinceMidnight } from '@/domain/time';
import { formatVolume } from '@/domain/units';
import { DropFillIcon, XIcon } from './Icons';

/** Today's logged drinks as a timeline, newest first, each removable. */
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
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <div className="h-sub">Today&apos;s drinks</div>
        <div className="muted" style={{ fontSize: 13, fontWeight: 600 }}>
          {entries.length} {entries.length === 1 ? 'drink' : 'drinks'}
        </div>
      </div>
      <div style={{ marginTop: 6 }}>
        {sorted.map((e, i) => (
          <div
            key={e.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '11px 0',
              borderTop: i === 0 ? 'none' : '1px solid var(--track)',
            }}
          >
            <span
              style={{
                width: 30,
                height: 30,
                borderRadius: 11,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                background: 'linear-gradient(160deg, var(--water-top), var(--water-deep))',
                color: '#fff',
              }}
            >
              <DropFillIcon size={15} />
            </span>
            <span style={{ color: 'var(--text-lo)', fontSize: 14, fontWeight: 600 }}>
              {formatMinuteOfDay(minutesSinceMidnight(e.at))}
            </span>
            <span style={{ fontWeight: 800, marginLeft: 'auto' }}>
              {formatVolume(e.volumeMl, unit)}
            </span>
            <button
              onClick={() => onRemove(e.id)}
              aria-label={`Remove ${formatVolume(e.volumeMl, unit)} drink`}
              style={{
                width: 28,
                height: 28,
                borderRadius: 999,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'var(--surface-dim)',
                border: '1px solid var(--stroke)',
                color: 'var(--text-lo)',
              }}
            >
              <XIcon size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
