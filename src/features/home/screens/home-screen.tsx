import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { useSpotifyAuthContext } from '@/features/auth/store/spotify-auth.context';
import { ProgressionCard } from '@/features/home/components/progression-card';
import { MoodDetailSheet } from '@/features/mood/components/mood-detail-sheet';
import { MusicalMoodCard } from '@/features/mood/components/musical-mood-card';
import { useMoodData } from '@/features/mood/use-mood-data';
import { FirstRunScreen } from '@/features/onboarding/first-run-screen';
import { LevelUpOverlay } from '@/features/player/components/level-up-overlay';
import { MAX_POWER_UPS_PER_DAY } from '@/features/player/progression';
import { usePlayer } from '@/features/player/provider';
import { CompleteQuestSheet } from '@/features/quests/components/complete-quest-sheet';
import { PowerUpSheet } from '@/features/quests/components/power-up-sheet';
import { QuestCard } from '@/features/quests/components/quest-card';
import { QuestFormSheet } from '@/features/quests/components/quest-form-sheet';
import { StartQuestSheet } from '@/features/quests/components/start-quest-sheet';
import { useTodayQuests } from '@/features/quests/hooks';
import { powerUpsUsedToday } from '@/features/quests/mutations';
import type { Quest } from '@/features/quests/types';
import { useReflections } from '@/features/reflection/hooks';
import { greeting } from '@/lib/date';
import { useAppTheme } from '@/theme/use-app-theme';
import { useRouter } from 'expo-router';
import { ChevronRight, Plus, ShieldCheck, Zap } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

