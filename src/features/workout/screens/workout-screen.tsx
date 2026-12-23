import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Field } from '@/components/ui/field';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { usePlayer } from '@/features/player/provider';
import { dateKey, relativeDay } from '@/lib/date';
import { useAppTheme } from '@/theme/use-app-theme';
import { CalendarCheck2, CheckCircle2, Dumbbell, Trash2 } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { useWorkoutDays } from '../hooks';
import { deleteWorkoutDay, logWorkoutDay } from '../mutations';

export default function WorkoutScreen() {
  const theme = useAppTheme();
  const { uid, data } = usePlayer();
  const { days, loading } = useWorkoutDays(uid, 60);
  const today = dateKey();

  const todayLog = useMemo(() => days.find((d) => d.date === today) ?? null, [days, today]);

  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!uid) return;
    setSaving(true);
    setError(null);
    try {
      await logWorkoutDay(uid, {
        note: note || todayLog?.note || '',
        date: today,
        streak: data?.streak ?? null,
      });
      setNote('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível registrar o treino.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (id: string) => {
    Alert.alert('Remover registro', 'Deseja remover este registro de treino?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          if (!uid) return;
          setDeletingId(id);
          try {
            await deleteWorkoutDay(uid, id);
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Não foi possível remover.');
          } finally {
            setDeletingId(null);
          }
        },
      },
    ]);
  };

  return (
    <Screen>
      <ScreenHeader title="Diário de treino" streak={data?.streak.currentStreak ?? 0} />

      <View
        style={{
          borderRadius: 16,
          borderWidth: 1,
          borderColor: theme.border,
          backgroundColor: theme.colors.backgroundElement,
          padding: 14,
          gap: 12,
        }}>
        <View style={{ gap: 2 }}>
          <AppText variant="subtitle">Registrar treino de hoje</AppText>
          <AppText variant="tiny" tone="muted">
            Marque o dia em que você treinou e, se quiser, deixe uma nota.
          </AppText>
        </View>

        {todayLog ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              padding: 10,
              borderRadius: 12,
              backgroundColor: theme.attributeTint('vitality'),
              borderWidth: 1,
              borderColor: theme.attributes.vitality,
            }}>
            <CheckCircle2 color={theme.attributes.vitality} size={16} />
            <AppText variant="caption" style={{ color: theme.attributes.vitality, flex: 1 }}>
              Treino de hoje registrado.
            </AppText>
          </View>
        ) : null}

        <Field
          label="Nota (opcional)"
          placeholder={todayLog?.note || 'Ex.: Treino de pernas, 40 min'}
          value={note}
          onChangeText={setNote}
          maxLength={140}
          multiline
        />

        {error ? (
          <AppText variant="caption" tone="danger">
            {error}
          </AppText>
        ) : null}

        <Button
          label={todayLog ? 'Atualizar registro de hoje' : 'Registrar treino de hoje'}
          onPress={handleSave}
          loading={saving}
        />
      </View>

      <View style={{ gap: 10 }}>
        <AppText variant="title">Histórico</AppText>

        {loading ? (
          <AppText variant="caption" tone="muted">
            Carregando...
          </AppText>
        ) : days.length === 0 ? (
          <EmptyState
            icon={<Dumbbell color={theme.colors.primary} size={22} />}
            title="Nenhum treino registrado"
            subtitle="Registre o treino do dia para acompanhar sua consistência."
          />
        ) : (
          days.map((log) => {
            const isToday = log.date === today;
            return (
              <View
                key={log.id}
                style={{
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: isToday ? theme.attributes.vitality : theme.borderSubtle,
                  backgroundColor: theme.colors.backgroundElement,
                  padding: 12,
                  gap: 6,
                }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <CalendarCheck2 color={isToday ? theme.attributes.vitality : theme.colors.primary} size={16} />
                    <AppText variant="label" tone="primary" style={isToday ? { color: theme.attributes.vitality } : undefined}>
                      {relativeDay(log.date)}
                    </AppText>
                  </View>
                  <Pressable
                    onPress={() => confirmDelete(log.id)}
                    disabled={deletingId === log.id}
                    hitSlop={8}
                    style={{ padding: 4, opacity: deletingId === log.id ? 0.4 : 1 }}>
                    <Trash2 color={theme.colors.textSecondary} size={16} />
                  </Pressable>
                </View>
                {log.note ? (
                  <AppText variant="body">{log.note}</AppText>
                ) : (
                  <AppText variant="caption" tone="muted">
                    Treino registrado
                  </AppText>
                )}
              </View>
            );
          })
        )}
      </View>
    </Screen>
  );
}
