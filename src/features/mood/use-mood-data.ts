import { useAuthStore } from '@/features/auth/store/auth.store';
import { useRecentlyPlayedTracksWithAudioFeatures } from '@/features/songs/hooks/use-songs';
import type { SpotifyTrack } from '@/features/songs/types';
import { dateKey } from '@/lib/date';
import { useMemo } from 'react';
import { useMoodSync } from './hooks';
import { classifyMood } from './mood';

export type RecentTrack = {
  track: SpotifyTrack;
  playCount: number;
};

export function useMoodData() {
  const isConnected = useAuthStore((s) => s.isSpotifyConnected);
  const query = useRecentlyPlayedTracksWithAudioFeatures(isConnected);
  const allItems = query.data?.items ?? [];
  const audioFeatures = query.data?.audioFeatures ?? {};
  const today = dateKey();
  const todayItems = allItems.filter((item) => {
    const playedAt = (item as any)?.played_at;
    return typeof playedAt === 'string' && playedAt.slice(0, 10) === today;
  });
  const items = todayItems.length > 0 ? todayItems : allItems;

  const features = useMemo(
    () =>
      items.flatMap((item) => {
        const id = item?.track?.id;
        if (!id) return [];
        const feature = audioFeatures[id];
        return feature ? [{ valence: feature.valence, energy: feature.energy }] : [];
      }),
    [items, audioFeatures]
  );

  const mood = useMemo(() => classifyMood(features), [features]);
  useMoodSync(mood);

  const tracks: RecentTrack[] = useMemo(() => {
    const grouped = new Map<string, RecentTrack & { firstIndex: number }>();
    const order: string[] = [];

    items.forEach((item, index) => {
      const track = item?.track;
      if (!track || typeof track !== 'object') return;

      const rawId = (track as any).id;
      const key =
        typeof rawId === 'string' || typeof rawId === 'number'
          ? `id:${String(rawId)}`
          : `name:${String((track as any).name ?? 'unknown')}:${Array.isArray((track as any).artists)
              ? (track as any).artists.map((a: any) => a?.name ?? '').join(',')
              : ''}`;

      const existing = grouped.get(key);
      if (existing) {
        existing.playCount += 1;
      } else {
        grouped.set(key, { track: track as SpotifyTrack, playCount: 1, firstIndex: index });
        order.push(key);
      }
    });

    return order
      .map((key) => grouped.get(key))
      .filter((entry): entry is (RecentTrack & { firstIndex: number }) => Boolean(entry))
      .sort((a, b) => b.playCount - a.playCount || a.firstIndex - b.firstIndex)
      .map(({ firstIndex: _firstIndex, ...entry }) => entry);
  }, [items]);

  return {
    isConnected,
    mood,
    tracks,
    loading: isConnected && query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
