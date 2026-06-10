'use client';

import { useState } from 'react';
import type { Settings, Unit } from '@/domain/types';
import { DEFAULT_SETTINGS, GOAL_OZ_PRESETS } from '@/data/defaults';
import { formatMinuteOfDay } from '@/domain/time';
import { ozToMl, toDisplay, unitLabel } from '@/domain/units';
import { requestNotificationPermission } from '~/lib/notifications';
import { Segmented, Stepper, TimeStepper } from './controls';
import { VesselPicker } from './VesselPicker';
import { GoalCalculator } from './GoalCalculator';

const STEPS = 3;

export function Onboarding({ onDone }: { onDone: (s: Settings) => void }) {
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Settings>(DEFAULT_SETTINGS);
  const [showCalc, setShowCalc] = useState(false);

  const finish = async () => {
    onDone(d);
    await requestNotificationPermission();
  };

  return (
    <div className="screen">
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, padding: '24px 0' }}>
        {Array.from({ length: STEPS }).map((_, i) => (
          <span
            key={i}
            style={{
              width: i === step ? 24 : 8,
              height: 8,
              borderRadius: 4,
              background: i === step ? 'var(--primary)' : 'var(--track)',
              boxShadow: i === step ? '0 2px 8px rgba(22,104,201,0.4)' : 'none',
              transition: 'width 0.25s cubic-bezier(0.34,1.56,0.64,1)',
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
              inputValue={v => String(toDisplay(v, d.unit))}
              parseInput={text => {
                const n = parseFloat(text);
                if (!Number.isFinite(n)) return null;
                return d.unit === 'oz' ? Math.round(ozToMl(n)) : Math.round(n);
              }}
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
              {GOAL_OZ_PRESETS.map(o => (
                <button key={o} className="chip" onClick={() => setD({ ...d, goalMl: Math.round(ozToMl(o)) })}>
                  {d.unit === 'oz' ? `${o} oz` : `${Math.round(ozToMl(o))} ml`}
                </button>
              ))}
            </div>
            <button className="btn-ghost" style={{ height: 44, fontSize: 14, width: 'auto', padding: '0 20px' }} onClick={() => setShowCalc(true)}>
              Not sure? Calculate it for me
            </button>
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
              <VesselPicker
                value={d.defaultVessel}
                unit={d.unit}
                onChange={defaultVessel => setD({ ...d, defaultVessel })}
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

      {showCalc && (
        <GoalCalculator
          unit={d.unit}
          onApply={goalMl => setD({ ...d, goalMl })}
          onClose={() => setShowCalc(false)}
        />
      )}
    </div>
  );
}