export default function HomeScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const { login } = useSpotifyAuthContext();
  const { uid, data, loading, error, levelUp, clearLevelUp } = usePlayer();

  const { todayQuests, completedToday, loading: questsLoading } = useTodayQuests(uid);
  const { todayReflection } = useReflections(uid, 7);
  const moodData = useMoodData();

  const [formVisible, setFormVisible] = useState(false);
  const [editingQuest, setEditingQuest] = useState<Quest | null>(null);
  const [completeQuest, setCompleteQuest] = useState<Quest | null>(null);
  const [startQuest, setStartQuest] = useState<Quest | null>(null);
  const [powerUpVisible, setPowerUpVisible] = useState(false);
  const [moodVisible, setMoodVisible] = useState(false);

  if (loading && !data) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.colors.background,
        }}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  if (data && !data.profile.onboarded) {
    return <FirstRunScreen />;
  }

  const usedPowerUps = powerUpsUsedToday(data);
  const topQuests = todayQuests.slice(0, 3);
  const proofs = data?.stats.proofsCount ?? 0;

  const openCreate = () => {
    setEditingQuest(null);
    setFormVisible(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <Screen>
        <ScreenHeader title="Hero's Hub" streak={data?.streak.currentStreak ?? 0} />

        {error ? (
          <View
            style={{
              padding: 10,
              borderRadius: 10,
              backgroundColor: theme.dangerTint,
              borderWidth: 1,
              borderColor: theme.colors.destructive,
            }}>
            <AppText variant="tiny" tone="danger">
              {error}
            </AppText>
          </View>
        ) : null}

        <View style={{ gap: 2 }}>
          <AppText variant="body" tone="secondary">
            {greeting()}, {data?.profile.displayName?.split(' ')[0] ?? 'herói'}. Um passo pequeno
            já conta.
          </AppText>
        </View>

        <ProgressionCard />

        <Pressable
          onPress={() => router.push('/(drawer)/reflection')}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            padding: 12,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: todayReflection ? theme.border : theme.colors.primary,
            backgroundColor: todayReflection ? theme.colors.backgroundElement : theme.primaryTint,
            opacity: pressed ? 0.8 : 1,
          })}>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="bodyStrong">
              {todayReflection ? 'Reflexão de hoje feita' : 'Reflexão de hoje pendente'}
            </AppText>
            <AppText variant="tiny" tone="secondary">
              {todayReflection ? 'Você pode revisar ou ajustar.' : 'Feche o loop com 3 perguntas rápidas.'}
            </AppText>
          </View>
          <ChevronRight color={todayReflection ? theme.colors.muted : theme.colors.primary} size={18} />
        </Pressable>

        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ gap: 2 }}>
              <AppText variant="title">Missões de hoje</AppText>
              <AppText variant="tiny" tone="muted">
                {questsLoading ? 'Carregando...' : `${todayQuests.length} em aberto`}
              </AppText>
            </View>
            <Pressable
              onPress={() => router.push('/(drawer)/quests')}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
              <AppText variant="caption" tone="secondary">
                Ver todas
              </AppText>
              <ChevronRight color={theme.colors.textSecondary} size={16} />
            </Pressable>
          </View>

          {topQuests.length === 0 ? (
            <EmptyState
              icon={<ShieldCheck color={theme.colors.primary} size={22} />}
              title={completedToday.length > 0 ? 'Tudo feito por hoje' : 'Nenhuma missão ainda'}
              subtitle={
                completedToday.length > 0
                  ? 'Suas missões de hoje já foram concluídas. Descanse ou registre um Power-Up.'
                  : 'Crie uma missão pequena o suficiente para começar agora.'
              }
              action={
                <Button
                  label="Criar missão"
                  onPress={openCreate}
                  left={<Plus color={theme.colors.primaryForeground} size={18} />}
                />
              }
            />
          ) : (
            <View style={{ gap: 10 }}>
              {topQuests.map((quest) => (
                <QuestCard
                  key={quest.id}
                  quest={quest}
                  onPress={() => setStartQuest(quest)}
                  onComplete={() => setCompleteQuest(quest)}
                />
              ))}
            </View>
          )}
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            padding: 12,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: theme.border,
            backgroundColor: theme.colors.backgroundElement,
          }}>
          <Pressable
            onPress={() => setPowerUpVisible(true)}
            style={({ pressed }) => ({
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              minHeight: 48,
              opacity: pressed ? 0.8 : 1,
            })}>
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: theme.amberTint,
              }}>
              <Zap color={theme.colors.secondary} size={20} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="bodyStrong">Power-Up</AppText>
              <AppText variant="tiny" tone="secondary">
                {usedPowerUps}/{MAX_POWER_UPS_PER_DAY} hoje
              </AppText>
            </View>
            <ChevronRight color={theme.colors.muted} size={17} />
          </Pressable>

          <View style={{ width: 1, height: 34, backgroundColor: theme.borderSubtle }} />

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 6 }}>
            <ShieldCheck color={theme.colors.primary} size={17} />
            <View>
              <AppText variant="bodyStrong">{proofs}</AppText>
              <AppText variant="tiny" tone="muted">
                provas
              </AppText>
            </View>
          </View>
        </View>

        <MusicalMoodCard
          isConnected={moodData.isConnected}
          loading={moodData.loading}
          mood={moodData.mood}
          tracksCount={moodData.tracks.length}
          error={moodData.error}
          onOpenDetail={() => setMoodVisible(true)}
          onConnect={login}
        />
      </Screen>

      <QuestFormSheet
        visible={formVisible}
        quest={editingQuest}
        onClose={() => {
          setFormVisible(false);
          setEditingQuest(null);
        }}
      />

      <StartQuestSheet
        visible={Boolean(startQuest)}
        quest={startQuest}
        onClose={() => setStartQuest(null)}
        onComplete={() => {
          const quest = startQuest;
          setStartQuest(null);
          setCompleteQuest(quest);
        }}
      />

      <CompleteQuestSheet
        visible={Boolean(completeQuest)}
        quest={completeQuest}
        onClose={() => setCompleteQuest(null)}
      />

      <PowerUpSheet visible={powerUpVisible} onClose={() => setPowerUpVisible(false)} />

      <MoodDetailSheet
        visible={moodVisible}
        onClose={() => setMoodVisible(false)}
        mood={moodData.mood}
        tracks={moodData.tracks}
        isConnected={moodData.isConnected}
        error={moodData.error}
        onConnect={login}
      />

      <LevelUpOverlay levelUp={levelUp} onClose={clearLevelUp} />
    </View>
  );
}
