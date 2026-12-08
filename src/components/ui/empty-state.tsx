import { useAppTheme } from '@/theme/use-app-theme';
import { View } from 'react-native';
import { AppText } from './app-text';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, subtitle, action }: EmptyStateProps) {
  const theme = useAppTheme();

  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 28,
        paddingHorizontal: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: theme.borderSubtle,
        backgroundColor: theme.colors.backgroundElement,
      }}>
      {icon ? (
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.primaryTint,
            marginBottom: 2,
          }}>
          {icon}
        </View>
      ) : null}
      <AppText variant="subtitle" style={{ textAlign: 'center' }}>
        {title}
      </AppText>
      {subtitle ? (
        <AppText tone="secondary" style={{ textAlign: 'center' }}>
          {subtitle}
        </AppText>
      ) : null}
      {action ? <View style={{ marginTop: 8, alignSelf: 'stretch' }}>{action}</View> : null}
    </View>
  );
}
