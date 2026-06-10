/**
 * Injects the active time-of-day palette into the tree via context, and exposes
 * a reduced-motion flag (the RN analogue of the web's prefers-reduced-motion).
 */

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AccessibilityInfo } from 'react-native';
import { useNow } from '@/hooks/useNow';
import { brand, dayPhase, paletteFor, type PhasePalette } from './phases';

interface ThemeValue extends PhasePalette {
  /** Honor the OS "reduce motion" setting (falls back to false). */
  reduceMotion: boolean;
  brand: typeof brand;
}

const fallback: ThemeValue = {
  ...paletteFor('day'),
  reduceMotion: false,
  brand,
};

const ThemeContext = createContext<ThemeValue>(fallback);

/**
 * Tracks the OS "reduce motion" accessibility setting. On platforms/mocks where
 * the API is unavailable this safely resolves to `false` (motion on).
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let mounted = true;
    const api = AccessibilityInfo as unknown as {
      isReduceMotionEnabled?: () => Promise<boolean>;
      addEventListener?: (
        event: string,
        handler: (v: boolean) => void,
      ) => { remove: () => void } | void;
    };

    if (typeof api.isReduceMotionEnabled === 'function') {
      api.isReduceMotionEnabled().then(v => {
        if (mounted) {
          setReduced(!!v);
        }
      });
    }

    const sub = api.addEventListener?.('reduceMotionChanged', (v: boolean) => {
      if (mounted) {
        setReduced(!!v);
      }
    });

    return () => {
      mounted = false;
      if (sub && typeof sub === 'object' && 'remove' in sub) {
        sub.remove();
      }
    };
  }, []);

  return reduced;
}

export function ThemeProvider({
  children,
  /** Override the clock for previewing phases in dev (epoch ms). */
  now: nowOverride,
}: {
  children: React.ReactNode;
  now?: number;
}) {
  // Re-evaluate the phase roughly every minute so the palette tracks the clock.
  const tick = useNow(60_000);
  const now = nowOverride ?? tick;
  const reduceMotion = useReducedMotion();

  const value = useMemo<ThemeValue>(() => {
    const palette = paletteFor(dayPhase(now));
    return { ...palette, reduceMotion, brand };
  }, [now, reduceMotion]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Active palette + brand tokens + reduced-motion flag. */
export function useTheme(): ThemeValue {
  return useContext(ThemeContext);
}
