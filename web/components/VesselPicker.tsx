'use client';

import type { Unit, Vessel } from '@/domain/types';
import { CUSTOM_VESSEL_DEFAULT_ML, VESSEL_PRESETS, makeCustomVessel } from '@/data/vessels';
import { formatVolume, ozToMl, toDisplay, unitLabel } from '@/domain/units';
import { Segmented, Stepper } from './controls';

/**
 * Vessel chooser with the three presets plus a "Custom" option that reveals a
 * size stepper so users can dial in any container volume.
 */
export function VesselPicker({
  value,
  unit,
  onChange,
}: {
  value: Vessel;
  unit: Unit;
  onChange: (v: Vessel) => void;
}) {
  const isCustom = value.id === 'custom';
  const step = unit === 'oz' ? Math.round(ozToMl(2)) : 50;

  return (
    <div>
      <Segmented<string>
        segments={[
          ...VESSEL_PRESETS.map(v => ({ value: v.id, label: v.label, sub: formatVolume(v.volumeMl, unit) })),
          { value: 'custom', label: 'Custom', sub: isCustom ? formatVolume(value.volumeMl, unit) : 'Set size' },
        ]}
        value={value.id}
        onChange={id => {
          if (id === 'custom') {
            onChange(makeCustomVessel(isCustom ? value.volumeMl : CUSTOM_VESSEL_DEFAULT_ML));
          } else {
            onChange(VESSEL_PRESETS.find(v => v.id === id) ?? VESSEL_PRESETS[0]);
          }
        }}
      />
      {isCustom && (
        <div style={{ marginTop: 16 }}>
          <Stepper
            value={value.volumeMl}
            onChange={volumeMl => onChange(makeCustomVessel(volumeMl))}
            step={step}
            min={step}
            max={unit === 'oz' ? Math.round(ozToMl(64)) : 2000}
            format={v => `${toDisplay(v, unit)} ${unitLabel(unit)}`}
            inputValue={v => String(toDisplay(v, unit))}
            parseInput={text => {
              const n = parseFloat(text);
              if (!Number.isFinite(n)) return null;
              return unit === 'oz' ? Math.round(ozToMl(n)) : Math.round(n);
            }}
          />
        </div>
      )}
    </div>
  );
}
