import { AppText } from '@/components/ui/app-text';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Field } from '@/components/ui/field';
import { usePlayer } from '@/features/player/provider';
import type { AttributeKey } from '@/features/player/types';
import { createQuest, updateQuest } from '@/features/quests/mutations';
import type { Quest } from '@/features/quests/types';
import { ATTRIBUTE_META } from '@/theme/tokens';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

interface QuestFormSheetProps {
  visible: boolean;
  onClose: () => void;
  quest?: Quest | null;
}

const CATEGORIES = Object.keys(ATTRIBUTE_META) as AttributeKey[];

export function QuestFormSheet({ visible, onClose, quest }: QuestFormSheetProps) {
  const { uid } = usePlayer();
  const isEditing = Boolean(quest);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<AttributeKey>('strength');
  const [minimumAction, setMinimumAction] = useState('');
  const [fullAction, setFullAction] = useState('');
  const [estMins, setEstMins] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setTitle(quest?.title ?? '');
    setCategory(quest?.category ?? 'strength');
    setMinimumAction(quest?.minimumAction ?? '');
    setFullAction(quest?.fullAction ?? '');
    setEstMins(quest?.estMins ? String(quest.estMins) : '');
    setError(null);
  }, [visible, quest]);

  const canSave = title.trim().length > 0 && minimumAction.trim().length > 0 && Boolean(uid);

  const handleSave = async () => {
    if (!uid || !canSave) return;
    setSaving(true);
    setError(null);
    try {
      const payload = {
        goalId: quest?.goalId ?? null,
        title: title.trim(),
        category,
        minimumAction: minimumAction.trim(),
        fullAction: fullAction.trim() || null,
        estMins: estMins ? Number(estMins) : null,
        type: quest?.type ?? ('daily' as const),
        status: quest?.status ?? ('pending' as const),
      };

      if (quest) await updateQuest(uid, quest.id, payload);
      else await createQuest(uid, payload);

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível salvar a missão.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={isEditing ? 'Editar missão' : 'Nova missão'}
      subtitle="Toda missão começa pela versão mínima.">
      <Field
        label="Título"
        placeholder="Ex.: Treinar força"
        value={title}
        onChangeText={setTitle}
        maxLength={80}
      />

      <View style={{ gap: 6 }}>
        <AppText variant="caption" style={{ fontFamily: 'Sora_600SemiBold' }}>
          Atributo
        </AppText>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {CATEGORIES.map((key) => (
            <Chip
              key={key}
              label={ATTRIBUTE_META[key].code}
              selected={category === key}
              onPress={() => setCategory(key)}
            />
          ))}
        </View>
      </View>

      <Field
        label="Versão mínima"
        placeholder="Ex.: 5 minutos de flexões"
        value={minimumAction}
        onChangeText={setMinimumAction}
        maxLength={120}
      />

      <Field
        label="Versão completa (opcional)"
        placeholder="Ex.: Treino completo de força"
        value={fullAction}
        onChangeText={setFullAction}
        maxLength={120}
      />

      <Field
        label="Tempo estimado (min)"
        placeholder="Ex.: 45"
        value={estMins}
        onChangeText={(value) => setEstMins(value.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        maxLength={3}
      />

      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}

      <Button
        label={isEditing ? 'Salvar alterações' : 'Criar missão'}
        onPress={handleSave}
        disabled={!canSave}
        loading={saving}
      />
    </BottomSheet>
  );
}
