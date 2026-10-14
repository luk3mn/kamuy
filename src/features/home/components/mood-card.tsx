import { SpotifyIcon } from "@/components/icon/spotify";
import { useRecentlyPlayedTracksWithAudioFeatures } from "@/features/songs/hooks/use-songs";
import { calculateAura, toAuraDisplay } from "@/features/songs/lib/aura";
import { useLayout } from "@/hooks/use-layout";
import { SquareArrowOutUpRight } from "lucide-react-native";
import { useMemo } from "react";
import { Text, TouchableOpacity, View } from "react-native";

const HEIGHTS = [8, 16, 22, 30, 20, 42, 34, 54, 26, 60, 38, 70, 24, 64, 45, 76, 30, 56, 70, 82, 42, 66, 78];

const EMPTY_MOOD = {
  title: "Sem dados",
  subtitle: "Conecte o Spotify para medir sua aura",
  bonus: "+0% em Espírito (SPR)",
};

export function MoodCard() {
  const {
    data: songsWithAudioFeatures,
    error: errorSongsWithAudioFeatures,
    refetch: refreshSongsWithAudioFeatures,
  } = useRecentlyPlayedTracksWithAudioFeatures();

  const { icon } = useLayout();

  const mood = useMemo(() => {
    const features =
      songsWithAudioFeatures?.items.flatMap((item) => {
        const audioFeature = songsWithAudioFeatures.audioFeatures?.[item.track.id];
        return audioFeature ? [{ valence: audioFeature.valence, energy: audioFeature.energy }] : [];
      }) ?? [];

    if (!features.length) return EMPTY_MOOD;

    const display = toAuraDisplay(calculateAura(features));

    return {
      title: display.name,
      subtitle: display.sentiment,
      bonus: display.boostsText || "Sem bônus hoje",
    };
  }, [songsWithAudioFeatures]);

  return (
    <TouchableOpacity
      onPress={() => refreshSongsWithAudioFeatures()}
      className="items-center min-h-19 overflow-hidden flex-row gap-3.5 px-4.5 border border-[rgba(255,255,255,0.11)] bg-[#252078]"
      style={{ borderCurve: "continuous", borderRadius: 10 }}
    >
      <SpotifyIcon height={icon.xl} width={icon.xl} />
      <View className="flex-1 z-10">
        <Text selectable className="text-white font-black" style={{ fontSize: 15 }}>
          {mood.title}
        </Text>
        <Text selectable className="text-white" style={{ fontSize: 13 }}>
          {errorSongsWithAudioFeatures ? "Spotify indisponível" : mood.subtitle}
        </Text>
        <Text selectable className="text-[#d5d3ff]" style={{ fontSize: 12, marginTop: 2 }}>
          {errorSongsWithAudioFeatures ? "Tente novamente" : mood.bonus}
        </Text>
      </View>

      <View className="absolute right-2.5 bottom-0 top-0 items-center flex-row gap-1.5">
        {HEIGHTS.map((height, index) => (
          <View
            key={`${height}-${index}`}
            className="w-1 bg-[#69b8ff]"
            style={{
              height: height * 0.56,
              opacity: 0.22 + index / HEIGHTS.length,
              borderRadius: 3,
              boxShadow: "0 0 12px rgba(91, 144, 255, 0.78)",
            }}
          />
        ))}
      </View>

      <View className="absolute right-2.5 top-2.5">
        <SquareArrowOutUpRight size={20} color={'#ffffff'} />
      </View>
    </TouchableOpacity>
  );
}