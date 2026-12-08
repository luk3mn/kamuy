import {
  AttributeTints,
  Attributes,
  Borders,
  Colors,
  Tints,
  type AttributeKey,
  type ColorScheme,
} from '@/theme/tokens';
import { useTheme as useThemeSwitch } from '@/shared/ui/organisms/theme-switch/hooks';
import { ThemeMode } from '@/shared/ui/organisms/theme-switch/types';

export function useAppTheme() {
  const { theme, setTheme, isDark } = useThemeSwitch();
  const scheme: ColorScheme = theme === ThemeMode.Dark ? 'dark' : 'light';
  const colors = Colors[scheme];

  return {
    scheme,
    isDark,
    setTheme,
    colors,
    border: Borders[scheme].border,
    borderSubtle: Borders[scheme].borderSubtle,
    surfaceCard: Borders[scheme].surfaceCard,
    primaryTint: Tints[scheme].primaryTint,
    amberTint: Tints[scheme].amberTint,
    dangerTint: Tints[scheme].dangerTint,
    attributes: Attributes[scheme],
    attributeTints: AttributeTints[scheme],
    attributeColor: (key: AttributeKey) => Attributes[scheme][key],
    attributeTint: (key: AttributeKey) => AttributeTints[scheme][key],
  };
}

export type AppTheme = ReturnType<typeof useAppTheme>;
