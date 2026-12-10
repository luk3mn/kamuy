import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Field } from '@/components/ui/field';
import { Screen } from '@/components/ui/screen';
import { usePlayer } from '@/features/player/provider';
import type { AttributeKey } from '@/features/player/types';
import { createGoal, createQuest } from '@/features/quests/mutations';
import { firestore, queueWrite, userRef } from '@/lib/firestore';
import { ATTRIBUTE_META } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';
import * as Haptics from 'expo-haptics';
import { Compass, Sparkles } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

const CATEGORIES = Object.keys(ATTRIBUTE_META) as AttributeKey[];

export function FirstRunScreen() {
  const theme = useAppTheme();
  const { uid, data } = usePlayer();
  const [goalTitle, setGoalTitle] = useState('');
  const [questTitle, setQuestTitle] = useState('');
  const [category, setCategory] = useState<AttributeKey>('strength');
  const [minimumAction, setMinimumAction] = useState('');
  const [fullAction, setFullAction] = useState('');
  const [estMins, setEstMins] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSave =
    Boolean(uid) &&
    goalTitle.trim().length > 0 &&
    questTitle.trim().length > 0 &&
    minimumAction.trim().length > 0;

  const handleStart = async () => {
    if (!uid || !canSave) return;
    setSaving(true);
    setError(null);
    try {
      const goalId = await createGoal(uid, { title: goalTitle, category });
      await createQuest(uid, {
        goalId,
        title: questTitle,
        category,
        minimumAction,
        fullAction: fullAction.trim() || null,
        estMins: estMins ? Number(estMins) : null,
        type: 'daily',
        status: 'pending',
      });
      await queueWrite(firestore.updateDoc(userRef(uid), { 'profile.onboarded': true }));
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível começar.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <View style={{ gap: 6, paddingTop: 12 }}>
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 18,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.primaryTint,
            marginBottom: 8,
          }}>
          <Compass color={theme.colors.primary} size={28} />
        </View>
        <AppText variant="tiny" tone="primary" style={{ letterSpacing: 2 }}>
          PRIMEIRA MISSÃO
        </AppText>
        <AppText variant="h1">Olá, {data?.profile.displayName?.split(' ')[0] ?? 'herói'}.</AppText>
        <AppText variant="body" tone="secondary">
          Um objetivo grande vira uma missão pequena. Comece pelo primeiro passo de hoje.
        </AppText>
      </View>

      <View style={{ gap: 14 }}>
        <Field
          label="Seu objetivo"
          placeholder="Ex.: Cuidar melhor do corpo"
          value={goalTitle}
          onChangeText={setGoalTitle}
          maxLength={80}
        />

        <View style={{ gap: 6 }}>
          <AppText variant="caption" style={{ fontFamily: 'Sora_600SemiBold' }}>
            Atributo principal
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
          label="Primeira missão"
          placeholder="Ex.: Treinar força"
          value={questTitle}
          onChangeText={setQuestTitle}
          maxLength={80}
        />
        <Field
          label="Versão mínima"
          placeholder="Ex.: 5 minutos de flexões"
          value={minimumAction}
          onChangeText={setMinimumAction}
          maxLength={120}
        />
        <Field
          label="Versão completa (opcional)"
          placeholder="Ex.: Treino completo"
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
      </View>

      <View
        style={{
          flexDirection: 'row',
          gap: 10,
          padding: 14,
          borderRadius: 14,
          backgroundColor: theme.primaryTint,
          borderWidth: 1,
          borderColor: theme.borderSubtle,
        }}>
        <Sparkles color={theme.colors.primary} size={18} />
        <AppText variant="caption" tone="secondary" style={{ flex: 1 }}>
          A versão mínima já mantém sua sequência. O importante é o primeiro passo, não o
          tamanho dele.
        </AppText>
      </View>

      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}

      <Button label="Começar minha jornada" onPress={handleStart} disabled={!canSave} loading={saving} />
    </Screen>
  );
}
