'use client';

import type { PaceStatus, Unit } from '@/domain/types';
import { formatVolume } from '@/domain/units';

const LABEL: Record<PaceStatus, string> = {
  ahead: 'Ahead of pace',
  on: 'On track',
  behind: 'Behind pace',
};
const VAR: Record<PaceStatus, string> = {
  ahead: 'var(--ahead)',
  on: 'var(--on)',
  behind: 'var(--behind)',
};

export function PaceIndicator({
  status,
  deltaMl,
  unit,
}: {
  status: PaceStatus;
  deltaMl: number;
  unit: Unit;
}) {
  const tint = VAR[status];
  const sign = deltaMl >= 0 ? '+' : '−';
  const detail =
    status === 'on'
      ? 'right on your line'
      : `${sign}${formatVolume(Math.abs(deltaMl), unit)} ${deltaMl >= 0 ? 'ahead' : 'behind'}`;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 16px',
        borderRadius: 999,
        background: `color-mix(in srgb, ${tint} 13%, transparent)`,
      }}
    >
      <span style={{ width: 8, height: 8, borderRadius: 4, background: tint }} />
      <span style={{ fontSize: 13, fontWeight: 700, color: tint }}>{LABEL[status]}</span>
      <span style={{ fontSize: 13, color: 'var(--text-lo)' }}>· {detail}</span>
    </div>
  );
}
