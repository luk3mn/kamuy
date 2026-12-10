import { AppText } from '@/components/ui/app-text';
import { useMoodHistory } from '@/features/mood/hooks';
import { usePlayer } from '@/features/player/provider';
import { lastNDays, weekdayLetter } from '@/lib/date';
import { useAppTheme } from '@/theme/use-app-theme';
import { View } from 'react-native';
import { moodName } from '../mood';

export function MoodTimeline() {
  const theme = useAppTheme();
  const { uid } = usePlayer();
  const { moodDays } = useMoodHistory(uid, 7);
  const byDate = Object.fromEntries(moodDays.map((day) => [day.id, day]));
  const days = lastNDays(7);

  return (
    <View
      style={{
        borderRadius: 16,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: theme.colors.backgroundElement,
        padding: 14,
        gap: 10,
      }}>
      <View style={{ gap: 2 }}>
        <AppText variant="subtitle">Humor musical · 7 dias</AppText>
        <AppText variant="tiny" tone="muted">
          Nomes descritivos, sem julgamento.
        </AppText>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {days.map((key) => {
          const mood = byDate[key];
          return (
            <View key={key} style={{ alignItems: 'center', gap: 4, flex: 1 }}>
              <View
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 9,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: mood ? theme.primaryTint : theme.colors.background,
                  borderWidth: 1,
                  borderColor: mood ? theme.colors.primary : theme.borderSubtle,
                }}>
                <AppText variant="tiny" tone={mood ? 'primary' : 'muted'}>
                  {mood ? moodName(mood.moodKey).slice(0, 3) : '—'}
                </AppText>
              </View>
              <AppText variant="tiny" tone="muted">
                {weekdayLetter(key)}
              </AppText>
            </View>
          );
        })}
      </View>
    </View>
  );
}
