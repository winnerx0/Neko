/**
 * Spacing tokens aligned with org.nekomanga.presentation.theme.Size.
 */
export const Size = {
  none: 0,
  tiny: 2,
  extraSmall: 4,
  small: 8,
  smedium: 12,
  medium: 16,
  large: 24,
  extraLarge: 32,
  huge: 48,
} as const;

export interface ColorScheme {
  readonly primary: string;
  readonly onPrimary: string;
  readonly surface: string;
  readonly surfaceVariant: string;
  readonly onSurface: string;
  readonly onSurfaceVariant: string;
  readonly outline: string;
}

export const LightColorScheme: ColorScheme = {
  primary: '#C0003A',
  onPrimary: '#FFFFFF',
  surface: '#FFFBFF',
  surfaceVariant: '#F4DDE0',
  onSurface: '#201A1B',
  onSurfaceVariant: '#524346',
  outline: '#857376',
};

export const DarkColorScheme: ColorScheme = {
  primary: '#FFB2BF',
  onPrimary: '#67001B',
  surface: '#141213',
  surfaceVariant: '#524346',
  onSurface: '#ECE0E1',
  onSurfaceVariant: '#D7C1C4',
  outline: '#9F8C8F',
};

export const AmoledColorScheme: ColorScheme = {
  ...DarkColorScheme,
  surface: '#000000',
};
