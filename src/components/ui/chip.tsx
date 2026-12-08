import { Pressable } from 'react-native';
import { useAppTheme } from '@/theme/use-app-theme';
import { AppText } from './app-text';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  color?: string;
  tint?: string;
}

export function Chip({ label, selected = false, onPress, color, tint }: ChipProps) {
  const theme = useAppTheme();
  const accent = color ?? theme.colors.primary;
  const accentTint = tint ?? theme.primaryTint;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => ({
        minHeight: 40,
        flex: 1,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: selected ? accent : theme.borderSubtle,
        backgroundColor: selected ? accentTint : theme.colors.background,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 8,
        opacity: pressed ? 0.8 : 1,
      })}>
      <AppText
        variant="label"
        color={selected ? accent : theme.colors.textSecondary}
        style={{ fontSize: 12 }}>
        {label}
      </AppText>
    </Pressable>
  );
}
