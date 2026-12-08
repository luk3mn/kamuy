import { ActivityIndicator, Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { useAppTheme } from '@/theme/use-app-theme';
import { AppText } from './app-text';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  left?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  left,
  style,
}: ButtonProps) {
  const theme = useAppTheme();
  const isDisabled = disabled || loading;

  const palette: Record<ButtonVariant, { bg: string; fg: string; border: string }> = {
    primary: {
      bg: theme.colors.primary,
      fg: theme.colors.primaryForeground,
      border: theme.colors.primary,
    },
    secondary: {
      bg: theme.colors.backgroundElement,
      fg: theme.colors.text,
      border: theme.border,
    },
    ghost: {
      bg: 'transparent',
      fg: theme.colors.textSecondary,
      border: 'transparent',
    },
    danger: {
      bg: theme.dangerTint,
      fg: theme.colors.destructive,
      border: theme.colors.destructive,
    },
  };

  const colors = palette[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        {
          minHeight: 52,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.bg,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: 8,
          paddingHorizontal: 16,
          opacity: isDisabled ? 0.55 : pressed ? 0.85 : 1,
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={colors.fg} />
      ) : (
        <>
          {left}
          <AppText variant="button" color={colors.fg}>
            {label}
          </AppText>
        </>
      )}
    </Pressable>
  );
}
