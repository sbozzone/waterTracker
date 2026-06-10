'use client';

import { useState } from 'react';
import type { Settings as SettingsType, Unit } from '@/domain/types';
import { ozToMl, toDisplay, unitLabel } from '@/domain/units';
import { Segmented, Stepper, TimeStepper, Toggle } from './controls';
import { VesselPicker } from './VesselPicker';
import { GoalCalculator } from './GoalCalculator';
import { BackIcon } from './Icons';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div className="section-label" style={{ marginBottom: 8, marginLeft: 10 }}>
        {title}
      </div>
      <div className="card">{children}</div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span style={{ fontSize: 16 }}>{label}</span>
      {children}
    </div>
  );
}

export function Settings({
  settings,
  update,
  onClose,
}: {
  settings: SettingsType;
  update: (p: Partial<SettingsType>) => void;
  onClose: () => void;
}) {
  const [showCalc, setShowCalc] = useState(false);

  return (
    <div className="screen">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px' }}>
        <button onClick={onClose} aria-label="Back" className="icon-btn" style={{ width: 40, height: 40 }}>
          <BackIcon size={18} />
        </button>
        <h2 className="h-title" style={{ margin: 0, fontSize: 22 }}>Settings</h2>
      </div>
      <div className="scroll">
        <Section title="Daily goal">
          <Stepper
            value={settings.goalMl}
            onChange={goalMl => update({ goalMl })}
            step={settings.unit === 'oz' ? Math.round(ozToMl(8)) : 100}
            min={settings.unit === 'oz' ? Math.round(ozToMl(24)) : 750}
            max={settings.unit === 'oz' ? Math.round(ozToMl(160)) : 5000}
            format={v => `${toDisplay(v, settings.unit)} ${unitLabel(settings.unit)}`}
            inputValue={v => String(toDisplay(v, settings.unit))}
            parseInput={text => {
              const n = parseFloat(text);
              if (!Number.isFinite(n)) return null;
              return settings.unit === 'oz' ? Math.round(ozToMl(n)) : Math.round(n);
            }}
          />
          <button
            className="btn-ghost"
            style={{ height: 44, fontSize: 15, marginTop: 16 }}
            onClick={() => setShowCalc(true)}
          >
            Calculate from body weight
          </button>
        </Section>

        <Section title="Units">
          <Segmented<Unit>
            segments={[{ value: 'oz', label: 'Ounces' }, { value: 'ml', label: 'Milliliters' }]}
            value={settings.unit}
            onChange={unit => update({ unit })}
          />
        </Section>

        <Section title="Hydration cutoff">
          <TimeStepper value={settings.cutoffMinutes} onChange={cutoffMinutes => update({ cutoffMinutes })} />
          <p className="muted center" style={{ fontSize: 13, marginBottom: 0 }}>Reminders stop after this time.</p>
        </Section>

        <Section title="Default vessel">
          <VesselPicker
            value={settings.defaultVessel}
            unit={settings.unit}
            onChange={defaultVessel => update({ defaultVessel })}
          />
        </Section>

        <Section title="Reminders">
          <Row label="Enable reminders">
            <Toggle checked={settings.remindersEnabled} onChange={remindersEnabled => update({ remindersEnabled })} />
          </Row>
        </Section>

        <Section title="Celebration">
          <Row label="Sound on goal completion">
            <Toggle checked={settings.soundEnabled} onChange={soundEnabled => update({ soundEnabled })} />
          </Row>
        </Section>

        <Section title="Startup">
          <Row label="Show splash screen on launch">
            <Toggle checked={settings.showSplash} onChange={showSplash => update({ showSplash })} />
          </Row>
        </Section>

        <p className="muted center" style={{ fontSize: 12 }}>Hydrate Better · drink ahead, sleep easy</p>
      </div>

      {showCalc && (
        <GoalCalculator
          unit={settings.unit}
          onApply={goalMl => update({ goalMl })}
          onClose={() => setShowCalc(false)}
        />
      )}
    </div>
  );
}
