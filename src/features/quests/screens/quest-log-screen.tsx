import { AppText } from '@/components/ui/app-text';
import { EmptyState } from '@/components/ui/empty-state';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { StatBadge } from '@/components/ui/stat-badge';
import { usePlayer } from '@/features/player/provider';
import { CompleteQuestSheet } from '@/features/quests/components/complete-quest-sheet';
import { QuestCard } from '@/features/quests/components/quest-card';
import { QuestFormSheet } from '@/features/quests/components/quest-form-sheet';
import { StartQuestSheet } from '@/features/quests/components/start-quest-sheet';
import { useCompletions, useTodayQuests, useQuests, toMillis } from '@/features/quests/hooks';
import type { Quest } from '@/features/quests/types';
import { WeeklyReviewCard } from '@/features/weekly/components/weekly-review-card';
import { dateKey, relativeDay, startOfWeek } from '@/lib/date';
import { ATTRIBUTE_META } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';
import { CheckCircle2, NotebookText, Plus, Zap } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

type Tab = 'today' | 'week' | 'completed';

export default function QuestLogScreen() {
  const theme = useAppTheme();
  const { uid, data } = usePlayer();
  const { quests } = useQuests(uid);
  const { todayQuests, completedToday } = useTodayQuests(uid);
  const { completions } = useCompletions(uid, 30);

  const [tab, setTab] = useState<Tab>('today');
  const [formVisible, setFormVisible] = useState(false);
  const [editingQuest, setEditingQuest] = useState<Quest | null>(null);
  const [completeQuest, setCompleteQuest] = useState<Quest | null>(null);
  const [startQuest, setStartQuest] = useState<Quest | null>(null);

  const weekStart = startOfWeek().getTime();
  const weekCompletions = useMemo(
    () => completions.filter((c) => toMillis(c.completedAt) >= weekStart),
    [completions, weekStart]
  );

  const questById = useMemo(
    () => Object.fromEntries(quests.map((quest) => [quest.id, quest])),
    [quests]
  );

  const openCreate = () => {
    setEditingQuest(null);
    setFormVisible(true);
  };

  const openEdit = (quest: Quest) => {
    setEditingQuest(quest);
    setFormVisible(true);
  };

  return (
    <Screen>
      <ScreenHeader
        title="Quest Log"
        streak={data?.streak.currentStreak ?? 0}
        right={
          <Pressable
            onPress={openCreate}
            hitSlop={8}
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.colors.primary,
            }}>
            <Plus color={theme.colors.primaryForeground} size={22} />
          </Pressable>
        }
      />

      <View
        style={{
          flexDirection: 'row',
          padding: 4,
          borderRadius: 14,
          backgroundColor: theme.colors.backgroundElement,
          borderWidth: 1,
          borderColor: theme.borderSubtle,
          gap: 4,
        }}>
        {(
          [
            { id: 'today', label: 'Hoje' },
            { id: 'week', label: 'Semana' },
            { id: 'completed', label: 'Concluídas' },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => setTab(item.id)}
              style={{
                flex: 1,
                minHeight: 40,
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: active ? theme.colors.primary : 'transparent',
              }}>
              <AppText
                variant="label"
                color={active ? theme.colors.primaryForeground : theme.colors.textSecondary}>
                {item.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {tab === 'today' ? (
        <View style={{ gap: 12 }}>
          {todayQuests.length === 0 && completedToday.length === 0 ? (
            <EmptyState
              icon={<NotebookText color={theme.colors.primary} size={22} />}
              title="Nenhuma missão para hoje"
              subtitle="Crie uma missão com versão mínima. O primeiro passo pode ser bem pequeno."
              action={<Pressable onPress={openCreate}><AppText variant="bodyStrong" tone="primary">Criar missão</AppText></Pressable>}
            />
          ) : null}

          {todayQuests.length > 0 ? (
            <View style={{ gap: 10 }}>
              <AppText variant="caption" tone="muted">
                Em aberto · {todayQuests.length}
              </AppText>
              {todayQuests.map((quest) => (
                <QuestCard
                  key={quest.id}
                  quest={quest}
                  onPress={() => openEdit(quest)}
                  onComplete={() => setCompleteQuest(quest)}
                />
              ))}
            </View>
          ) : null}

          {completedToday.length > 0 ? (
            <View style={{ gap: 10 }}>
              <AppText variant="caption" tone="muted">
                Concluídas hoje · {completedToday.length}
              </AppText>
              {completedToday.map((quest) => (
                <QuestCard key={quest.id} quest={quest} completed />
              ))}
            </View>
          ) : null}

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              padding: 12,
              borderRadius: 12,
              backgroundColor: theme.primaryTint,
              borderWidth: 1,
              borderColor: theme.borderSubtle,
            }}>
            <Zap color={theme.colors.primary} size={16} />
            <AppText variant="tiny" tone="secondary" style={{ flex: 1 }}>
              Toque para editar. Segure por 0,5s para concluir.
            </AppText>
          </View>
        </View>
      ) : null}

      {tab === 'week' ? (
        <View style={{ gap: 12 }}>
          <WeeklyReviewCard />

          <View style={{ gap: 8 }}>
            <AppText variant="caption" tone="muted">
              Concluídas nesta semana · {weekCompletions.length}
            </AppText>
            {weekCompletions.length === 0 ? (
              <AppText variant="caption" tone="muted">
                A semana ainda está começando. Cada pequeno passo aparece aqui.
              </AppText>
            ) : (
              weekCompletions.map((completion) => {
                const quest = questById[completion.questId];
                return (
                  <View
                    key={completion.id}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
                      padding: 12,
                      borderRadius: 12,
                      backgroundColor: theme.colors.backgroundElement,
                      borderWidth: 1,
                      borderColor: theme.borderSubtle,
                    }}>
                    <CheckCircle2 color={theme.colors.primary} size={18} />
                    <View style={{ flex: 1, gap: 2 }}>
                      <AppText variant="bodyStrong" numberOfLines={1}>
                        {completion.kind === 'powerup'
                          ? completion.proofNote || 'Power-Up'
                          : quest?.title ?? 'Missão'}
                      </AppText>
                      <AppText variant="tiny" tone="muted">
                        {completion.kind === 'minimum'
                          ? 'Versão mínima'
                          : completion.kind === 'full'
                            ? 'Versão completa'
                            : 'Power-Up'}{' '}
                        · +{completion.xp} XP
                      </AppText>
                    </View>
                    {completion.category ? (
                      <StatBadge attribute={completion.category} />
                    ) : null}
                  </View>
                );
              })
            )}
          </View>
        </View>
      ) : null}

      {tab === 'completed' ? (
        <View style={{ gap: 10 }}>
          {completions.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 color={theme.colors.primary} size={22} />}
              title="Nada concluído ainda"
              subtitle="A primeira prova de controle aparece aqui quando você concluir uma missão."
            />
          ) : (
            completions.map((completion) => {
              const quest = questById[completion.questId];
              const date = dateKey(new Date(toMillis(completion.completedAt)));
              return (
                <View
                  key={completion.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'flex-start',
                    gap: 10,
                    padding: 12,
                    borderRadius: 12,
                    backgroundColor: theme.colors.backgroundElement,
                    borderWidth: 1,
                    borderColor: theme.borderSubtle,
                  }}>
                  <CheckCircle2 color={theme.colors.primary} size={18} style={{ marginTop: 2 }} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <AppText variant="bodyStrong" numberOfLines={1}>
                      {completion.kind === 'powerup'
                        ? completion.proofNote || 'Power-Up'
                        : quest?.title ?? 'Missão'}
                    </AppText>
                    <AppText variant="tiny" tone="muted">
                      {relativeDay(date)} ·{' '}
                      {completion.kind === 'minimum'
                        ? 'mínima'
                        : completion.kind === 'full'
                          ? 'completa'
                          : 'Power-Up'}{' '}
                      · +{completion.xp} XP
                    </AppText>
                    {completion.kind !== 'powerup' && completion.proofNote ? (
                      <AppText variant="tiny" tone="secondary">
                        “{completion.proofNote}”
                      </AppText>
                    ) : null}
                  </View>
                  {completion.category ? (
                    <StatBadge attribute={completion.category} />
                  ) : null}
                </View>
              );
            })
          )}
        </View>
      ) : null}

      <QuestFormSheet
        visible={formVisible}
        quest={editingQuest}
        onClose={() => {
          setFormVisible(false);
          setEditingQuest(null);
        }}
      />

      <CompleteQuestSheet
        visible={Boolean(completeQuest)}
        quest={completeQuest}
        onClose={() => setCompleteQuest(null)}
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
    </Screen>
  );
}
