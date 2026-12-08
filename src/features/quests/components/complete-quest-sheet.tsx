import { AppText } from '@/components/ui/app-text';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { usePlayer } from '@/features/player/provider';
import { XP } from '@/features/player/progression';
import { completeQuest } from '@/features/quests/mutations';
import type { Quest } from '@/features/quests/types';
import { useAppTheme } from '@/theme/use-app-theme';
import { Check } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

interface CompleteQuestSheetProps {
  visible: boolean;
  quest: Quest | null;
  onClose: () => void;
}

export function CompleteQuestSheet({ visible, quest, onClose }: CompleteQuestSheetProps) {
  const theme = useAppTheme();
  const { uid, data } = usePlayer();
  const [kind, setKind] = useState<'minimum' | 'full'>('minimum');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setKind('minimum');
    setNote('');
    setError(null);
  }, [visible, quest?.id]);

  const hasFull = Boolean(quest?.fullAction);
  const xp = XP[kind];

  const handleConfirm = async () => {
    if (!uid || !quest) return;
    setSaving(true);
    setError(null);
    try {
      await completeQuest(uid, quest, kind, note, data);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível concluir a missão.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Concluir missão"
      subtitle={quest?.title ?? 'Escolha o que você fez hoje.'}>
      <View style={{ gap: 8 }}>
        <OptionRow
          selected={kind === 'minimum'}
          title="Versão mínima"
          subtitle={quest?.minimumAction ?? 'O primeiro passo conta.'}
          xp={XP.minimum}
          onPress={() => setKind('minimum')}
        />
        <OptionRow
          selected={kind === 'full'}
          title="Versão completa"
          subtitle={quest?.fullAction ?? 'Adicione uma versão completa ao editar.'}
          xp={XP.full}
          disabled={!hasFull}
          onPress={() => hasFull && setKind('full')}
        />
      </View>

      <Field
        label="Prova de controle (opcional)"
        placeholder="Uma linha sobre como foi..."
        value={note}
        onChangeText={setNote}
        maxLength={140}
        multiline
      />

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 14,
          borderRadius: 12,
          backgroundColor: theme.amberTint,
          borderWidth: 1,
          borderColor: theme.colors.secondary,
        }}>
        <AppText variant="bodyStrong">Recompensa</AppText>
        <AppText variant="bodyStrong" tone="amber">
          +{xp} XP · +{kind === 'minimum' ? 1 : 2} {quest ? quest.category.slice(0, 3).toUpperCase() : 'ATR'}
        </AppText>
      </View>

      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}

      <Button label={`Concluir · +${xp} XP`} onPress={handleConfirm} loading={saving} />
    </BottomSheet>
  );
}

function OptionRow({
  selected,
  title,
  subtitle,
  xp,
  disabled,
  onPress,
}: {
  selected: boolean;
  title: string;
  subtitle: string;
  xp: number;
  disabled?: boolean;
  onPress: () => void;
}) {
  const theme = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: selected ? theme.colors.primary : theme.borderSubtle,
        backgroundColor: selected ? theme.primaryTint : theme.colors.background,
        opacity: disabled ? 0.45 : 1,
      }}>
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 11,
          borderWidth: 1.5,
          borderColor: selected ? theme.colors.primary : theme.colors.muted,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        {selected ? <Check color={theme.colors.primary} size={13} strokeWidth={3} /> : null}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="tiny" tone="secondary" numberOfLines={2}>
          {subtitle}
        </AppText>
      </View>
      <AppText variant="label" tone="amber">
        +{xp} XP
      </AppText>
    </Pressable>
  );
}
