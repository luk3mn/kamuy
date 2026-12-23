import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { EmptyState } from '@/components/ui/empty-state';
import { Field } from '@/components/ui/field';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { useSpotifyAuthContext } from '@/features/auth/store/spotify-auth.context';
import { MoodDetailSheet } from '@/features/mood/components/mood-detail-sheet';
import { MoodMatrix } from '@/features/mood/components/mood-matrix';
import { contrastLabel, FEELINGS, moodName } from '@/features/mood/mood';
import { useMoodData } from '@/features/mood/use-mood-data';
import { usePlayer } from '@/features/player/provider';
import type { Feeling, MoodKey } from '@/features/player/types';
import { useTodayQuests } from '@/features/quests/hooks';
import { useReflections } from '@/features/reflection/hooks';
import { saveReflection } from '@/features/reflection/mutations';
import { REFLECTION_XP } from '@/features/reflection/types';
import { WeeklyReviewCard } from '@/features/weekly/components/weekly-review-card';
import { relativeDay } from '@/lib/date';
import { useAppTheme } from '@/theme/use-app-theme';
import { ChevronRight, Lock, Music2, Sparkles } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

export default function ReflectionScreen() {
  const theme = useAppTheme();
  const { uid, data } = usePlayer();
  const { reflections, todayReflection } = useReflections(uid, 30);
  const { todayQuests, completedToday } = useTodayQuests(uid);
  const moodData = useMoodData();
  const { login } = useSpotifyAuthContext();

  const [planned, setPlanned] = useState('');
  const [happened, setHappened] = useState('');
  const [adjust, setAdjust] = useState('');
  const [feeling, setFeeling] = useState<Feeling | null>(null);
  const [questId, setQuestId] = useState<string | null>(null);
  const [predicted, setPredicted] = useState<number | null>(null);
  const [actual, setActual] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [moodVisible, setMoodVisible] = useState(false);

  useEffect(() => {
    if (!todayReflection) return;
    setPlanned(todayReflection.planned);
    setHappened(todayReflection.happened);
    setAdjust(todayReflection.adjust);
    setFeeling(todayReflection.feeling);
    setQuestId(todayReflection.prediction?.questId ?? null);
    setPredicted(todayReflection.prediction?.predicted ?? null);
    setActual(todayReflection.prediction?.actual ?? null);
  }, [todayReflection?.id]);

  const questOptions = useMemo(() => {
    const seen = new Set<string>();
    return [...todayQuests, ...completedToday].filter((quest) => {
      if (seen.has(quest.id)) return false;
      seen.add(quest.id);
      return true;
    });
  }, [todayQuests, completedToday]);

  const isNew = !todayReflection;
  const canSave = planned.trim().length > 0 || happened.trim().length > 0 || adjust.trim().length > 0;

  const handleSave = async () => {
    if (!uid || !canSave) return;
    setSaving(true);
    setError(null);
    try {
      await saveReflection(
        uid,
        {
          planned,
          happened,
          adjust,
          prediction:
            questId && predicted !== null && actual !== null
              ? { questId, predicted, actual }
              : null,
          feeling,
          moodKey: moodData.mood?.moodKey ?? null,
        },
        isNew
      );
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível salvar a reflexão.');
    } finally {
      setSaving(false);
    }
  };

  const history = reflections.filter((reflection) => reflection.id !== todayReflection?.id).slice(0, 7);

  return (
    <Screen>
      <ScreenHeader title="Reflexão" streak={data?.streak.currentStreak ?? 0} />

      <View
        style={{
          padding: 14,
          borderRadius: 16,
          backgroundColor: theme.primaryTint,
          borderWidth: 1,
          borderColor: theme.borderSubtle,
          gap: 4,
        }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Sparkles color={theme.colors.primary} size={16} />
          <AppText variant="bodyStrong" tone="primary">
            {isNew ? `+${REFLECTION_XP} XP · +1 SPR` : 'Reflexão de hoje registrada'}
          </AppText>
        </View>
        <AppText variant="caption" tone="secondary">
          Três perguntas curtas. Sem cobrança, sem nota.
        </AppText>
      </View>

      <Field
        label="O que eu planejei?"
        placeholder="Ex.: Treinar depois do trabalho"
        value={planned}
        onChangeText={setPlanned}
        multiline
        maxLength={400}
      />
      <Field
        label="O que aconteceu?"
        placeholder="Ex.: Fiz só 5 minutos, mas fui"
        value={happened}
        onChangeText={setHappened}
        multiline
        maxLength={400}
      />
      <Field
        label="O que eu ajusto amanhã?"
        placeholder="Ex.: Deixar a roupa pronta na noite anterior"
        value={adjust}
        onChangeText={setAdjust}
        multiline
        maxLength={400}
      />

      <View
        style={{
          borderRadius: 16,
          borderWidth: 1,
          borderColor: theme.border,
          backgroundColor: theme.colors.backgroundElement,
          padding: 14,
          gap: 10,
        }}>
        <View style={{ gap: 2 }}>
          <AppText variant="subtitle">Previsão x resultado</AppText>
          <AppText variant="tiny" tone="muted">
            Escolha uma missão do dia e compare a dificuldade esperada com a real.
          </AppText>
        </View>

        {questOptions.length === 0 ? (
          <AppText variant="caption" tone="muted">
            Nenhuma missão hoje. Crie uma no Quest Log para comparar.
          </AppText>
        ) : (
          <View style={{ gap: 6 }}>
            {questOptions.map((quest) => {
              const selected = questId === quest.id;
              return (
                <Pressable
                  key={quest.id}
                  onPress={() => setQuestId(selected ? null : quest.id)}
                  style={{
                    padding: 10,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: selected ? theme.colors.primary : theme.borderSubtle,
                    backgroundColor: selected ? theme.primaryTint : theme.colors.background,
                  }}>
                  <AppText variant="bodyStrong" numberOfLines={1}>
                    {quest.title}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        )}

        <ScaleRow label="Dificuldade prevista" value={predicted} onChange={setPredicted} />
        <ScaleRow label="Dificuldade real" value={actual} onChange={setActual} />
      </View>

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
          <AppText variant="subtitle">Como você se sente?</AppText>
          <AppText variant="tiny" tone="muted">
            Compare seu sentimento com o humor musical do dia.
          </AppText>
        </View>

        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          {FEELINGS.map((item) => (
            <Chip
              key={item.id}
              label={item.label}
              selected={feeling === item.id}
              onPress={() => setFeeling(feeling === item.id ? null : item.id)}
            />
          ))}
        </View>

        <Pressable
          onPress={() => setMoodVisible(true)}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            padding: 12,
            borderRadius: 12,
            backgroundColor: theme.colors.background,
            borderWidth: 1,
            borderColor: theme.borderSubtle,
            opacity: pressed ? 0.8 : 1,
          })}>
          <View
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.primaryTint,
            }}>
            <Music2 color={theme.colors.primary} size={17} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="bodyStrong">
              {moodData.isConnected ? moodName(moodData.mood?.moodKey) : 'Spotify desconectado'}
            </AppText>
            <AppText variant="tiny" tone="secondary">
              {moodData.isConnected
                ? contrastLabel(moodData.mood, feeling)
                : 'Conecte para comparar música e sentimento.'}
            </AppText>
          </View>
          <MoodMatrix activeKey={moodData.mood?.moodKey ?? null} variant="compact" />
          <ChevronRight color={theme.colors.muted} size={16} />
        </Pressable>
      </View>

      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}

      <Button
        label={isNew ? `Salvar reflexão · +${REFLECTION_XP} XP` : 'Atualizar reflexão'}
        onPress={handleSave}
        disabled={!canSave}
        loading={saving}
      />

      <View
        style={{
          borderRadius: 16,
          borderWidth: 1,
          borderColor: theme.borderSubtle,
          backgroundColor: theme.colors.backgroundElement,
          padding: 14,
          gap: 8,
          opacity: 0.7,
        }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Lock color={theme.colors.muted} size={16} />
          <AppText variant="bodyStrong" tone="secondary" style={{ flex: 1 }}>
            Identity Rewrite
          </AppText>
          <View
            style={{
              paddingHorizontal: 8,
              paddingVertical: 2,
              borderRadius: 6,
              backgroundColor: theme.colors.backgroundSelected,
            }}>
            <AppText variant="tiny" tone="muted">
              EM BREVE
            </AppText>
          </View>
        </View>
        <AppText variant="tiny" tone="muted">
          Um fluxo semanal guiado para reescrever a identidade, ligado ao SPR.
        </AppText>
      </View>

      <WeeklyReviewCard />

      <View style={{ gap: 8 }}>
        <AppText variant="title">Histórico</AppText>
        {history.length === 0 ? (
          <EmptyState
            icon={<Sparkles color={theme.colors.primary} size={22} />}
            title="Sem reflexões anteriores"
            subtitle="A primeira aparece aqui depois que você salvar hoje."
          />
        ) : (
          history.map((reflection) => (
            <View
              key={reflection.id}
              style={{
                padding: 12,
                borderRadius: 12,
                backgroundColor: theme.colors.backgroundElement,
                borderWidth: 1,
                borderColor: theme.borderSubtle,
                gap: 4,
              }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <AppText variant="label" tone="secondary">
                  {relativeDay(reflection.id)}
                </AppText>
                {reflection.moodKey ? (
                  <AppText variant="tiny" tone="muted">
                    {moodName(reflection.moodKey as MoodKey)}
                  </AppText>
                ) : null}
              </View>
              <AppText variant="body" numberOfLines={2}>
                {reflection.happened || reflection.planned || 'Sem texto.'}
              </AppText>
            </View>
          ))
        )}
      </View>

      <MoodDetailSheet
        visible={moodVisible}
        onClose={() => setMoodVisible(false)}
        mood={moodData.mood}
        tracks={moodData.tracks}
        isConnected={moodData.isConnected}
        error={moodData.error}
        onConnect={login}
      />
    </Screen>
  );
}

function ScaleRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null;
  onChange: (value: number) => void;
}) {
  const theme = useAppTheme();
  return (
    <View style={{ gap: 6 }}>
      <AppText variant="tiny" tone="secondary">
        {label}
      </AppText>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {[1, 2, 3, 4, 5].map((item) => {
          const selected = value === item;
          return (
            <Pressable
              key={item}
              onPress={() => onChange(item)}
              style={{
                flex: 1,
                height: 40,
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: selected ? theme.colors.primary : theme.borderSubtle,
                backgroundColor: selected ? theme.primaryTint : theme.colors.background,
              }}>
              <AppText variant="bodyStrong" tone={selected ? 'primary' : 'secondary'}>
                {item}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
