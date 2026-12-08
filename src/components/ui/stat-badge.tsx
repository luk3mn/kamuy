import { useAppTheme } from '@/theme/use-app-theme';
import type { AttributeKey } from '@/features/player/types';
import { ATTRIBUTE_META } from '@/theme/tokens';
import { View } from 'react-native';
import { AppText } from './app-text';

interface StatBadgeProps {
  attribute: AttributeKey;
  value?: number | string;
  size?: 'sm' | 'md';
}

export function StatBadge({ attribute, value, size = 'sm' }: StatBadgeProps) {
  const theme = useAppTheme();
  const meta = ATTRIBUTE_META[attribute];
  const color = theme.attributeColor(attribute);

  return (
    <View
      style={{
        minWidth: size === 'md' ? 42 : undefined,
        height: size === 'md' ? 24 : undefined,
        paddingHorizontal: 8,
        paddingVertical: size === 'md' ? 0 : 3,
        borderRadius: 6,
        backgroundColor: theme.attributeTint(attribute),
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <AppText variant="tiny" color={color}>
        {meta.code}
        {value !== undefined ? ` ${value}` : ''}
      </AppText>
    </View>
  );
}
