import { AppText } from '@/components/ui/app-text';
import { StatBadge } from '@/components/ui/stat-badge';
import type { Quest } from '@/features/quests/types';
import { useAppTheme } from '@/theme/use-app-theme';
import * as Haptics from 'expo-haptics';
import { Check } from 'lucide-react-native';
import { useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';

interface QuestCardProps {
  quest: Quest;
  completed?: boolean;
  onPress?: () => void;
  onComplete?: () => void;
}

export function QuestCard({ quest, completed = false, onPress, onComplete }: QuestCardProps) {
  const theme = useAppTheme();
  const fill = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    if (completed) return;
    Animated.timing(fill, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.timing(fill, {
      toValue: 0,
      duration: 160,
      useNativeDriver: true,
    }).start();
  };

  const handleLongPress = () => {
    if (completed) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onComplete?.();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onLongPress={handleLongPress}
      delayLongPress={500}
      style={({ pressed }) => ({
        borderRadius: 16,
        borderWidth: 1,
        borderColor: completed ? theme.borderSubtle : theme.border,
        backgroundColor: theme.colors.backgroundElement,
        padding: 14,
        gap: 8,
        opacity: pressed && !completed ? 0.92 : 1,
      })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <StatBadge attribute={quest.category} />
          <AppText variant="tiny" tone="amber">
            +10 / +25 XP
          </AppText>
        </View>

        {completed ? (
          <View
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.primaryTint,
            }}>
            <Check color={theme.colors.primary} size={15} strokeWidth={3} />
          </View>
        ) : (
          <View style={{ alignItems: 'center', gap: 2 }}>
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                borderWidth: 1.5,
                borderColor: theme.colors.primary,
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}>
              <Animated.View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: theme.primaryTint,
                  transform: [{ scale: fill }],
                }}
              />
            </View>
            <AppText variant="tiny" tone="muted">
              0.5s
            </AppText>
          </View>
        )}
      </View>

      <AppText variant="title" numberOfLines={2}>
        {quest.title}
      </AppText>

      <AppText variant="caption" tone="secondary" numberOfLines={2}>
        Mín: {quest.minimumAction}
        {quest.fullAction ? ` · Completa: ${quest.fullAction}` : ''}
        {quest.estMins ? ` · ${quest.estMins} min` : ''}
      </AppText>
    </Pressable>
  );
}
