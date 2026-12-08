import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { useAppTheme } from '@/theme/use-app-theme';
import * as Haptics from 'expo-haptics';
import { Sparkles } from 'lucide-react-native';
import { useEffect } from 'react';
import { Modal, View } from 'react-native';

interface LevelUpOverlayProps {
  levelUp: { level: number; rankTitle: string } | null;
  onClose: () => void;
}

export function LevelUpOverlay({ levelUp, onClose }: LevelUpOverlayProps) {
  const theme = useAppTheme();

  useEffect(() => {
    if (levelUp) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [levelUp?.level]);

  return (
    <Modal visible={Boolean(levelUp)} transparent animationType="fade" onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.7)',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}>
        <View
          style={{
            width: '100%',
            alignItems: 'center',
            gap: 12,
            padding: 24,
            borderRadius: 24,
            backgroundColor: theme.surfaceCard,
            borderWidth: 1,
            borderColor: theme.colors.primary,
          }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.primaryTint,
            }}>
            <Sparkles color={theme.colors.primary} size={32} />
          </View>
          <AppText variant="tiny" tone="primary" style={{ letterSpacing: 2 }}>
            SUBIU DE NÍVEL
          </AppText>
          <AppText variant="h1">Nível {String(levelUp?.level ?? 0).padStart(2, '0')}</AppText>
          <AppText variant="subtitle" tone="secondary">
            {levelUp?.rankTitle}
          </AppText>
          <AppText variant="caption" tone="muted" style={{ textAlign: 'center' }}>
            Continue no seu ritmo. O próximo passo já está no Hub.
          </AppText>
          <Button label="Continuar" onPress={onClose} style={{ alignSelf: 'stretch' }} />
        </View>
      </View>
    </Modal>
  );
}
