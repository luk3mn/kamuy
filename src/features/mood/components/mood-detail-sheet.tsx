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
            {(Array.isArray(tracks) ? tracks : [])
              .filter((track): track is SpotifyTrack => Boolean(track && typeof track === 'object'))
              .slice(0, 5)
              .map((track, index) => {
                const albumImages = Array.isArray((track as any).album?.images)
                  ? ((track as any).album.images as Array<{ url?: unknown }>)
                  : [];
                const rawUrl = albumImages[0]?.url;
                const imageUrl = typeof rawUrl === 'string' && rawUrl.length > 0 ? rawUrl : null;
                const artists = Array.isArray((track as any).artists) ? (track as any).artists : [];
                const artistNames = artists
                  .map((artist: any) => (typeof artist?.name === 'string' ? artist.name : null))
                  .filter((name: string | null): name is string => Boolean(name))
                  .join(', ');
                const trackName =
                  typeof (track as any).name === 'string' && (track as any).name.trim().length > 0
                    ? (track as any).name
                    : 'Música sem nome';
                const rawId = (track as any).id;
                const trackKey =
                  typeof rawId === 'string' || typeof rawId === 'number'
                    ? String(rawId)
                    : `${trackName}-${index}`;

                return (
                  <View
                    key={trackKey}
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
                        {trackName}
                      </AppText>
                      <AppText variant="tiny" tone="secondary" numberOfLines={1}>
                        {artistNames || 'Artista desconhecido'}
                      </AppText>
                    </View>
                  </View>
                );
              })}
            {!Array.isArray(tracks) || tracks.filter(Boolean).length === 0 ? (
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
