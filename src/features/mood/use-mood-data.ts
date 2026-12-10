import { useAuthStore } from '@/features/auth/store/auth.store';
import { useRecentlyPlayedTracksWithAudioFeatures } from '@/features/songs/hooks/use-songs';
import type { SpotifyTrack } from '@/features/songs/types';
import { useMemo } from 'react';
import { useMoodSync } from './hooks';
import { classifyMood } from './mood';

export function useMoodData() {
  const isConnected = useAuthStore((s) => s.isSpotifyConnected);
  const query = useRecentlyPlayedTracksWithAudioFeatures(isConnected);
  const items = query.data?.items ?? [];
  const audioFeatures = query.data?.audioFeatures ?? {};

  const features = useMemo(
    () =>
      items.flatMap((item) => {
        const feature = audioFeatures[item.track.id];
        return feature ? [{ valence: feature.valence, energy: feature.energy }] : [];
      }),
    [items, audioFeatures]
  );

  const mood = useMemo(() => classifyMood(features), [features]);
  useMoodSync(mood);

  const tracks: SpotifyTrack[] = useMemo(
    () => items.map((item) => item?.track).filter((track): track is SpotifyTrack => Boolean(track)),
    [items]
  );

  return {
    isConnected,
    mood,
    tracks,
    loading: isConnected && query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
