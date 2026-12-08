import { dateKey, daysAgo } from '@/lib/date';
import { firestore, userSubcollection } from '@/lib/firestore';
import { useEffect, useMemo, useState } from 'react';
import type { Completion, Goal, Quest } from './types';

function toMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'object' && 'toDate' in (value as object)) {
    return (value as { toDate: () => Date }).toDate().getTime();
  }
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'string') return new Date(value).getTime();
  return 0;
}

export function useGoals(uid: string | null) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setGoals([]);
      setLoading(false);
      return;
    }
    const ref = userSubcollection(uid, 'goals');
    const unsubscribe = firestore.onSnapshot(ref, (snapshot) => {
      setGoals(
        snapshot.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Goal, 'id'>) }))
          .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
      );
      setLoading(false);
    });
    return unsubscribe;
  }, [uid]);

  return { goals, loading };
}

export function useQuests(uid: string | null) {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!uid) {
      setQuests([]);
      setLoading(false);
      return;
    }
    const ref = userSubcollection(uid, 'quests');
    const unsubscribe = firestore.onSnapshot(
      ref,
      (snapshot) => {
        setQuests(
          snapshot.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Quest, 'id'>) }))
            .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
        );
        setLoading(false);
        setError(null);
      },
      (e) => {
        setError(e.message);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [uid]);

  return { quests, loading, error };
}

export function useCompletions(uid: string | null, days = 30) {
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setCompletions([]);
      setLoading(false);
      return;
    }
    const since = new Date(`${daysAgo(days)}T00:00:00`).getTime();
    const ref = userSubcollection(uid, 'completions');
    const unsubscribe = firestore.onSnapshot(
      ref,
      (snapshot) => {
        setCompletions(
          snapshot.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Completion, 'id'>) }))
            .filter((c) => {
              const ms = toMillis(c.completedAt);
              return ms === 0 || ms >= since;
            })
            .sort((a, b) => (toMillis(b.completedAt) || Date.now()) - (toMillis(a.completedAt) || Date.now()))
        );
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, [uid, days]);

  return { completions, loading };
}

export function useTodayQuests(uid: string | null) {
  const { quests, loading, error } = useQuests(uid);
  const today = dateKey();

  const todayQuests = useMemo(
    () =>
      quests.filter(
        (quest) => quest.status !== 'archived' && quest.lastCompletedDate !== today
      ),
    [quests, today]
  );

  const completedToday = useMemo(
    () => quests.filter((quest) => quest.lastCompletedDate === today),
    [quests, today]
  );

  return { quests, todayQuests, completedToday, loading, error };
}

export function sortCompletionsByDate(completions: Completion[]): Completion[] {
  return [...completions].sort((a, b) => toMillis(b.completedAt) - toMillis(a.completedAt));
}

export { toMillis };
