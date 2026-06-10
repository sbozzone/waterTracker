/**
 * Time-of-day ambient theming. Ports the web's CSS-variable palettes
 * (--sky-1/2/3, --glow-a/b, --surface variants, --text-hi/lo, …) into a plain
 * theme object so React Native can switch palettes by phase.
 *
 * The `dayPhase()` mapping is intentionally identical to the web
 * (web/components/Ambient.tsx) so both clients tint to the same phase.
 */

export type DayPhase = 'dawn' | 'day' | 'dusk' | 'night';

/** Map an epoch ms to the ambient palette phase for that local hour. */
export function dayPhase(now: number): DayPhase {
  const h = new Date(now).getHours();
  if (h >= 5 && h < 10) return 'dawn';
  if (h >= 10 && h < 17) return 'day';
  if (h >= 17 && h < 21) return 'dusk';
  return 'night';
}

/** A resolved palette for one time-of-day phase. */
export interface PhasePalette {
  phase: DayPhase;
  /** Gradient stops for the sky backdrop (top → bottom). */
  sky: [string, string, string];
  /** Drifting ambient glow colors. */
  glowA: string;
  glowB: string;
  /** Glass surface fills (translucent). */
  surface: string;
  surfaceStrong: string;
  surfaceDim: string;
  /** Hairline stroke for glass edges. */
  stroke: string;
  /** Text colors over the ambient/glass. */
  textHi: string;
  textLo: string;
  textOnGlass: string;
  /** Progress track + rising bubbles. */
  track: string;
  bubble: string;
  /** Accent used for primary-dark text (lightens on dark phases). */
  primaryDk: string;
  /** Whether this phase shows night stars + a light status bar. */
  isDark: boolean;
}

// Fixed brand tokens shared across all phases (web :root).
export const brand = {
  primary: '#2f9bf2',
  accent: '#5fd4e8',
  ahead: '#34b27b',
  on: '#2f9bf2',
  behind: '#e8a33d',
  waterTop: '#59c2f7',
  waterMid: '#2f9bf2',
  waterDeep: '#1668c9',
} as const;

const PHASES: Record<DayPhase, PhasePalette> = {
  day: {
    phase: 'day',
    sky: ['#aee6ff', '#7fcdf9', '#4fa8ee'],
    glowA: 'rgba(255,255,255,0.65)',
    glowB: 'rgba(95,212,232,0.5)',
    surface: 'rgba(255,255,255,0.62)',
    surfaceStrong: 'rgba(255,255,255,0.88)',
    surfaceDim: 'rgba(255,255,255,0.34)',
    stroke: 'rgba(255,255,255,0.75)',
    textHi: '#0e2a40',
    textLo: '#38617e',
    textOnGlass: '#11405e',
    track: 'rgba(255,255,255,0.55)',
    bubble: 'rgba(255,255,255,0.5)',
    primaryDk: '#1d6fd1',
    isDark: false,
  },
  dawn: {
    phase: 'dawn',
    sky: ['#ffe3c2', '#ffb98f', '#6fb7ec'],
    glowA: 'rgba(255,240,214,0.85)',
    glowB: 'rgba(255,170,120,0.45)',
    surface: 'rgba(255,252,247,0.6)',
    surfaceStrong: 'rgba(255,253,250,0.9)',
    surfaceDim: 'rgba(255,252,247,0.32)',
    stroke: 'rgba(255,255,255,0.8)',
    textHi: '#2b2034',
    textLo: '#6c5a72',
    textOnGlass: '#443352',
    track: 'rgba(255,255,255,0.55)',
    bubble: 'rgba(255,255,255,0.5)',
    primaryDk: '#1d6fd1',
    isDark: false,
  },
  dusk: {
    phase: 'dusk',
    sky: ['#f7a47c', '#c66a9c', '#4b3d8f'],
    glowA: 'rgba(255,196,140,0.6)',
    glowB: 'rgba(150,90,180,0.45)',
    surface: 'rgba(46,28,78,0.42)',
    surfaceStrong: 'rgba(58,38,96,0.72)',
    surfaceDim: 'rgba(46,28,78,0.26)',
    stroke: 'rgba(255,255,255,0.28)',
    textHi: '#fff4ea',
    textLo: '#f6e3da',
    textOnGlass: '#ffe9d6',
    track: 'rgba(255,255,255,0.22)',
    bubble: 'rgba(255,255,255,0.35)',
    primaryDk: '#8fc6ff',
    isDark: true,
  },
  night: {
    phase: 'night',
    sky: ['#11214d', '#0b1740', '#060d28'],
    glowA: 'rgba(110,160,255,0.28)',
    glowB: 'rgba(60,200,230,0.22)',
    surface: 'rgba(28,48,102,0.4)',
    surfaceStrong: 'rgba(34,56,116,0.72)',
    surfaceDim: 'rgba(28,48,102,0.24)',
    stroke: 'rgba(150,190,255,0.26)',
    textHi: '#eaf2ff',
    textLo: '#9fb6dd',
    textOnGlass: '#d6e6ff',
    track: 'rgba(160,200,255,0.18)',
    bubble: 'rgba(190,220,255,0.3)',
    primaryDk: '#8fc6ff',
    isDark: true,
  },
};

export function paletteFor(phase: DayPhase): PhasePalette {
  return PHASES[phase];
}
