import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
    primary: '#6366f1',
    primaryForeground: '#ffffff',
    secondary: '#f59e0b',
    secondaryForeground: '#111827',
    surface: '#f3f4f6',
    muted: '#9ca3af',
    destructive: '#ef4444',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
    primary: '#818cf8',
    primaryForeground: '#1e1b4b',
    secondary: '#fbbf24',
    secondaryForeground: '#1c1917',
    surface: '#1e293b',
    muted: '#64748b',
    destructive: '#f87171',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
export type ColorScheme = 'light' | 'dark';

export const Borders = {
  light: { border: '#E4E5EA', borderSubtle: '#ECEEF2', surfaceCard: '#FFFFFF' },
  dark: { border: '#2C2F36', borderSubtle: '#1F2127', surfaceCard: '#16181D' },
} as const;

export const Tints = {
  light: {
    primaryTint: '#6366F11A',
    amberTint: '#F59E0B1A',
    dangerTint: '#EF444418',
  },
  dark: {
    primaryTint: '#818CF822',
    amberTint: '#FBBF2420',
    dangerTint: '#F8717120',
  },
} as const;

/** Attribute accents — always rendered together with the 3-letter code. */
export const Attributes = {
  light: {
    strength: '#EF4444',
    vitality: '#10B981',
    focus: '#3B82F6',
    spirit: '#8B5CF6',
  },
  dark: {
    strength: '#F87171',
    vitality: '#34D399',
    focus: '#60A5FA',
    spirit: '#A78BFA',
  },
} as const;

export const AttributeTints = {
  light: {
    strength: '#EF44441A',
    vitality: '#10B9811A',
    focus: '#3B82F61A',
    spirit: '#8B5CF61A',
  },
  dark: {
    strength: '#F8717122',
    vitality: '#34D39922',
    focus: '#60A5FA22',
    spirit: '#A78BFA22',
  },
} as const;

export type AttributeKey = keyof typeof Attributes.light;

export const ATTRIBUTE_META: Record<
  AttributeKey,
  { code: 'STR' | 'VIT' | 'INT' | 'SPR'; label: string; firestoreKey: AttributeKey }
> = {
  strength: { code: 'STR', label: 'Força', firestoreKey: 'strength' },
  vitality: { code: 'VIT', label: 'Vitalidade', firestoreKey: 'vitality' },
  focus: { code: 'INT', label: 'Mente', firestoreKey: 'focus' },
  spirit: { code: 'SPR', label: 'Espírito', firestoreKey: 'spirit' },
};

export const Sora = {
  regular: 'Sora_400Regular',
  semibold: 'Sora_600SemiBold',
  bold: 'Sora_700Bold',
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: Sora.regular,
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: Sora.regular,
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: Sora.regular,
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  sheet: 28,
  pill: 999,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
