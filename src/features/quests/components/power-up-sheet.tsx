import { AppText } from '@/components/ui/app-text';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { usePlayer } from '@/features/player/provider';
import { MAX_POWER_UPS_PER_DAY, XP } from '@/features/player/progression';
import { logPowerUp, powerUpsUsedToday } from '@/features/quests/mutations';
import { useAppTheme } from '@/theme/use-app-theme';
import { Zap } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

interface PowerUpSheetProps {
  visible: boolean;
  onClose: () => void;
}

export function PowerUpSheet({ visible, onClose }: PowerUpSheetProps) {
  const theme = useAppTheme();
  const { uid, data } = usePlayer();
  const used = powerUpsUsedToday(data);
  const remaining = Math.max(0, MAX_POWER_UPS_PER_DAY - used);

  const [text, setText] = useState('');
  const [resistance, setResistance] = useState(3);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setText('');
    setResistance(3);
    setError(null);
  }, [visible]);

  const handleSave = async () => {
    if (!uid || !text.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await logPowerUp(uid, { text: text.trim(), resistance }, data);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível registrar o Power-Up.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Power-Up"
      subtitle="Registre algo difícil que você fez hoje.">
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          padding: 14,
          borderRadius: 12,
          backgroundColor: theme.amberTint,
          borderWidth: 1,
          borderColor: theme.colors.secondary,
        }}>
        <Zap color={theme.colors.secondary} size={20} />
        <View style={{ flex: 1 }}>
          <AppText variant="bodyStrong" tone="amber">
            +{XP.powerup} XP fixo
          </AppText>
          <AppText variant="tiny" tone="secondary">
            Pedir algo e ouvir um não conta igual. Tentar já é a prova.
          </AppText>
        </View>
        <AppText variant="label" tone="secondary">
          {used}/{MAX_POWER_UPS_PER_DAY}
        </AppText>
      </View>

      <Field
        label="O que você fez?"
        placeholder="Ex.: Pedi um aumento"
        value={text}
        onChangeText={setText}
        maxLength={140}
        multiline
      />

      <View style={{ gap: 8 }}>
        <AppText variant="caption" style={{ fontFamily: 'Sora_600SemiBold' }}>
          Resistência percebida
        </AppText>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[1, 2, 3, 4, 5].map((value) => {
            const selected = resistance === value;
            return (
              <Pressable
                key={value}
                onPress={() => setResistance(value)}
                style={{
                  flex: 1,
                  height: 44,
                  borderRadius: 12,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: selected ? theme.colors.primary : theme.borderSubtle,
                  backgroundColor: selected ? theme.primaryTint : theme.colors.background,
                }}>
                <AppText variant="bodyStrong" tone={selected ? 'primary' : 'secondary'}>
                  {value}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <AppText variant="tiny" tone="muted">
          De 1 (leve) a 5 (muito difícil). Não muda o XP.
        </AppText>
      </View>

      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}

      <Button
        label={remaining > 0 ? `Registrar Power-Up · +${XP.powerup} XP` : 'Limite diário atingido'}
        onPress={handleSave}
        disabled={!text.trim() || remaining === 0}
        loading={saving}
      />
    </BottomSheet>
  );
}
