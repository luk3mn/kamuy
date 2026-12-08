import { AppText } from '@/components/ui/app-text';
import { usePlayer } from '@/features/player/provider';
import { useWeeklyReview } from '@/features/weekly/use-weekly-review';
import { useAppTheme } from '@/theme/use-app-theme';
import { HeartPulse, NotebookText, ShieldCheck, Zap } from 'lucide-react-native';
import type { ComponentType } from 'react';
import { View } from 'react-native';

export function WeeklyReviewCard() {
  const theme = useAppTheme();
  const { uid } = usePlayer();
  const review = useWeeklyReview(uid);

  const items = [
    { label: 'Missões', value: review.missions, icon: ShieldCheck, color: theme.colors.primary },
    { label: 'Power-Ups', value: review.powerUps, icon: Zap, color: theme.colors.secondary },
    { label: 'Reflexões', value: review.reflections, icon: NotebookText, color: theme.colors.primary },
    { label: 'Corpo', value: `${review.bodyAvg.toFixed(1)}/3`, icon: HeartPulse, color: theme.attributes.vitality },
  ];

  return (
    <View
      style={{
        borderRadius: 16,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: theme.colors.backgroundElement,
        padding: 14,
        gap: 12,
      }}>
      <View style={{ gap: 2 }}>
        <AppText variant="subtitle">Revisão da semana</AppText>
        <AppText variant="tiny" tone="muted">
          Um resumo sem cobrança. Só observação.
        </AppText>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {items.map((item) => {
          const Icon = item.icon as ComponentType<{ color: string; size: number }>;
          return (
            <View
              key={item.label}
              style={{
                width: '48%',
                flexGrow: 1,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                padding: 10,
                borderRadius: 12,
                backgroundColor: theme.colors.background,
                borderWidth: 1,
                borderColor: theme.borderSubtle,
              }}>
              <Icon color={item.color} size={16} />
              <View style={{ flex: 1 }}>
                <AppText variant="title">{item.value}</AppText>
                <AppText variant="tiny" tone="muted">
                  {item.label}
                </AppText>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}
