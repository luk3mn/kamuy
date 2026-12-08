import { useAppTheme } from '@/theme/use-app-theme';
import { View, type ViewProps } from 'react-native';

interface CardProps extends ViewProps {
  padded?: boolean;
}

export function Card({ style, padded = true, children, ...rest }: CardProps) {
  const theme = useAppTheme();
  return (
    <View
      {...rest}
      style={[
        {
          backgroundColor: theme.colors.backgroundElement,
          borderColor: theme.border,
          borderWidth: 1,
          borderRadius: 16,
          padding: padded ? 16 : 0,
        },
        style,
      ]}>
      {children}
    </View>
  );
}
