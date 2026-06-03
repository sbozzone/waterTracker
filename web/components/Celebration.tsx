'use client';

import { useEffect, useMemo, useRef } from 'react';
import { playCelebration } from '~/lib/sound';

const COLORS = ['var(--primary)', 'var(--accent)', 'var(--ahead)', 'var(--behind)'];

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
      Array.from({ length: 70 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        dur: 1.8 + Math.random() * 1.4,
        color: COLORS[i % COLORS.length],
        rot: Math.random() * 360,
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
        background: 'rgba(10,42,58,0.45)',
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
            top: -20,
            left: `${c.left}%`,
            width: 8,
            height: 12,
            borderRadius: 2,
            background: c.color,
            transform: `rotate(${c.rot}deg)`,
            animation: `fall ${c.dur}s ${c.delay}s linear forwards`,
          }}
        />
      ))}
      <div className="card center" style={{ borderRadius: 32, maxWidth: 320 }}>
        <div style={{ fontSize: 56 }}>🎉</div>
        <h2 className="h-title" style={{ marginTop: 8 }}>Goal complete!</h2>
        <p className="muted" style={{ lineHeight: 1.5 }}>
          You hit your hydration goal — and you did it early. Your evening self is grateful. 🌊
        </p>
        <button className="btn-primary" onClick={onDismiss}>Nice!</button>
      </div>
      <style>{`@keyframes fall { to { top: 110%; transform: rotate(720deg);} }`}</style>
    </div>
  );
}
