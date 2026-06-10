'use client';

import type { Unit, Vessel } from '@/domain/types';
import { formatVolume, ozToMl } from '@/domain/units';
import { QUICK_OZ_SIZES } from '@/data/vessels';
import { DropFillIcon } from './Icons';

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
        style={{ height: 84 }}
        onClick={() => onLog(defaultVessel.volumeMl)}
        aria-label={`Log ${defaultVessel.label}`}
      >
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <DropFillIcon size={30} />
          <span style={{ textAlign: 'left' }}>
            <span style={{ display: 'block', fontSize: 22, fontWeight: 800, lineHeight: 1.15 }}>
              {defaultVessel.label}
            </span>
            <span style={{ display: 'block', fontSize: 13, fontWeight: 600, opacity: 0.92 }}>
              tap to log {formatVolume(defaultVessel.volumeMl, unit)}
            </span>
          </span>
        </span>
      </button>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 14 }}>
        {QUICK_OZ_SIZES.map(o => {
          const ml = Math.round(ozToMl(o));
          return (
            <button key={o} className="chip" onClick={() => onLog(ml)}>
              +{formatVolume(ml, unit)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
