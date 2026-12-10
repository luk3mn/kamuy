import type { AttributesDoc } from '@/features/player/types';
import { ATTRIBUTE_META, Sora } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';
import { ChartProvider, RadarChart } from 'expo-charts';
import { View } from 'react-native';

interface AttributeRadarProps {
  attributes: AttributesDoc;
  height?: number;
}

const ORDER: (keyof AttributesDoc)[] = ['spirit', 'strength', 'vitality', 'focus'];

export function AttributeRadar({ attributes, height = 300 }: AttributeRadarProps) {
  const theme = useAppTheme();
  const max = Math.max(4, ...ORDER.map((key) => attributes[key]));

  return (
    <View style={{ width: '100%' }}>
      <ChartProvider
        mode={theme.scheme}
        fontFamily={Sora.regular}
        tokens={{
          card: theme.colors.backgroundElement,
          border: theme.borderSubtle,
          mutedForeground: theme.colors.textSecondary,
        }}>
        <RadarChart
          axes={ORDER.map((key) => ATTRIBUTE_META[key].code)}
          series={[
            {
              name: 'pontos',
              data: ORDER.map((key) => attributes[key]),
              color: theme.colors.primary,
            },
          ]}
          height={height}
          maxValue={max}
          levels={4}
          gridType="polygon"
          fillOpacity={0.22}
          strokeWidth={2}
          dotVariant="colored-border"
          glow
          showLegend={false}
          labelColor={theme.colors.textSecondary}
          gridColor={theme.border}
        />
      </ChartProvider>
    </View>
  );
}
