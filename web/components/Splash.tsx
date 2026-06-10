'use client';

import { useState } from 'react';
import { DropFillIcon } from './Icons';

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
      className="screen"
      onClick={dismissable ? () => onDismiss?.(dontShow) : undefined}
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        cursor: dismissable ? 'pointer' : 'default',
      }}
      role={dismissable ? 'button' : undefined}
      aria-label={dismissable ? 'Tap to continue' : undefined}
    >
      <div className="pop-in" style={{ textAlign: 'center', padding: 24 }}>
        <div
          style={{
            width: 112,
            height: 112,
            margin: '0 auto',
            borderRadius: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            background: 'linear-gradient(150deg, var(--water-top), var(--water-deep))',
            boxShadow:
              '0 20px 44px rgba(22,104,201,0.45), inset 0 2px 2px rgba(255,255,255,0.5)',
            animation: 'splashBob 3.2s ease-in-out infinite',
          }}
        >
          <DropFillIcon size={62} />
        </div>
        <div
          style={{
            fontSize: 42,
            fontWeight: 800,
            letterSpacing: '-1px',
            marginTop: 22,
            color: 'var(--text-hi)',
          }}
        >
          Hydrate Better
        </div>
        <div className="muted" style={{ marginTop: 8, fontSize: 16, fontWeight: 500 }}>
          Win your day early. Hydrate ahead.
        </div>
        {dismissable && (
          <div className="glass-pill" style={{ marginTop: 30, fontSize: 13 }}>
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

      <style>{`
        @keyframes splashBob {
          0%, 100% { transform: translateY(0) rotate(-2deg); }
          50% { transform: translateY(-10px) rotate(2deg); }
        }
      `}</style>
    </div>
  );
}
