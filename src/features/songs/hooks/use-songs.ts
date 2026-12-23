import { useQuery } from '@tanstack/react-query';
import { songsKeys } from '../api/query-keys';
import { getAudioFeatures, playerService } from '../api/songs-api';

export function useRecentlyPlayedTracks() {
  return useQuery({
    queryKey: songsKeys.recentlyPlayed,
    queryFn: async () => {
      const { data, error } = await playerService.getRecentlyPlayedTracks();
      if (error) throw new Error(error);
      return data;
    },
    staleTime: 1000 * 60,
  });
}

export function useRecentlyPlayedTracksWithAudioFeatures(enabled = true) {
  return useQuery({
    queryKey: songsKeys.recentlyPlayed,
    enabled,
    queryFn: async () => {
      const { data, error } = await playerService.getRecentlyPlayedTracks();
      if (error) throw new Error(error);
      if (!data) throw new Error('No recently played tracks returned by Spotify');

      const trackIds = (data.items ?? [])
        .map((item) => item?.track?.id)
        .filter((id): id is string => typeof id === 'string' && id.length > 0);

      let audioFeatures: Record<string, any> = {};
      try {
        audioFeatures = trackIds.length > 0 ? await getAudioFeatures(trackIds) : {};
      } catch (e) {
        console.warn('[spotify] audio features unavailable', e);
      }

      return { ...data, audioFeatures };
    },
    staleTime: 1000 * 60,
    refetchOnMount: 'always',
  });
}
