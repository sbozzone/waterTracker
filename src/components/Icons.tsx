/** Crisp SVG icons (stroke follows `color`) replacing emoji glyphs. Ported 1:1
 *  from the web icon set (web/components/Icons.tsx). */

import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

type IconProps = { size?: number; color?: string; strokeWidth?: number };

function stroked(size: number, color: string) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none' as const,
    stroke: color,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
}

export function DropIcon({ size = 20, color = '#fff', strokeWidth = 2 }: IconProps) {
  return (
    <Svg {...stroked(size, color)} strokeWidth={strokeWidth}>
      <Path d="M12 2.7 6.6 9.8a6.5 6.5 0 1 0 10.8 0L12 2.7Z" />
      <Path d="M9.4 13.5a3 3 0 0 0 1.8 2.8" opacity={0.6} />
    </Svg>
  );
}

export function DropFillIcon({ size = 20, color = '#fff' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d="M12 2.2 6.2 9.6a7 7 0 1 0 11.6 0L12 2.2Z" />
      <Path
        d="M9.1 13.6a3.3 3.3 0 0 0 2 3.1"
        stroke="rgba(255,255,255,0.75)"
        strokeWidth={1.8}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

export function ChartIcon({ size = 20, color = '#fff', strokeWidth = 2 }: IconProps) {
  return (
    <Svg {...stroked(size, color)} strokeWidth={strokeWidth}>
      <Path d="M4 19V5" opacity={0.5} />
      <Path d="M4 19h16" opacity={0.5} />
      <Path d="m7 14 3.5-4 3 2.5L18 7" />
      <Circle cx={18} cy={7} r={1.4} fill={color} stroke="none" />
    </Svg>
  );
}

export function GearIcon({ size = 20, color = '#fff', strokeWidth = 2 }: IconProps) {
  return (
    <Svg {...stroked(size, color)} strokeWidth={strokeWidth}>
      <Circle cx={12} cy={12} r={3.2} />
      <Path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.9 1.9M7.4 16.6l-1.9 1.9M18.5 18.5l-1.9-1.9M7.4 7.4 5.5 5.5" />
    </Svg>
  );
}

export function FlameIcon({ size = 16, color = '#ff9f43' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d="M12 22c4.2 0 7-2.9 7-6.8 0-2.6-1.4-4.6-2.8-6.3-1.2-1.5-2.4-2.9-2.7-4.9-.1-.6-.8-1-1.3-.6C10 4.9 9.6 7.6 9.8 9.5c-.7-.4-1.3-1.2-1.6-2-.2-.6-1-.8-1.4-.3C5.7 8.7 5 10.8 5 13.1 5 19.1 7.8 22 12 22Z" />
      <Path
        d="M12 22c2.3 0 3.8-1.6 3.8-3.7 0-1.4-.8-2.5-1.5-3.4-.6-.8-1.2-1.5-1.4-2.5-.1-.5-.7-.8-1.1-.4-1 1-1.4 2.3-1.3 3.4-.4-.3-.7-.6-.9-1-.2-.5-.9-.7-1.2-.2-.5.8-.8 1.8-.8 2.8 0 3.2 1.9 5 4.4 5Z"
        fill="rgba(255,255,255,0.5)"
      />
    </Svg>
  );
}

export function UndoIcon({ size = 18, color = '#fff', strokeWidth = 2 }: IconProps) {
  return (
    <Svg {...stroked(size, color)} strokeWidth={strokeWidth}>
      <Path d="M8 5 4 9l4 4" />
      <Path d="M4 9h10a6 6 0 0 1 0 12h-3" />
    </Svg>
  );
}

export function BackIcon({ size = 20, color = '#fff', strokeWidth = 2.2 }: IconProps) {
  return (
    <Svg {...stroked(size, color)} strokeWidth={strokeWidth}>
      <Path d="M15 4.5 7.5 12l7.5 7.5" />
    </Svg>
  );
}

export function BellIcon({ size = 18, color = '#fff', strokeWidth = 2 }: IconProps) {
  return (
    <Svg {...stroked(size, color)} strokeWidth={strokeWidth}>
      <Path d="M18 9a6 6 0 1 0-12 0c0 5-2 6.2-2 6.2h16S18 14 18 9Z" />
      <Path d="M10 19a2.2 2.2 0 0 0 4 0" />
    </Svg>
  );
}

export function BulbIcon({ size = 18, color = '#fff', strokeWidth = 2 }: IconProps) {
  return (
    <Svg {...stroked(size, color)} strokeWidth={strokeWidth}>
      <Path d="M9 18h6M10 21h4" />
      <Path d="M12 3a6 6 0 0 0-3.6 10.8c.8.6 1.3 1.3 1.5 2.2h4.2c.2-.9.7-1.6 1.5-2.2A6 6 0 0 0 12 3Z" />
    </Svg>
  );
}

export function MoonIcon({ size = 18, color = '#fff', strokeWidth = 2 }: IconProps) {
  return (
    <Svg {...stroked(size, color)} strokeWidth={strokeWidth}>
      <Path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
    </Svg>
  );
}

export function TrophyIcon({ size = 20, color = '#fff', strokeWidth = 2 }: IconProps) {
  return (
    <Svg {...stroked(size, color)} strokeWidth={strokeWidth}>
      <Path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0V4Z" />
      <Path d="M7 6H4.5c0 2.8 1 4.5 2.5 5M17 6h2.5c0 2.8-1 4.5-2.5 5" />
    </Svg>
  );
}
