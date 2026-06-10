'use client';

import { useEffect, useMemo, useRef } from 'react';
import { playCelebration } from '~/lib/sound';
import { TrophyIcon } from './Icons';

const COLORS = ['#4fc0f8', '#5fd4e8', '#34b27b', '#ffd166', '#ff9f6e', '#b794f6'];

export function Celebration({
  visible,
  soundEnabled,
  onDismiss,
}: {
  visible: boolean;
  soundEnabled: boolean;
  onDismiss: () => void;
}) {
  const played = useRef(false);
  useEffect(() => {
    if (visible && !played.current) {
      played.current = true;
      if (soundEnabled) playCelebration();
    }
    if (!visible) played.current = false;
  }, [visible, soundEnabled]);

  const confetti = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        dur: 2 + Math.random() * 1.8,
        color: COLORS[i % COLORS.length],
        rot: Math.random() * 360,
        sway: 18 + Math.random() * 42,
        w: 7 + Math.random() * 5,
        round: i % 4 === 0,
      })),
    [],
  );

  if (!visible) return null;
  return (
    <div
      onClick={onDismiss}
      style={{
        position: 'absolute',
        inset: 0,
        background: 'rgba(6, 22, 48, 0.55)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        zIndex: 50,
        overflow: 'hidden',
      }}
    >
      {confetti.map((c, i) => (
        <span
          key={i}
          style={{
            position: 'absolute',
            top: -24,
            left: `${c.left}%`,
            width: c.w,
            height: c.round ? c.w : c.w * 1.6,
            borderRadius: c.round ? 999 : 2,
            background: c.color,
            transform: `rotate(${c.rot}deg)`,
            animation: `confettiFall ${c.dur}s ${c.delay}s cubic-bezier(0.3,0.4,0.6,0.9) forwards`,
            ['--sway' as string]: `${c.sway * (i % 2 === 0 ? 1 : -1)}px`,
          }}
        />
      ))}

      <div
        className="card center pop-in"
        style={{
          borderRadius: 34,
          maxWidth: 330,
          background: 'var(--surface-strong)',
          position: 'relative',
        }}
      >
        <div
          style={{
            width: 88,
            height: 88,
            margin: '0 auto',
            borderRadius: 999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            background: 'linear-gradient(140deg, #ffd166, #ff9f6e)',
            boxShadow: '0 0 0 10px rgba(255, 209, 102, 0.22), 0 14px 30px rgba(255, 159, 110, 0.45)',
            animation: 'trophyPulse 2s ease-in-out infinite',
          }}
        >
          <TrophyIcon size={44} strokeWidth={1.8} />
        </div>
        <h2 className="h-title" style={{ marginTop: 16 }}>Goal complete!</h2>
        <p className="muted" style={{ lineHeight: 1.5 }}>
          You hit your hydration goal — and you did it early. Your evening self is grateful.
        </p>
        <button className="btn-primary" style={{ height: 54 }} onClick={onDismiss}>
          Keep it flowing
        </button>
      </div>

      <style>{`
        @keyframes confettiFall {
          0% { top: -24px; opacity: 1; }
          100% { top: 110%; transform: translateX(var(--sway, 24px)) rotate(720deg); opacity: 0.85; }
        }
        @keyframes trophyPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.06); }
        }
      `}</style>
    </div>
  );
}
