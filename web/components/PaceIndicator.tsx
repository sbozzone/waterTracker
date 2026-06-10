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
    <div className="glass-pill">
      <span
        className="pulse-dot"
        style={{ width: 9, height: 9, borderRadius: 5, background: tint, color: tint }}
      />
      <span style={{ fontSize: 13, fontWeight: 800, color: tint }}>{LABEL[status]}</span>
      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-lo)' }}>· {detail}</span>
    </div>
  );
}
