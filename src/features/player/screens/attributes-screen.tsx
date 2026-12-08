import { AppText } from '@/components/ui/app-text';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { BodyCheckCard } from '@/features/body/components/body-check-card';
import { MoodTimeline } from '@/features/mood/components/mood-timeline';
import { AttributeRadar } from '@/features/player/components/attribute-radar';
import { usePlayer } from '@/features/player/provider';
import type { AttributesDoc } from '@/features/player/types';
import { ATTRIBUTE_META } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';
import { ShieldCheck } from 'lucide-react-native';
import { View } from 'react-native';

const ORDER: (keyof AttributesDoc)[] = ['strength', 'vitality', 'focus', 'spirit'];

export default function AttributesScreen() {
  const theme = useAppTheme();
  const { data } = usePlayer();
  const attributes = data?.attributes ?? { strength: 0, vitality: 0, focus: 0, spirit: 0 };
  const max = Math.max(1, ...ORDER.map((key) => attributes[key]));
  const level = data?.progression.level ?? 1;
  const rank = data?.progression.rankTitle ?? 'Iniciante';
  const proofs = data?.stats.proofsCount ?? 0;

  return (
    <Screen>
      <ScreenHeader title="Ficha de Atributos" streak={data?.streak.currentStreak ?? 0} />

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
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

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: 10,
            backgroundColor: theme.colors.backgroundElement,
            borderWidth: 1,
            borderColor: theme.border,
          }}>
          <ShieldCheck color={theme.colors.primary} size={14} />
          <AppText variant="caption">{proofs} provas</AppText>
        </View>
      </View>

      <View
        style={{
          borderRadius: 16,
          borderWidth: 1,
          borderColor: theme.border,
          backgroundColor: theme.colors.backgroundElement,
          padding: 14,
          gap: 12,
        }}>
        <View style={{ gap: 2 }}>
          <AppText variant="subtitle">Radar</AppText>
          <AppText variant="tiny" tone="muted">
            Quatro pilares. As cores são apenas acentos.
          </AppText>
        </View>
        <AttributeRadar attributes={attributes} />
      </View>

      <View style={{ gap: 8 }}>
        <AppText variant="title">Atributos</AppText>
        {ORDER.map((key) => {
          const meta = ATTRIBUTE_META[key];
          const value = attributes[key];
          return (
            <View
              key={key}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                padding: 12,
                borderRadius: 12,
                backgroundColor: theme.colors.backgroundElement,
                borderWidth: 1,
                borderColor: theme.borderSubtle,
              }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: theme.attributeTint(key),
                }}>
                <AppText variant="label" color={theme.attributeColor(key)}>
                  {meta.code}
                </AppText>
              </View>
              <View style={{ flex: 1, gap: 5 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <AppText variant="bodyStrong">{meta.label}</AppText>
                  <AppText variant="bodyStrong" color={theme.attributeColor(key)}>
                    {value}
                  </AppText>
                </View>
                <ProgressBar value={value} max={max} color={theme.attributeColor(key)} height={5} />
              </View>
            </View>
          );
        })}
      </View>

      <BodyCheckCard />
      <MoodTimeline />

      <View
        style={{
          padding: 14,
          borderRadius: 16,
          backgroundColor: theme.colors.backgroundElement,
          borderWidth: 1,
          borderColor: theme.border,
          gap: 6,
        }}>
        <AppText variant="bodyStrong">Como os atributos sobem</AppText>
        <AppText variant="caption" tone="secondary">
          Missões alimentam o atributo da categoria: mínima +1, completa +2. Reflexão dá +1 SPR
          e cada item do Body check dá +1 VIT no dia. Power-Ups dão XP, mas não atributo.
        </AppText>
      </View>
    </Screen>
  );
}
