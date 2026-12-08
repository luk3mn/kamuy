import { View } from 'react-native';
import { useAppTheme } from '@/theme/use-app-theme';

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: string;
  height?: number;
}

export function ProgressBar({ value, max = 100, color, height = 8 }: ProgressBarProps) {
  const theme = useAppTheme();
  const pct = Math.max(0, Math.min(1, max > 0 ? value / max : 0));

  return (
    <View
      style={{
        height,
        borderRadius: height / 2,
        backgroundColor: theme.colors.background,
        overflow: 'hidden',
      }}>
      <View
        style={{
          width: `${pct * 100}%`,
          height,
          borderRadius: height / 2,
          backgroundColor: color ?? theme.colors.primary,
        }}
      />
    </View>
  );
}
