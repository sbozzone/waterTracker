'use client';

import { formatMinuteOfDay } from '@/domain/time';

const roundBtn: React.CSSProperties = {
  width: 56,
  height: 56,
  borderRadius: 999,
  background: 'var(--surface-alt)',
  color: 'var(--primary-dk)',
  fontSize: 28,
  fontWeight: 700,
};

export function Stepper({
  value,
  onChange,
  step,
  min = 0,
  max = Infinity,
  format,
}: {
  value: number;
  onChange: (n: number) => void;
  step: number;
  min?: number;
  max?: number;
  format: (n: number) => string;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <button style={roundBtn} onClick={() => onChange(Math.max(min, value - step))} aria-label="Decrease">−</button>
      <div style={{ fontSize: 40, fontWeight: 800, minWidth: 160, textAlign: 'center' }}>{format(value)}</div>
      <button style={roundBtn} onClick={() => onChange(Math.min(max, value + step))} aria-label="Increase">+</button>
    </div>
  );
}

export function TimeStepper({
  value,
  onChange,
  step = 30,
  min = 12 * 60,
  max = 23 * 60 + 30,
}: {
  value: number;
  onChange: (n: number) => void;
  step?: number;
  min?: number;
  max?: number;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <button style={roundBtn} onClick={() => onChange(Math.max(min, value - step))} aria-label="Earlier">−</button>
      <div style={{ fontSize: 24, fontWeight: 700, minWidth: 160, textAlign: 'center' }}>{formatMinuteOfDay(value)}</div>
      <button style={roundBtn} onClick={() => onChange(Math.min(max, value + step))} aria-label="Later">+</button>
    </div>
  );
}

export interface Seg<T extends string> {
  value: T;
  label: string;
  sub?: string;
}

export function Segmented<T extends string>({
  segments,
  value,
  onChange,
}: {
  segments: Seg<T>[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div style={{ display: 'flex', gap: 4, background: 'var(--surface-alt)', borderRadius: 16, padding: 4 }}>
      {segments.map(s => {
        const active = s.value === value;
        return (
          <button
            key={s.value}
            onClick={() => onChange(s.value)}
            style={{
              flex: 1,
              padding: '12px 8px',
              borderRadius: 12,
              background: active ? 'var(--surface)' : 'transparent',
              color: active ? 'var(--primary-dk)' : 'var(--text-lo)',
              fontWeight: 600,
            }}
          >
            <div style={{ fontSize: 16 }}>{s.label}</div>
            {s.sub && <div style={{ fontSize: 12, color: active ? 'var(--primary)' : 'var(--text-lo)' }}>{s.sub}</div>}
          </button>
        );
      })}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      style={{
        width: 52,
        height: 30,
        borderRadius: 999,
        background: checked ? 'var(--primary)' : 'var(--ring)',
        position: 'relative',
        transition: 'background 0.2s',
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: 3,
          left: checked ? 25 : 3,
          width: 24,
          height: 24,
          borderRadius: 999,
          background: '#fff',
          transition: 'left 0.2s',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
        }}
      />
    </button>
  );
}
