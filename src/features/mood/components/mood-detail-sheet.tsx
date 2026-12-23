import { AppText } from '@/components/ui/app-text';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { MoodMatrix } from '@/features/mood/components/mood-matrix';
import { formatFeature, moodName } from '@/features/mood/mood';
import type { MoodSnapshot } from '@/features/player/types';
import { useAppTheme } from '@/theme/use-app-theme';
import { Music2 } from 'lucide-react-native';
import { Image, View } from 'react-native';
import type { RecentTrack } from '../use-mood-data';

interface MoodDetailSheetProps {
  visible: boolean;
  onClose: () => void;
  mood: MoodSnapshot | null;
  tracks: RecentTrack[];
  isConnected: boolean;
  error?: unknown;
  onConnect: () => void;
}

export function MoodDetailSheet({
  visible,
  onClose,
  mood,
  tracks,
  isConnected,
  error,
  onConnect,
}: MoodDetailSheetProps) {
  const theme = useAppTheme();

  const safeTracks = (Array.isArray(tracks) ? tracks : []).filter(
    (entry): entry is RecentTrack => Boolean(entry?.track && typeof entry.track === 'object'),
  );
  const hasData = Boolean(mood) || safeTracks.length > 0;
  const showErrorOnly = Boolean(error) && !hasData;

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Humor musical"
      subtitle={showErrorOnly ? undefined : 'Um retrato das músicas recentes de hoje.'}>
      {showErrorOnly ? (
        <View style={{ alignItems: 'center', gap: 12, paddingVertical: 24, paddingHorizontal: 8 }}>
          <Music2 color={theme.colors.muted} size={32} />
          <AppText variant="subtitle" style={{ textAlign: 'center' }}>
            Não foi possível carregar seu Spotify
          </AppText>
          <AppText variant="caption" tone="secondary" style={{ textAlign: 'center' }}>
            Não conseguimos acessar suas músicas recentes agora. Tente reconectar o Spotify para
            continuar.
          </AppText>
          <View style={{ width: '100%', marginTop: 4 }}>
            <Button
              label={isConnected ? 'Reconectar Spotify' : 'Conectar Spotify'}
              onPress={onConnect}
            />
          </View>
        </View>
      ) : (
        <>
          {mood ? (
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
                <AppText variant="h2">{moodName(mood.moodKey)}</AppText>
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
          ) : (
            <View style={{ alignItems: 'center', gap: 8, paddingVertical: 16 }}>
              <Music2 color={theme.colors.muted} size={30} />
              <AppText variant="subtitle" style={{ textAlign: 'center' }}>
                Sem análise de humor no momento
              </AppText>
              <AppText variant="caption" tone="secondary" style={{ textAlign: 'center' }}>
                Quando houver músicas recentes e dados de áudio, o humor aparece aqui.
              </AppText>
            </View>
          )}

          {mood ? <MoodMatrix activeKey={mood.moodKey} variant="detail" /> : null}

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
            {safeTracks.slice(0, 8).map((entry, index) => {
              const track = entry.track as any;
              const albumImages = Array.isArray(track?.album?.images)
                ? (track.album.images as Array<{ url?: unknown }>)
                : [];
              const rawUrl = albumImages[0]?.url;
              const imageUrl = typeof rawUrl === 'string' && rawUrl.length > 0 ? rawUrl : null;
              const artists = Array.isArray(track?.artists) ? track.artists : [];
              const artistNames = artists
                .map((artist: any) => (typeof artist?.name === 'string' ? artist.name : null))
                .filter((name: string | null): name is string => Boolean(name))
                .join(', ');
              const trackName =
                typeof track?.name === 'string' && track.name.trim().length > 0
                  ? track.name
                  : 'Música sem nome';
              const rawId = track?.id;
              const trackKey =
                typeof rawId === 'string' || typeof rawId === 'number'
                  ? String(rawId)
                  : `${trackName}-${index}`;
              const playCount =
                typeof entry.playCount === 'number' && entry.playCount > 1
                  ? entry.playCount
                  : null;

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
                  {playCount ? (
                    <View
                      style={{
                        minWidth: 28,
                        height: 22,
                        paddingHorizontal: 6,
                        borderRadius: 11,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: theme.primaryTint,
                        borderWidth: 1,
                        borderColor: theme.borderSubtle,
                      }}>
                      <AppText variant="tiny" tone="primary">
                        {playCount}x
                      </AppText>
                    </View>
                  ) : null}
                </View>
              );
            })}
            {safeTracks.length === 0 ? (
              <View style={{ gap: 8 }}>
                <AppText variant="caption" tone="muted">
                  Nenhuma música recente encontrada. Se você ouviu algo hoje, tente reconectar o
                  Spotify.
                </AppText>
                <Button
                  label={isConnected ? 'Reconectar Spotify' : 'Conectar Spotify'}
                  variant="secondary"
                  onPress={onConnect}
                />
              </View>
            ) : null}
          </View>
        </>
      )}
    </BottomSheet>
  );
}
