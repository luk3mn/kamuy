import { useAppTheme } from '@/theme/use-app-theme';
import { Pressable, View } from 'react-native';

interface ToggleProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

export function Toggle({ value, onValueChange, disabled }: ToggleProps) {
  const theme = useAppTheme();

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      disabled={disabled}
      hitSlop={8}
      style={{
        width: 38,
        height: 22,
        borderRadius: 11,
        padding: 2,
        backgroundColor: value ? theme.colors.primary : theme.colors.backgroundSelected,
        justifyContent: 'center',
        alignItems: value ? 'flex-end' : 'flex-start',
        opacity: disabled ? 0.5 : 1,
      }}>
      <View
        style={{
          width: 18,
          height: 18,
          borderRadius: 9,
          backgroundColor: value ? theme.colors.primaryForeground : theme.colors.background,
        }}
      />
    </Pressable>
  );
}
