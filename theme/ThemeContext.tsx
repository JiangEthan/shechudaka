import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getThemeMode, saveThemeMode } from '@/storage/settings';
import { DarkColors, LightColors, ThemeColors } from './colors';

export type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  mode: ThemeMode;
  colors: ThemeColors;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('light');

  useEffect(() => {
    let mounted = true;
    getThemeMode()
      .then((savedMode) => {
        if (mounted) setMode(savedMode);
      })
      .catch(() => {
        if (mounted) setMode('light');
      });

    return () => {
      mounted = false;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setMode((current) => {
      const nextMode: ThemeMode = current === 'light' ? 'dark' : 'light';
      saveThemeMode(nextMode).catch(() => undefined);
      return nextMode;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(() => ({
    mode,
    colors: mode === 'dark' ? DarkColors : LightColors,
    toggleTheme,
  }), [mode, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
