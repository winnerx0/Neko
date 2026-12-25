import React, { createContext, useContext, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

import {
  AmoledColorScheme,
  DarkColorScheme,
  LightColorScheme,
  type ColorScheme,
} from './tokens';

export type ThemeMode = 'system' | 'light' | 'dark' | 'amoled';

export function resolveColorScheme(
  mode: ThemeMode,
  systemScheme: string | null | undefined,
): { readonly colors: ColorScheme; readonly isDark: boolean } {
  if (mode === 'amoled') {
    return { colors: AmoledColorScheme, isDark: true };
  }
  if (mode === 'dark') {
    return { colors: DarkColorScheme, isDark: true };
  }
  if (mode === 'light') {
    return { colors: LightColorScheme, isDark: false };
  }
  const isDark = systemScheme === 'dark';
  return { colors: isDark ? DarkColorScheme : LightColorScheme, isDark };
}

export function getGridColumns(windowWidth: number): number {
  if (windowWidth >= 900) {
    return 5;
  }
  if (windowWidth >= 600) {
    return 4;
  }
  return 3;
}

export const TABLET_BREAKPOINT_WIDTH = 600;

interface ThemeContextValue {
  readonly mode: ThemeMode;
  readonly colors: ColorScheme;
  readonly isDark: boolean;
  readonly setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  readonly initialMode?: ThemeMode;
  readonly children: React.ReactNode;
}

export function ThemeProvider({
  initialMode = 'system',
  children,
}: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>(initialMode);

  const value = useMemo<ThemeContextValue>(() => {
    const resolved = resolveColorScheme(mode, systemScheme);
    return {
      mode,
      colors: resolved.colors,
      isDark: resolved.isDark,
      setMode,
    };
  }, [mode, systemScheme]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
