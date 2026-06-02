'use client';

import { useState } from 'react';
import type { Settings, Unit, Vessel } from '@/domain/types';
import { DEFAULT_SETTINGS, GOAL_OZ_PRESETS } from '@/data/defaults';
import { VESSEL_PRESETS } from '@/data/vessels';
import { formatMinuteOfDay } from '@/domain/time';
import { formatVolume, ozToMl, toDisplay, unitLabel } from '@/domain/units';
import { requestNotificationPermission } from '~/lib/notifications';
import { Segmented, Stepper, TimeStepper } from './controls';

const STEPS = 3;

export function Onboarding({ onDone }: { onDone: (s: Settings) => void }) {
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Settings>(DEFAULT_SETTINGS);

  const finish = async () => {
    onDone(d);
    await requestNotificationPermission();
  };

  return (
    <div className="phone">
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, padding: '24px 0' }}>
        {Array.from({ length: STEPS }).map((_, i) => (
          <span
            key={i}
            style={{
              width: i === step ? 24 : 8,
              height: 8,
              borderRadius: 4,
              background: i === step ? 'var(--primary)' : 'var(--ring)',
              transition: 'width 0.2s',
            }}
          />
        ))}
      </div>

      <div className="scroll" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {step === 0 && (
          <div className="center fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
            <h1 className="h-title">Your daily goal</h1>
            <p className="muted" style={{ margin: 0 }}>How much water do you want to drink each day?</p>
            <div style={{ width: 200 }}>
              <Segmented<Unit>
                segments={[{ value: 'oz', label: 'oz' }, { value: 'ml', label: 'ml' }]}
                value={d.unit}
                onChange={unit => setD({ ...d, unit })}
              />
            </div>
            <Stepper
              value={d.goalMl}
              onChange={goalMl => setD({ ...d, goalMl })}
              step={d.unit === 'oz' ? Math.round(ozToMl(8)) : 100}
              min={d.unit === 'oz' ? Math.round(ozToMl(24)) : 750}
              max={d.unit === 'oz' ? Math.round(ozToMl(160)) : 5000}
              format={v => `${toDisplay(v, d.unit)} ${unitLabel(d.unit)}`}
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
              {GOAL_OZ_PRESETS.map(o => (
                <button key={o} className="chip" onClick={() => setD({ ...d, goalMl: Math.round(ozToMl(o)) })}>
                  {d.unit === 'oz' ? `${o} oz` : `${Math.round(ozToMl(o))} ml`}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="center fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
            <h1 className="h-title">Hydration cutoff</h1>
            <p className="muted" style={{ margin: 0 }}>
              We&apos;ll help you reach your goal before this time, then ease off so you sleep better. Reminders stop after{' '}
              {formatMinuteOfDay(d.cutoffMinutes)}.
            </p>
            <TimeStepper value={d.cutoffMinutes} onChange={cutoffMinutes => setD({ ...d, cutoffMinutes })} />
            <p className="muted" style={{ fontSize: 13, margin: 0 }}>
              Front-loading your water earlier means fewer nighttime trips. 🌙
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="center fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
            <h1 className="h-title">Your go-to cup</h1>
            <p className="muted" style={{ margin: 0 }}>Pick your default vessel for one-tap logging. You can change it anytime.</p>
            <div style={{ width: '100%' }}>
              <Segmented<string>
                segments={VESSEL_PRESETS.map(v => ({ value: v.id, label: v.label, sub: formatVolume(v.volumeMl, d.unit) }))}
                value={d.defaultVessel.id}
                onChange={id => setD({ ...d, defaultVessel: (VESSEL_PRESETS.find(v => v.id === id) as Vessel) ?? VESSEL_PRESETS[0] })}
              />
            </div>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 16, padding: 20 }}>
        {step > 0 && <button className="btn-ghost" onClick={() => setStep(s => s - 1)}>Back</button>}
        {step < STEPS - 1 ? (
          <button className="btn-primary" onClick={() => setStep(s => s + 1)}>Continue</button>
        ) : (
          <button className="btn-primary" onClick={finish}>Start hydrating</button>
        )}
      </div>
    </div>
  );
}
