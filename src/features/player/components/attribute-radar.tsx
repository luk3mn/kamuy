import type { AttributesDoc } from '@/features/player/types';
import { ATTRIBUTE_META } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';
import { View } from 'react-native';
import Svg, { Circle, Line, Polygon, Text as SvgText } from 'react-native-svg';

interface AttributeRadarProps {
  attributes: AttributesDoc;
  size?: number;
}

const ORDER: (keyof AttributesDoc)[] = ['spirit', 'strength', 'vitality', 'focus'];
const ANGLES = [-90, 0, 90, 180];

export function AttributeRadar({ attributes, size = 236 }: AttributeRadarProps) {
  const theme = useAppTheme();
  const height = size * 0.82;
  const cx = size / 2;
  const cy = height / 2;
  const radius = Math.min(cx, cy) - 34;
  const max = Math.max(4, ...ORDER.map((key) => attributes[key]));

  const point = (angle: number, ratio: number) => {
    const rad = (angle * Math.PI) / 180;
    return [cx + Math.cos(rad) * radius * ratio, cy + Math.sin(rad) * radius * ratio] as const;
  };

  const ring = (ratio: number) =>
    ORDER.map((_, index) => point(ANGLES[index], ratio).join(',')).join(' ');

  const dataPolygon = ORDER.map((key, index) =>
    point(ANGLES[index], Math.max(0.04, attributes[key] / max)).join(',')
  ).join(' ');

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={height}>
        {[1, 0.66, 0.33].map((ratio, index) => (
          <Polygon
            key={ratio}
            points={ring(ratio)}
            fill="none"
            stroke={index === 0 ? theme.border : theme.borderSubtle}
            strokeWidth={1}
          />
        ))}

        {ORDER.map((_, index) => {
          const [x, y] = point(ANGLES[index], 1);
          return (
            <Line
              key={index}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke={theme.borderSubtle}
              strokeWidth={1}
            />
          );
        })}

        <Polygon
          points={dataPolygon}
          fill={theme.primaryTint}
          stroke={theme.colors.primary}
          strokeWidth={2}
        />

        {ORDER.map((key, index) => {
          const [x, y] = point(ANGLES[index], Math.max(0.04, attributes[key] / max));
          return <Circle key={key} cx={x} cy={y} r={4} fill={theme.attributeColor(key)} />;
        })}

        {ORDER.map((key, index) => {
          const [x, y] = point(ANGLES[index], 1.28);
          return (
            <SvgText
              key={`label-${key}`}
              x={x}
              y={y}
              fill={theme.attributeColor(key)}
              fontSize={10}
              fontWeight="700"
              textAnchor="middle"
              alignmentBaseline="middle">
              {ATTRIBUTE_META[key].code} {attributes[key]}
            </SvgText>
          );
        })}
      </Svg>
    </View>
  );
}
