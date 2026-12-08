import { useAppTheme } from '@/theme/use-app-theme';
import type { MoodKey } from '@/features/player/types';
import { Pressable, View } from 'react-native';
import { AppText } from '@/components/ui/app-text';
import { MOOD_MATRIX, MOOD_NAMES } from '../mood';

interface MoodMatrixProps {
  activeKey: MoodKey | null;
  variant?: 'compact' | 'detail';
  onSelect?: (key: MoodKey) => void;
}

export function MoodMatrix({ activeKey, variant = 'compact', onSelect }: MoodMatrixProps) {
  const theme = useAppTheme();

  if (variant === 'compact') {
    return (
      <View
        style={{
          backgroundColor: theme.colors.background,
          borderRadius: 12,
          padding: 6,
          gap: 4,
          borderWidth: 1,
          borderColor: theme.borderSubtle,
        }}>
        {MOOD_MATRIX.map((row, rowIndex) => (
          <View key={rowIndex} style={{ flexDirection: 'row', gap: 4 }}>
            {row.map((key) => {
              const active = key === activeKey;
              return (
                <View
                  key={key}
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 5,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: active ? theme.primaryTint : theme.colors.backgroundElement,
                    borderWidth: 1,
                    borderColor: active ? theme.colors.primary : theme.borderSubtle,
                  }}>
                  {active ? (
                    <View
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: 4,
                        backgroundColor: theme.colors.primary,
                      }}
                    />
                  ) : null}
                </View>
              );
            })}
          </View>
        ))}
      </View>
    );
  }

  return (
    <View
      style={{
        backgroundColor: theme.colors.background,
        borderRadius: 14,
        padding: 12,
        gap: 6,
        borderWidth: 1,
        borderColor: theme.borderSubtle,
      }}>
      {MOOD_MATRIX.map((row, rowIndex) => (
        <View key={rowIndex} style={{ flexDirection: 'row', gap: 6 }}>
          {row.map((key) => {
            const active = key === activeKey;
            const cell = (
              <View
                style={{
                  flex: 1,
                  height: 34,
                  borderRadius: 8,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: active ? theme.primaryTint : theme.colors.backgroundElement,
                  borderWidth: active ? 1 : 0,
                  borderColor: theme.colors.primary,
                }}>
                <AppText variant="tiny" tone={active ? 'primary' : 'secondary'}>
                  {MOOD_NAMES[key]}
                </AppText>
              </View>
            );
            return onSelect ? (
              <Pressable key={key} style={{ flex: 1 }} onPress={() => onSelect(key)}>
                {cell}
              </Pressable>
            ) : (
              <View key={key} style={{ flex: 1 }}>
                {cell}
              </View>
            );
          })}
        </View>
      ))}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 }}>
        <AppText variant="tiny" tone="muted">
          ← Energia baixa
        </AppText>
        <AppText variant="tiny" tone="muted">
          Energia alta →
        </AppText>
      </View>
    </View>
  );
}
