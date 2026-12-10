import { AppText } from '@/components/ui/app-text';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { MoodMatrix } from '@/features/mood/components/mood-matrix';
import { formatFeature } from '@/features/mood/mood';
import type { MoodSnapshot } from '@/features/player/types';
import type { SpotifyTrack } from '@/features/songs/types';
import { useAppTheme } from '@/theme/use-app-theme';
import { Music2 } from 'lucide-react-native';
import { Image, View } from 'react-native';

interface MoodDetailSheetProps {
  visible: boolean;
  onClose: () => void;
  mood: MoodSnapshot | null;
  tracks: SpotifyTrack[];
}

export function MoodDetailSheet({ visible, onClose, mood, tracks }: MoodDetailSheetProps) {
  const theme = useAppTheme();

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Humor musical"
      subtitle="Um retrato do dia, não do último som.">
      {mood ? (
        <>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: 16,
              borderRadius: 14,
              backgroundColor: theme.colors.background,
              borderWidth: 1,
              borderColor: theme.borderSubtle,
            }}>
            <View style={{ gap: 2 }}>
              <AppText variant="tiny" tone="muted">
                HOJE SOOU
              </AppText>
              <AppText variant="h2">{mood.moodName}</AppText>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 2 }}>
              <AppText variant="tiny" tone="secondary">
                valência {formatFeature(mood.avgValence)}
              </AppText>
              <AppText variant="tiny" tone="secondary">
                energia {formatFeature(mood.avgEnergy)}
              </AppText>
              <AppText variant="tiny" tone="muted">
                {mood.songsAnalyzed} músicas
              </AppText>
            </View>
          </View>

          <MoodMatrix activeKey={mood.moodKey} variant="detail" />

          <View
            style={{
              padding: 14,
              borderRadius: 12,
              backgroundColor: theme.primaryTint,
              borderWidth: 1,
              borderColor: theme.borderSubtle,
              gap: 4,
            }}>
            <AppText variant="bodyStrong">Como ler</AppText>
            <AppText variant="caption" tone="secondary">
              O eixo horizontal é energia e o vertical é valência. O app lê a média do dia e
              mostra um nome descritivo. Não existe humor bom ou ruim, nem recompensa.
            </AppText>
          </View>

          <View style={{ gap: 8 }}>
            <AppText variant="caption" style={{ fontFamily: 'Sora_600SemiBold' }}>
              Últimas músicas
            </AppText>
            {tracks
              .filter((track): track is SpotifyTrack => Boolean(track))
              .slice(0, 5)
              .map((track, index) => {
                const imageUrl = track.album?.images?.[0]?.url;
                const artistNames = Array.isArray(track.artists)
                  ? track.artists
                      .map((artist) => artist?.name)
                      .filter(Boolean)
                      .join(', ')
                  : '';

                return (
                  <View
                    key={track.id ?? `${track.name ?? 'track'}-${index}`}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    {imageUrl ? (
                      <Image
                        source={{ uri: imageUrl }}
                        style={{ width: 38, height: 38, borderRadius: 8 }}
                      />
                    ) : (
                      <View
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 8,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: theme.colors.backgroundElement,
                        }}>
                        <Music2 color={theme.colors.textSecondary} size={18} />
                      </View>
                    )}
                    <View style={{ flex: 1 }}>
                      <AppText variant="bodyStrong" numberOfLines={1}>
                        {track.name ?? 'Música sem nome'}
                      </AppText>
                      <AppText variant="tiny" tone="secondary" numberOfLines={1}>
                        {artistNames || 'Artista desconhecido'}
                      </AppText>
                    </View>
                  </View>
                );
              })}
            {tracks.length === 0 ? (
              <AppText variant="caption" tone="muted">
                Nenhuma música recente encontrada.
              </AppText>
            ) : null}
          </View>
        </>
      ) : (
        <View style={{ alignItems: 'center', gap: 8, paddingVertical: 24 }}>
          <Music2 color={theme.colors.muted} size={30} />
          <AppText variant="subtitle" style={{ textAlign: 'center' }}>
            Sem dados de escuta hoje
          </AppText>
          <AppText variant="caption" tone="secondary" style={{ textAlign: 'center' }}>
            Ouça algo no Spotify e volte mais tarde. O humor aparece quando houver músicas
            suficientes.
          </AppText>
        </View>
      )}
    </BottomSheet>
  );
}
