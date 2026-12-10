import { AppText } from '@/components/ui/app-text';
import { ProgressBar } from '@/components/ui/progress-bar';
import { usePlayer } from '@/features/player/provider';
import { useAppTheme } from '@/theme/use-app-theme';
import { View } from 'react-native';

export function ProgressionCard() {
  const theme = useAppTheme();
  const { data } = usePlayer();
  const progression = data?.progression;

  const level = progression?.level ?? 1;
  const rank = progression?.rankTitle ?? 'Iniciante';
  const currentXp = progression?.currentXp ?? 0;
  const nextLevelXp = progression?.nextLevelXp ?? 100;
  const totalXp = progression?.totalXpEarned ?? 0;
  const streak = data?.streak.currentStreak ?? 0;

  return (
    <View
      style={{
        borderRadius: 18,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: theme.colors.backgroundElement,
        padding: 16,
        gap: 12,
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View
          style={{
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 8,
            backgroundColor: theme.primaryTint,
          }}>
          <AppText variant="label" tone="primary">
            NV {String(level).padStart(2, '0')}
          </AppText>
        </View>
        <AppText variant="subtitle">{rank}</AppText>
      </View>

      <View style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <AppText variant="caption" tone="secondary">
            {currentXp} / {nextLevelXp} XP
          </AppText>
          <AppText variant="caption" tone="muted">
            {nextLevelXp - currentXp} para o próximo
          </AppText>
        </View>
        <ProgressBar value={currentXp} max={nextLevelXp} height={10} />
      </View>

      {streak === 0 && (data?.stats.proofsCount ?? 0) > 0 ? (
        <AppText variant="tiny" tone="muted">
          Sequência pausada. Um passo pequeno hoje já recomeça.
        </AppText>
      ) : null}
    </View>
  );
}
