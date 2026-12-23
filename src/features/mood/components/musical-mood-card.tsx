import { AppText } from '@/components/ui/app-text';
import { MoodMatrix } from '@/features/mood/components/mood-matrix';
import { moodName } from '@/features/mood/mood';
import type { MoodSnapshot } from '@/features/player/types';
import { useAppTheme } from '@/theme/use-app-theme';
import { ChevronRight, Music2 } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

interface MusicalMoodCardProps {
  isConnected: boolean;
  loading: boolean;
  mood: MoodSnapshot | null;
  tracksCount?: number;
  error?: unknown;
  onOpenDetail: () => void;
  onConnect: () => void;
}

export function MusicalMoodCard({
  isConnected,
  loading,
  mood,
  tracksCount = 0,
  error,
  onOpenDetail,
  onConnect,
}: MusicalMoodCardProps) {
  const theme = useAppTheme();

  if (!isConnected) {
    return (
      <Pressable
        onPress={onConnect}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          paddingVertical: 10,
          opacity: pressed ? 0.7 : 1,
        })}>
        <Music2 color={theme.colors.textSecondary} size={16} />
        <AppText variant="caption" tone="secondary" style={{ flex: 1 }}>
          Conecte o Spotify para ver seu humor musical.
        </AppText>
        <AppText variant="caption" tone="primary">
          Conectar
        </AppText>
        <ChevronRight color={theme.colors.primary} size={15} />
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onOpenDetail}
      style={({ pressed }) => ({
        borderRadius: 16,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: theme.colors.backgroundElement,
        padding: 14,
        gap: 10,
        opacity: pressed ? 0.85 : 1,
      })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Music2 color={theme.colors.primary} size={15} />
          <AppText variant="caption" style={{ fontFamily: 'Sora_600SemiBold' }}>
            Humor musical
          </AppText>
        </View>
        <ChevronRight color={theme.colors.muted} size={16} />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="h2">
            {loading ? 'Lendo o dia...' : mood ? moodName(mood.moodKey) : 'Sem análise hoje'}
          </AppText>
          <AppText variant="tiny" tone="secondary">
            {mood
              ? `${mood.songsAnalyzed} músicas recentes · retrato do dia`
              : error
                ? 'Não foi possível ler o Spotify agora. Toque para ver detalhes.'
                : tracksCount > 0
                  ? `${tracksCount} músicas recentes encontradas · análise indisponível`
                  : 'Toque para ver suas músicas recentes e atualizar a conexão.'}
          </AppText>
        </View>
        <MoodMatrix activeKey={mood?.moodKey ?? null} variant="compact" />
      </View>
    </Pressable>
  );
}
