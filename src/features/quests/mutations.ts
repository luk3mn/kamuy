import { dateKey, daysAgo } from '@/lib/date';
import { db, firestore, queueWrite, userRef, userSubcollection } from '@/lib/firestore';
import * as Haptics from 'expo-haptics';
import { MAX_POWER_UPS_PER_DAY, STAT_POINTS, XP } from '@/features/player/progression';
import type { UserDoc } from '@/features/player/types';
import type { NewQuest, Quest } from './types';

function normalizeDate(value: unknown): string | null {
  if (typeof value === 'string' && value.length >= 10) return value.slice(0, 10);
  if (value && typeof value === 'object' && 'toDate' in (value as any)) {
    const d = (value as { toDate: () => Date }).toDate();
    if (d instanceof Date && !Number.isNaN(d.getTime())) return dateKey(d);
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) return dateKey(value);
  return null;
}

function nextStreak(user: UserDoc | null) {
  const today = dateKey();
  const yesterday = daysAgo(1);
  const streak = user?.streak ?? { currentStreak: 0, bestStreak: 0, lastActiveDate: null };
  const last = normalizeDate(streak.lastActiveDate);

  if (last === today) {
    const current = Math.max(1, streak.currentStreak ?? 0);
    return {
      currentStreak: current,
      bestStreak: Math.max(current, streak.bestStreak ?? 0),
      lastActiveDate: today,
    };
  }

  const current = last === yesterday ? Math.max(0, streak.currentStreak ?? 0) + 1 : 1;
  return {
    currentStreak: current,
    bestStreak: Math.max(current, streak.bestStreak ?? 0),
    lastActiveDate: today,
  };
}

export async function createGoal(
  uid: string,
  input: { title: string; category: NewQuest['category'] }
) {
  const ref = firestore.doc(userSubcollection(uid, 'goals'));
  await queueWrite(
    firestore.setDoc(ref, {
      title: input.title.trim(),
      category: input.category,
      status: 'active',
      createdAt: firestore.Timestamp.now(),
    })
  );
  return ref.id;
}

export async function createQuest(uid: string, input: NewQuest) {
  const ref = firestore.doc(userSubcollection(uid, 'quests'));
  await queueWrite(
    firestore.setDoc(ref, {
      goalId: input.goalId ?? null,
      title: input.title.trim(),
      category: input.category,
      minimumAction: input.minimumAction.trim(),
      fullAction: input.fullAction?.trim() || null,
      estMins: input.estMins ?? null,
      type: input.type ?? 'daily',
      status: input.status ?? 'pending',
      dueDate: input.dueDate ?? null,
      lastCompletedDate: null,
      createdAt: firestore.Timestamp.now(),
    })
  );
  return ref.id;
}

export async function updateQuest(uid: string, questId: string, patch: Partial<NewQuest>) {
  await queueWrite(firestore.updateDoc(firestore.doc(db, 'users', uid, 'quests', questId), patch));
}

export async function archiveQuest(uid: string, questId: string) {
  await queueWrite(
    firestore.updateDoc(firestore.doc(db, 'users', uid, 'quests', questId), {
      status: 'archived',
    })
  );
}

export async function completeQuest(
  uid: string,
  quest: Quest,
  kind: 'minimum' | 'full',
  proofNote: string | undefined,
  user: UserDoc | null
) {
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

  const today = dateKey();
  const xp = XP[kind];
  const points = STAT_POINTS[kind];
  const batch = firestore.writeBatch(db);

  const completionRef = firestore.doc(userSubcollection(uid, 'completions'));
  batch.set(completionRef, {
    questId: quest.id,
    category: quest.category,
    kind,
    xp,
    proofNote: proofNote?.trim() || null,
    resistance: null,
    completedAt: firestore.Timestamp.now(),
  });

  batch.update(firestore.doc(db, 'users', uid, 'quests', quest.id), {
    lastCompletedDate: today,
    completedAt: firestore.Timestamp.now(),
  });

  batch.update(userRef(uid), {
    'progression.currentXp': firestore.increment(xp),
    'progression.totalXpEarned': firestore.increment(xp),
    'stats.proofsCount': firestore.increment(1),
    [`attributes.${quest.category}`]: firestore.increment(points),
    streak: nextStreak(user),
  });

  await queueWrite(batch.commit());
  return { xp, points };
}

export async function logPowerUp(
  uid: string,
  input: { text: string; resistance: number },
  user: UserDoc | null
) {
  const today = dateKey();
  const count =
    user?.powerUpsToday?.date === today ? (user.powerUpsToday.count ?? 0) : 0;

  if (count >= MAX_POWER_UPS_PER_DAY) {
    throw new Error(`Limite de ${MAX_POWER_UPS_PER_DAY} Power-Ups por dia.`);
  }

  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

  const batch = firestore.writeBatch(db);
  const completionRef = firestore.doc(userSubcollection(uid, 'completions'));

  batch.set(completionRef, {
    questId: 'powerup',
    category: null,
    kind: 'powerup',
    xp: XP.powerup,
    proofNote: input.text.trim(),
    resistance: input.resistance,
    completedAt: firestore.Timestamp.now(),
  });

  batch.update(userRef(uid), {
    'progression.currentXp': firestore.increment(XP.powerup),
    'progression.totalXpEarned': firestore.increment(XP.powerup),
    'stats.proofsCount': firestore.increment(1),
    powerUpsToday: { date: today, count: count + 1 },
    streak: nextStreak(user),
  });

  await queueWrite(batch.commit());
  return { xp: XP.powerup, remaining: MAX_POWER_UPS_PER_DAY - count - 1 };
}

export function powerUpsUsedToday(user: UserDoc | null): number {
  if (!user?.powerUpsToday) return 0;
  return user.powerUpsToday.date === dateKey() ? user.powerUpsToday.count ?? 0 : 0;
}
