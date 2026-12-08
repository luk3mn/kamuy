import { AppText } from '@/components/ui/app-text';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { ProgressBar } from '@/components/ui/progress-bar';
import type { Quest } from '@/features/quests/types';
import { useAppTheme } from '@/theme/use-app-theme';
import * as Haptics from 'expo-haptics';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

const TOTAL = 120;

interface StartQuestSheetProps {
  visible: boolean;
  quest: Quest | null;
  onClose: () => void;
  onComplete: () => void;
}

export function StartQuestSheet({ visible, quest, onClose, onComplete }: StartQuestSheetProps) {
  const theme = useAppTheme();
  const [remaining, setRemaining] = useState(TOTAL);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setRemaining(TOTAL);
    setRunning(false);
  }, [visible, quest?.id]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) {
          setRunning(false);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const done = remaining === 0;
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Começar sem motivação"
      subtitle="Cansado? Comece com apenas 2 minutos.">
      <View
        style={{
          alignItems: 'center',
          gap: 12,
          padding: 20,
          borderRadius: 16,
          backgroundColor: theme.colors.background,
          borderWidth: 1,
          borderColor: theme.borderSubtle,
        }}>
        <View
          style={{
            width: 52,
            height: 52,
            borderRadius: 26,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.primaryTint,
          }}>
          <Timer color={theme.colors.primary} size={26} />
        </View>

        <AppText variant="h1" style={{ fontVariant: ['tabular-nums'] }}>
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </AppText>

        <AppText variant="body" tone="secondary" style={{ textAlign: 'center' }}>
          {done ? 'Dois minutos concluídos. O primeiro passo já foi.' : quest?.minimumAction}
        </AppText>

        <View style={{ alignSelf: 'stretch' }}>
          <ProgressBar value={TOTAL - remaining} max={TOTAL} height={8} />
        </View>

        <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch' }}>
          <Pressable
            onPress={() => setRunning((value) => !value)}
            disabled={done}
            style={{
              flex: 1,
              minHeight: 48,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
              gap: 8,
              backgroundColor: done ? theme.colors.backgroundSelected : theme.colors.primary,
              opacity: done ? 0.5 : 1,
            }}>
            {running ? (
              <Pause color={theme.colors.primaryForeground} size={18} />
            ) : (
              <Play color={theme.colors.primaryForeground} size={18} />
            )}
            <AppText variant="button" tone="onPrimary">
              {running ? 'Pausar' : remaining === TOTAL ? 'Começar' : 'Continuar'}
            </AppText>
          </Pressable>

          <Pressable
            onPress={() => {
              setRemaining(TOTAL);
              setRunning(false);
            }}
            style={{
              width: 48,
              minHeight: 48,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: theme.border,
              backgroundColor: theme.colors.backgroundElement,
            }}>
            <RotateCcw color={theme.colors.textSecondary} size={18} />
          </Pressable>
        </View>
      </View>

      <Button
        label="Já fiz a versão mínima"
        variant="secondary"
        onPress={() => {
          onClose();
          onComplete();
        }}
      />
    </BottomSheet>
  );
}
