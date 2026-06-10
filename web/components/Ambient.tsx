'use client';

import { useMemo } from 'react';

export type DayPhase = 'dawn' | 'day' | 'dusk' | 'night';

/** Map an epoch ms to the ambient palette phase for that local hour. */
export function dayPhase(now: number): DayPhase {
  const h = new Date(now).getHours();
  if (h >= 5 && h < 10) return 'dawn';
  if (h >= 10 && h < 17) return 'day';
  if (h >= 17 && h < 21) return 'dusk';
  return 'night';
}

/** Deterministic pseudo-random in [0,1) so SSR and client markup agree. */
function rand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * The animated backdrop behind every screen: two drifting light glows, a slow
 * stream of rising bubbles, and (at night) a field of twinkling stars.
 */
export function Ambient({ phase }: { phase: DayPhase }) {
  // Values are rounded to 2 decimals so the SSR markup and client hydration
  // produce byte-identical style strings.
  const bubbles = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        left: `${(4 + rand(i) * 92).toFixed(2)}%`,
        size: `${(5 + rand(i + 30) * 14).toFixed(2)}px`,
        duration: `${(11 + rand(i + 60) * 14).toFixed(2)}s`,
        delay: `${(-rand(i + 90) * 22).toFixed(2)}s`,
      })),
    [],
  );
  const stars = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        left: `${(rand(i + 7) * 96).toFixed(2)}%`,
        top: `${(rand(i + 47) * 55).toFixed(2)}%`,
        delay: `${(rand(i + 87) * 3.6).toFixed(2)}s`,
      })),
    [],
  );

  return (
    <div className="ambient" aria-hidden>
      <div className="glow glow-a" />
      <div className="glow glow-b" />
      {bubbles.map((b, i) => (
        <span
          key={i}
          className="bubble"
          style={{
            left: b.left,
            width: b.size,
            height: b.size,
            animationDuration: b.duration,
            animationDelay: b.delay,
          }}
        />
      ))}
      {phase === 'night' &&
        stars.map((s, i) => (
          <span
            key={`s${i}`}
            className="star"
            style={{ left: s.left, top: s.top, animationDelay: s.delay }}
          />
        ))}
    </div>
  );
}
