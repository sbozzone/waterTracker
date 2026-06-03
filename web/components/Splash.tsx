'use client';

import { useState } from 'react';

export function Splash({
  dismissable = false,
  onDismiss,
}: {
  /** Once true, the splash stays up until the user taps to continue. */
  dismissable?: boolean;
  /** Called on tap; `dontShowAgain` reflects the checkbox. */
  onDismiss?: (dontShowAgain: boolean) => void;
}) {
  const [dontShow, setDontShow] = useState(false);

  return (
    <div
      className="phone"
      onClick={dismissable ? () => onDismiss?.(dontShow) : undefined}
      style={{
        background: 'linear-gradient(180deg,#EAF6FD,#D6ECF7)',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: dismissable ? 'pointer' : 'default',
      }}
      role={dismissable ? 'button' : undefined}
      aria-label={dismissable ? 'Tap to continue' : undefined}
    >
      <div className="fade-in" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 80, lineHeight: 1 }}>💧</div>
        <div style={{ fontSize: 44, fontWeight: 800, color: 'var(--primary-dk)', letterSpacing: -0.5, marginTop: 12 }}>
          Hydrate Better
        </div>
        <div className="muted" style={{ marginTop: 8 }}>Win your day early. Hydrate ahead.</div>
        {dismissable && (
          <div className="muted" style={{ marginTop: 28, fontSize: 13, opacity: 0.8 }}>
            Tap anywhere to continue
          </div>
        )}
      </div>

      {dismissable && (
        <label
          onClick={e => e.stopPropagation()}
          style={{
            position: 'absolute',
            bottom: 28,
            left: 0,
            right: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            fontSize: 14,
            color: 'var(--text-lo)',
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={dontShow}
            onChange={e => setDontShow(e.target.checked)}
            style={{ width: 18, height: 18, accentColor: 'var(--primary)' }}
          />
          Don&apos;t show this again
        </label>
      )}
    </div>
  );
}
