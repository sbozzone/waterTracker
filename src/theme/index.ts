/** Calming, water-inspired design tokens — "Liquid Glass" design system. */

import type { PaceStatus } from '@/domain/types';

export const colors = {
  bg: '#F4FAFD',
  surface: '#FFFFFF',
  surfaceAlt: '#EAF4FB',
  primary: '#3FA9F5',
  primaryDk: '#2E7CD6',
  accent: '#7FD8E8',
  ahead: '#4FB477',
  on: '#3FA9F5',
  behind: '#E8A33D', // warm amber — encouraging, never alarming red
  textHi: '#16323F',
  textLo: '#5B7888',
  ring: '#D6ECF7',
  white: '#FFFFFF',
  shadow: '#0A2A3A',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;

export const radius = { sm: 8, md: 16, lg: 24, xl: 32, pill: 999 } as const;

export const typography = {
  display: { fontSize: 44, fontWeight: '800' as const, letterSpacing: -0.5 },
  title: { fontSize: 24, fontWeight: '700' as const },
  subtitle: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 16, fontWeight: '400' as const },
  caption: { fontSize: 13, fontWeight: '500' as const },
} as const;

export const paceColor = (status: PaceStatus): string => colors[status];

export const shadow = {
  shadowColor: colors.shadow,
  shadowOpacity: 0.08,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 },
  elevation: 3,
};

export * from './phases';
export * from './ThemeContext';
