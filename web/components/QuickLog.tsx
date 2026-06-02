'use client';

import type { Unit, Vessel } from '@/domain/types';
import { formatVolume, ozToMl } from '@/domain/units';
import { QUICK_OZ_SIZES } from '@/data/vessels';

export function QuickLog({
  defaultVessel,
  unit,
  onLog,
}: {
  defaultVessel: Vessel;
  unit: Unit;
  onLog: (ml: number) => void;
}) {
  return (
    <div style={{ width: '100%' }}>
      <button
        className="btn-primary"
        style={{ height: 92, flexDirection: 'column', display: 'flex', gap: 2, justifyContent: 'center' }}
        onClick={() => onLog(defaultVessel.volumeMl)}
        aria-label={`Log ${defaultVessel.label}`}
      >
        <span style={{ fontSize: 24, fontWeight: 800 }}>+ {defaultVessel.label}</span>
        <span style={{ fontSize: 13, opacity: 0.9 }}>{formatVolume(defaultVessel.volumeMl, unit)}</span>
      </button>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 16 }}>
        {QUICK_OZ_SIZES.map(o => {
          const ml = Math.round(ozToMl(o));
          return (
            <button key={o} className="chip" onClick={() => onLog(ml)}>
              {formatVolume(ml, unit)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
