'use client';

import { useEffect, useRef, useState } from 'react';

interface Props {
  fraction: number; // 0..1 actual progress
  paceFraction: number; // 0..1 where the pace line says you should be
  color: string;
  centerLabel: string;
  centerSub: string;
  size?: number;
  /** Bump to fire a ripple ping on the orb (e.g. the entry count after a log). */
  pulseKey?: number;
}

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}

/** Repeating sine-ish wave: 2x viewport wide so it can slide -50% and loop. */
function wavePath(width: number, amp: number, wavelength: number, depth: number) {
  let d = 'M0 0';
  for (let x = 0; x < width; x += wavelength) {
    d += ` q ${wavelength / 4} ${-amp * 2} ${wavelength / 2} 0 t ${wavelength / 2} 0`;
  }
  return `${d} v ${depth} H 0 Z`;
}

/** Eases the big center number toward its target so logs feel like a fill-up. */
function useCountUp(target: number, ms = 700) {
  const [value, setValue] = useState(target);
  const fromRef = useRef(target);
  useEffect(() => {
    const from = fromRef.current;
    if (from === target || !Number.isFinite(target)) {
      fromRef.current = target;
      setValue(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = clamp01((t - t0) / ms);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(from + (target - from) * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

/**
 * The hero "water orb": a glass sphere filling with animated waves, wrapped in
 * a progress arc with a pace tick. Same public API as the old flat ring.
 */
export function Ring({
  fraction,
  paceFraction,
  color,
  centerLabel,
  centerSub,
  size = 270,
  pulseKey,
}: Props) {
  const f = clamp01(fraction);

  // Geometry (all in a 270-unit viewBox, scaled by `size`).
  const vb = 270;
  const c = vb / 2;
  const arcR = 126;
  const arcW = 9;
  const orbR = 106;
  const circ = 2 * Math.PI * arcR;

  const ang = 2 * Math.PI * clamp01(paceFraction);
  const tickX = c + arcR * Math.sin(ang);
  const tickY = c - arcR * Math.cos(ang);

  // Water level: y-offset of the wave group (orb top = c-orbR, bottom = c+orbR).
  const waterY = c + orbR - f * orbR * 2;
  const waveW = vb * 2;

  const target = parseFloat(centerLabel);
  const counted = useCountUp(Number.isFinite(target) ? target : 0);
  const display = Number.isFinite(target)
    ? (Number.isInteger(target) ? Math.round(counted).toString() : counted.toFixed(1))
    : centerLabel;

  // Flip center text to white once the waterline passes behind it.
  const overWater = f > 0.52;

  const bubbles = [
    { x: c - 34, delay: 0, r: 4 },
    { x: c + 10, delay: 1.2, r: 3 },
    { x: c + 38, delay: 2.1, r: 5 },
    { x: c - 8, delay: 2.8, r: 2.5 },
  ];

  return (
    <div style={{ width: size, height: size, position: 'relative' }}>
      <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--water-top)" />
            <stop offset="55%" stopColor="var(--water-mid)" />
            <stop offset="100%" stopColor="var(--water-deep)" />
          </linearGradient>
          <linearGradient id="waterGradBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.75" />
            <stop offset="100%" stopColor="var(--water-mid)" stopOpacity="0.75" />
          </linearGradient>
          <clipPath id="orbClip">
            <circle cx={c} cy={c} r={orbR} />
          </clipPath>
        </defs>

        {/* progress arc */}
        <circle cx={c} cy={c} r={arcR} stroke="var(--track)" strokeWidth={arcW} fill="none" />
        <circle
          cx={c}
          cy={c}
          r={arcR}
          stroke={color}
          strokeWidth={arcW}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - f)}
          transform={`rotate(-90 ${c} ${c})`}
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.22,1,0.36,1), stroke 0.4s ease' }}
        />
        {/* pace tick */}
        <circle
          cx={tickX}
          cy={tickY}
          r={arcW / 2 + 3.5}
          fill="var(--surface-strong)"
          stroke={color}
          strokeWidth={3}
          style={{ transition: 'stroke 0.4s ease' }}
        />

        {/* glass orb */}
        <circle
          cx={c}
          cy={c}
          r={orbR}
          fill="rgba(255,255,255,0.16)"
          stroke="var(--stroke)"
          strokeWidth={1.5}
        />

        {/* water fill */}
        <g clipPath="url(#orbClip)">
          <g style={{ transform: `translateY(${waterY}px)`, transition: 'transform 0.9s cubic-bezier(0.22,1,0.36,1)' }}>
            <path
              className="wave"
              d={wavePath(waveW, 7, 90, vb + 40)}
              fill="url(#waterGradBack)"
              style={{ animationDuration: '5.5s', transformBox: 'fill-box' }}
            />
            <path
              className="wave"
              d={wavePath(waveW, 5, 64, vb + 40)}
              fill="url(#waterGrad)"
              style={{ animationDuration: '3.4s', transformBox: 'fill-box' }}
            />
          </g>
          {f > 0.06 &&
            bubbles.map((b, i) => (
              <circle
                key={i}
                className="orb-bubble"
                cx={b.x}
                cy={c + orbR - 14}
                r={b.r}
                fill="rgba(255,255,255,0.55)"
                style={
                  {
                    animationDelay: `${b.delay}s`,
                    '--rise': `${-Math.max(24, f * orbR * 2 - 26)}px`,
                  } as React.CSSProperties
                }
              />
            ))}
        </g>

        {/* glass highlight */}
        <ellipse
          cx={c - 42}
          cy={c - 62}
          rx={26}
          ry={13}
          fill="rgba(255,255,255,0.3)"
          transform={`rotate(-34 ${c - 42} ${c - 62})`}
        />

        {/* log ripple ping */}
        {pulseKey ? (
          <circle
            key={pulseKey}
            className="orb-ping"
            cx={c}
            cy={c}
            r={orbR}
            fill="none"
            stroke={color}
            strokeWidth={2.5}
          />
        ) : null}
      </svg>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            fontSize: 52,
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: '-1px',
            color: overWater ? '#fff' : 'var(--text-hi)',
            textShadow: overWater ? '0 2px 14px rgba(10,60,120,0.45)' : 'none',
            transition: 'color 0.5s ease, text-shadow 0.5s ease',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {display}
        </div>
        <div
          style={{
            fontSize: 14,
            fontWeight: 600,
            marginTop: 6,
            color: overWater ? 'rgba(255,255,255,0.85)' : 'var(--text-lo)',
            textShadow: overWater ? '0 1px 8px rgba(10,60,120,0.4)' : 'none',
            transition: 'color 0.5s ease',
          }}
        >
          {centerSub}
        </div>
      </div>
    </div>
  );
}
