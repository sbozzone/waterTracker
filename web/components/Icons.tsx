/** Crisp inline SVG icons (stroke follows currentColor) replacing emoji glyphs. */

type IconProps = { size?: number; strokeWidth?: number };

function base(size: number) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };
}

export function DropIcon({ size = 20, strokeWidth = 2 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth}>
      <path d="M12 2.7 6.6 9.8a6.5 6.5 0 1 0 10.8 0L12 2.7Z" />
      <path d="M9.4 13.5a3 3 0 0 0 1.8 2.8" opacity={0.6} />
    </svg>
  );
}

export function DropFillIcon({ size = 20 }: IconProps) {
  return (
    <svg {...base(size)} stroke="none" fill="currentColor">
      <path d="M12 2.2 6.2 9.6a7 7 0 1 0 11.6 0L12 2.2Z" />
      <path
        d="M9.1 13.6a3.3 3.3 0 0 0 2 3.1"
        stroke="rgba(255,255,255,0.75)"
        strokeWidth={1.8}
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function ChartIcon({ size = 20, strokeWidth = 2 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth}>
      <path d="M4 19V5" opacity={0.5} />
      <path d="M4 19h16" opacity={0.5} />
      <path d="m7 14 3.5-4 3 2.5L18 7" />
      <circle cx={18} cy={7} r={1.4} fill="currentColor" stroke="none" />
    </svg>
  );
}

export function GearIcon({ size = 20, strokeWidth = 2 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth}>
      <circle cx={12} cy={12} r={3.2} />
      <path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.9 1.9M7.4 16.6l-1.9 1.9M18.5 18.5l-1.9-1.9M7.4 7.4 5.5 5.5" />
    </svg>
  );
}

export function FlameIcon({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)} stroke="none" fill="currentColor">
      <path d="M12 22c4.2 0 7-2.9 7-6.8 0-2.6-1.4-4.6-2.8-6.3-1.2-1.5-2.4-2.9-2.7-4.9-.1-.6-.8-1-1.3-.6C10 4.9 9.6 7.6 9.8 9.5c-.7-.4-1.3-1.2-1.6-2-.2-.6-1-.8-1.4-.3C5.7 8.7 5 10.8 5 13.1 5 19.1 7.8 22 12 22Z" />
      <path
        d="M12 22c2.3 0 3.8-1.6 3.8-3.7 0-1.4-.8-2.5-1.5-3.4-.6-.8-1.2-1.5-1.4-2.5-.1-.5-.7-.8-1.1-.4-1 1-1.4 2.3-1.3 3.4-.4-.3-.7-.6-.9-1-.2-.5-.9-.7-1.2-.2-.5.8-.8 1.8-.8 2.8 0 3.2 1.9 5 4.4 5Z"
        fill="rgba(255,255,255,0.5)"
      />
    </svg>
  );
}

export function UndoIcon({ size = 18, strokeWidth = 2 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth}>
      <path d="M8 5 4 9l4 4" />
      <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
    </svg>
  );
}

export function BackIcon({ size = 20, strokeWidth = 2.2 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth}>
      <path d="M15 4.5 7.5 12l7.5 7.5" />
    </svg>
  );
}

export function XIcon({ size = 14, strokeWidth = 2.4 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function BellIcon({ size = 18, strokeWidth = 2 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth}>
      <path d="M18 9a6 6 0 1 0-12 0c0 5-2 6.2-2 6.2h16S18 14 18 9Z" />
      <path d="M10 19a2.2 2.2 0 0 0 4 0" />
    </svg>
  );
}

export function BulbIcon({ size = 18, strokeWidth = 2 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth}>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.6 10.8c.8.6 1.3 1.3 1.5 2.2h4.2c.2-.9.7-1.6 1.5-2.2A6 6 0 0 0 12 3Z" />
    </svg>
  );
}

export function MoonIcon({ size = 18, strokeWidth = 2 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth}>
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
    </svg>
  );
}

export function SunIcon({ size = 18, strokeWidth = 2 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth}>
      <circle cx={12} cy={12} r={4} />
      <path d="M12 2.5v2M12 19.5v2M21.5 12h-2M4.5 12h-2M18.7 5.3l-1.4 1.4M6.7 16.3l-1.4 1.4M18.7 18.7l-1.4-1.4M6.7 7.7 5.3 6.3" />
    </svg>
  );
}

export function CheckIcon({ size = 16, strokeWidth = 2.6 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth}>
      <path d="m4.5 12.5 5 5L19.5 7" />
    </svg>
  );
}

export function TrophyIcon({ size = 20, strokeWidth = 2 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth}>
      <path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0V4Z" />
      <path d="M7 6H4.5a0 0 0 0 0 0 0c0 2.8 1 4.5 2.5 5M17 6h2.5c0 2.8-1 4.5-2.5 5" />
    </svg>
  );
}
