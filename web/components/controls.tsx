'use client';

import { useState } from 'react';
import { formatMinuteOfDay } from '@/domain/time';

const roundBtn: React.CSSProperties = {
  width: 56,
  height: 56,
  borderRadius: 999,
  background: 'var(--surface)',
  border: '1px solid var(--stroke)',
  boxShadow: 'var(--shadow-soft)',
  color: 'var(--primary-dk)',
  fontSize: 28,
  fontWeight: 700,
  transition: 'transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1)',
};

const centerStyle: React.CSSProperties = {
  fontSize: 40,
  fontWeight: 800,
  width: 180,
  textAlign: 'center',
  color: 'var(--text-hi)',
  fontFamily: 'inherit',
};

export function Stepper({
  value,
  onChange,
  step,
  min = 0,
  max = Infinity,
  format,
  parseInput,
  inputValue,
}: {
  value: number;
  onChange: (n: number) => void;
  step: number;
  min?: number;
  max?: number;
  format: (n: number) => string;
  /** Convert typed text into a stored value (or null if invalid). Enables typing. */
  parseInput?: (text: string) => number | null;
  /** The editable string shown in the input for the current value. */
  inputValue?: (value: number) => string;
}) {
  const editable = !!(parseInput && inputValue);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  const startEditing = () => {
    if (!editable) return;
    setDraft(inputValue!(value));
    setEditing(true);
  };

  const commit = () => {
    setEditing(false);
    const parsed = parseInput!(draft);
    if (parsed == null || Number.isNaN(parsed)) return; // invalid → revert
    onChange(clamp(parsed));
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <button style={roundBtn} onClick={() => onChange(clamp(value - step))} aria-label="Decrease">−</button>
      {editable && editing ? (
        <input
          autoFocus
          type="number"
          inputMode="decimal"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onBlur={commit}
          onFocus={e => e.target.select()}
          onKeyDown={e => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
            else if (e.key === 'Escape') setEditing(false);
          }}
          aria-label="Edit value"
          style={{
            ...centerStyle,
            border: 'none',
            borderBottom: '2px solid var(--primary)',
            background: 'transparent',
            padding: 0,
          }}
        />
      ) : (
        <button
          onClick={startEditing}
          aria-label={editable ? 'Tap to edit value' : undefined}
          style={{ ...centerStyle, background: 'transparent', cursor: editable ? 'text' : 'default' }}
        >
          {format(value)}
        </button>
      )}
      <button style={roundBtn} onClick={() => onChange(clamp(value + step))} aria-label="Increase">+</button>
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
    <div
      style={{
        display: 'flex',
        gap: 4,
        background: 'var(--surface-dim)',
        border: '1px solid var(--stroke)',
        borderRadius: 18,
        padding: 4,
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}
    >
      {segments.map(s => {
        const active = s.value === value;
        return (
          <button
            key={s.value}
            onClick={() => onChange(s.value)}
            style={{
              flex: 1,
              padding: '12px 8px',
              borderRadius: 14,
              background: active ? 'var(--surface-strong)' : 'transparent',
              color: active ? 'var(--primary-dk)' : 'var(--text-lo)',
              fontWeight: 700,
              boxShadow: active ? 'var(--shadow-soft)' : 'none',
              transition: 'background 0.25s ease, box-shadow 0.25s ease, color 0.25s ease',
            }}
          >
            <div style={{ fontSize: 15.5 }}>{s.label}</div>
            {s.sub && <div style={{ fontSize: 12, fontWeight: 600, color: active ? 'var(--primary-dk)' : 'var(--text-lo)', opacity: 0.85 }}>{s.sub}</div>}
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
        background: checked
          ? 'linear-gradient(135deg, var(--water-top), var(--water-deep))'
          : 'var(--track)',
        border: '1px solid var(--stroke)',
        position: 'relative',
        transition: 'background 0.25s ease',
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
