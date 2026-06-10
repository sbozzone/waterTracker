'use client';

import { useState } from 'react';
import type { Unit } from '@/domain/types';
import { ozToMl, toDisplay, unitLabel } from '@/domain/units';
import {
  ACTIVITY_LABELS,
  CLIMATE_LABELS,
  type CalcActivity,
  type CalcClimate,
  type CalcGender,
  calculateDailyGoalOz,
  isValidCalcInput,
} from '@/domain/goalCalculator';
import { Segmented } from './controls';
import { BackIcon } from './Icons';

const fieldStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: 14,
  border: '1.5px solid var(--stroke)',
  background: 'var(--surface)',
  fontSize: 16,
  fontWeight: 600,
  color: 'var(--text-hi)',
  fontFamily: 'inherit',
};

const labelStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 600,
  color: 'var(--text-lo)',
  marginBottom: 6,
  display: 'block',
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: 'block', marginBottom: 16 }}>
      <span style={labelStyle}>{label}</span>
      {children}
    </label>
  );
}

/**
 * Full-screen overlay that estimates a daily goal from body weight and other
 * factors, then lets the user apply it. Returns the chosen goal in ml.
 */
export function GoalCalculator({
  unit,
  onApply,
  onClose,
}: {
  unit: Unit;
  onApply: (goalMl: number) => void;
  onClose: () => void;
}) {
  const [age, setAge] = useState('30');
  const [gender, setGender] = useState<CalcGender>('male');
  const [weight, setWeight] = useState('160');
  const [activity, setActivity] = useState<CalcActivity>('moderate');
  const [climate, setClimate] = useState<CalcClimate>('temperate');

  const ageNum = Number.parseInt(age, 10);
  const weightNum = Number.parseInt(weight, 10);
  const { ageOk, weightOk } = isValidCalcInput(ageNum, weightNum);
  const valid = ageOk && weightOk;

  const result = valid
    ? calculateDailyGoalOz({ age: ageNum, gender, weightLb: weightNum || 0, activity, climate })
    : null;

  const applyGoal = () => {
    if (!result) return;
    onApply(Math.round(ozToMl(result.recommendedOz)));
    onClose();
  };

  return (
    <div
      className="screen"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 30,
        background: 'linear-gradient(180deg, var(--sky-1), var(--sky-2) 45%, var(--sky-3))',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px' }}>
        <button onClick={onClose} aria-label="Back" className="icon-btn" style={{ width: 40, height: 40 }}>
          <BackIcon size={18} />
        </button>
        <h2 className="h-title" style={{ margin: 0, fontSize: 22 }}>Calculate my goal</h2>
      </div>

      <div className="scroll">
        <p className="muted" style={{ fontSize: 14, marginTop: 0 }}>
          Estimate a daily target from your body and routine. Activity and climate apply for ages 14+.
        </p>

        <Field label="Age (years)">
          <input
            style={{ ...fieldStyle, borderColor: ageOk ? 'var(--stroke)' : 'var(--behind)' }}
            type="number"
            inputMode="numeric"
            min={0}
            max={120}
            value={age}
            onChange={e => setAge(e.target.value)}
          />
        </Field>

        <Field label="Gender">
          <Segmented<CalcGender>
            segments={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]}
            value={gender}
            onChange={setGender}
          />
        </Field>

        <Field label="Weight (lb)">
          <input
            style={{ ...fieldStyle, borderColor: weightOk ? 'var(--stroke)' : 'var(--behind)' }}
            type="number"
            inputMode="numeric"
            min={1}
            max={1000}
            value={weight}
            onChange={e => setWeight(e.target.value)}
          />
        </Field>

        <Field label="Weekly activity level">
          <select style={fieldStyle} value={activity} onChange={e => setActivity(e.target.value as CalcActivity)}>
            {(Object.keys(ACTIVITY_LABELS) as CalcActivity[]).map(a => (
              <option key={a} value={a}>{ACTIVITY_LABELS[a]}</option>
            ))}
          </select>
        </Field>

        <Field label="Climate">
          <select style={fieldStyle} value={climate} onChange={e => setClimate(e.target.value as CalcClimate)}>
            {(Object.keys(CLIMATE_LABELS) as CalcClimate[]).map(c => (
              <option key={c} value={c}>{CLIMATE_LABELS[c]}</option>
            ))}
          </select>
        </Field>

        <div className="card" style={{ marginTop: 8 }}>
          <div className="section-label">Recommended daily intake</div>
          <div style={{ fontSize: 40, fontWeight: 800, color: 'var(--primary-dk)', margin: '4px 0' }}>
            {result ? result.display : '—'}
          </div>
          {result ? (
            <>
              <div className="muted" style={{ fontSize: 13, marginBottom: 8 }}>
                ≈ {toDisplay(Math.round(ozToMl(result.recommendedOz)), unit)} {unitLabel(unit)} in your units
              </div>
              {result.breakdown.map(([term, val]) => (
                <div key={term} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 14 }}>
                  <span className="muted">{term}</span>
                  <span style={{ fontWeight: 600 }}>{val}</span>
                </div>
              ))}
            </>
          ) : (
            <div className="muted" style={{ fontSize: 13 }}>Enter a valid age{ageNum >= 14 ? ' and weight' : ''} to see a target.</div>
          )}
        </div>
      </div>

      <div style={{ padding: 20 }}>
        <button className="btn-primary" onClick={applyGoal} disabled={!result} style={{ opacity: result ? 1 : 0.5 }}>
          Apply as my goal
        </button>
      </div>
    </div>
  );
}
