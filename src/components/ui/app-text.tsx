import { Sora } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';
import { Text, type TextProps, type TextStyle } from 'react-native';

export type TextVariant =
  | 'h1'
  | 'h2'
  | 'title'
  | 'subtitle'
  | 'body'
  | 'bodyStrong'
  | 'caption'
  | 'label'
  | 'tiny'
  | 'metric'
  | 'button';

export type TextTone =
  | 'default'
  | 'secondary'
  | 'muted'
  | 'primary'
  | 'amber'
  | 'danger'
  | 'onPrimary';

const VARIANTS: Record<TextVariant, TextStyle> = {
  h1: { fontFamily: Sora.bold, fontSize: 24, lineHeight: 30 },
  h2: { fontFamily: Sora.bold, fontSize: 20, lineHeight: 26 },
  title: { fontFamily: Sora.bold, fontSize: 16, lineHeight: 22 },
  subtitle: { fontFamily: Sora.semibold, fontSize: 15, lineHeight: 20 },
  body: { fontFamily: Sora.regular, fontSize: 13, lineHeight: 19 },
  bodyStrong: { fontFamily: Sora.semibold, fontSize: 13, lineHeight: 19 },
  caption: { fontFamily: Sora.regular, fontSize: 12, lineHeight: 17 },
  label: { fontFamily: Sora.semibold, fontSize: 11, lineHeight: 15 },
  tiny: { fontFamily: Sora.semibold, fontSize: 10, lineHeight: 14 },
  metric: { fontFamily: Sora.bold, fontSize: 22, lineHeight: 28 },
  button: { fontFamily: Sora.bold, fontSize: 15, lineHeight: 20 },
};

interface AppTextProps extends TextProps {
  variant?: TextVariant;
  tone?: TextTone;
  color?: string;
}

export function AppText({
  variant = 'body',
  tone = 'default',
  color,
  style,
  ...rest
}: AppTextProps) {
  const theme = useAppTheme();
  const toneColor: Record<TextTone, string> = {
    default: theme.colors.text,
    secondary: theme.colors.textSecondary,
    muted: theme.colors.muted,
    primary: theme.colors.primary,
    amber: theme.colors.secondary,
    danger: theme.colors.destructive,
    onPrimary: theme.colors.primaryForeground,
  };

  return <Text {...rest} style={[VARIANTS[variant], { color: color ?? toneColor[tone] }, style]} />;
}
