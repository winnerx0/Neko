import { getGridColumns, resolveColorScheme } from '../src/theme/ThemeContext';
import {
  AmoledColorScheme,
  DarkColorScheme,
  LightColorScheme,
} from '../src/theme/tokens';

describe('theme and adaptive layout helpers', () => {
  test('resolveColorScheme resolves system, light, dark, and amoled', () => {
    expect(resolveColorScheme('system', 'dark')).toEqual({
      colors: DarkColorScheme,
      isDark: true,
    });
    expect(resolveColorScheme('system', 'light')).toEqual({
      colors: LightColorScheme,
      isDark: false,
    });
    expect(resolveColorScheme('amoled', 'light')).toEqual({
      colors: AmoledColorScheme,
      isDark: true,
    });
  });

  test('getGridColumns adapts to compact, medium, and expanded widths', () => {
    expect(getGridColumns(390)).toBe(3);
    expect(getGridColumns(720)).toBe(4);
    expect(getGridColumns(1080)).toBe(5);
  });
});
