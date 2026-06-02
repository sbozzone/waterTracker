'use client';

interface Props {
  fraction: number; // 0..1 actual progress
  paceFraction: number; // 0..1 where the pace line says you should be
  color: string;
  centerLabel: string;
  centerSub: string;
  size?: number;
}

/** Circular progress ring with a pace tick, mirroring the native WaterRing. */
export function Ring({
  fraction,
  paceFraction,
  color,
  centerLabel,
  centerSub,
  size = 240,
}: Props) {
  const sw = 18;
  const r = (size - sw) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(1, Math.max(0, fraction)));

  const ang = 2 * Math.PI * Math.min(1, Math.max(0, paceFraction));
  const tickX = cx + r * Math.sin(ang);
  const tickY = cy - r * Math.cos(ang);

  return (
    <div style={{ width: size, height: size, position: 'relative' }}>
      <svg width={size} height={size}>
        <circle cx={cx} cy={cy} r={r} stroke="var(--ring)" strokeWidth={sw} fill="none" />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          stroke={color}
          strokeWidth={sw}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{ transition: 'stroke-dashoffset 0.7s ease, stroke 0.3s ease' }}
        />
        <circle cx={tickX} cy={tickY} r={sw / 2 + 2} fill="#fff" stroke="var(--behind)" strokeWidth={3} />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ fontSize: 46, fontWeight: 800, color: 'var(--text-hi)' }}>{centerLabel}</div>
        <div style={{ fontSize: 13, color: 'var(--text-lo)', marginTop: 4 }}>{centerSub}</div>
      </div>
    </div>
  );
}
