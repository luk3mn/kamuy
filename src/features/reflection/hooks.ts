import { dateKey, daysAgo } from '@/lib/date';
import { firestore, userSubcollection } from '@/lib/firestore';
import { useEffect, useMemo, useState } from 'react';
import type { Reflection } from './types';

function toMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'object' && 'toDate' in (value as object)) {
    return (value as { toDate: () => Date }).toDate().getTime();
  }
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'string') return new Date(value).getTime();
  return 0;
}

export function useReflections(uid: string | null, days = 30) {
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setReflections([]);
      setLoading(false);
      return;
    }
    const since = new Date(`${daysAgo(days)}T00:00:00`).getTime();
    const ref = userSubcollection(uid, 'reflections');
    const unsubscribe = firestore.onSnapshot(
      ref,
      (snapshot) => {
        setReflections(
          snapshot.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Reflection, 'id'>) }))
            .filter((r) => {
              const ms = toMillis(r.createdAt);
              return ms === 0 || ms >= since;
            })
            .sort((a, b) => (toMillis(b.createdAt) || Date.now()) - (toMillis(a.createdAt) || Date.now()))
        );
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, [uid, days]);

  const today = dateKey();
  const todayReflection = useMemo(
    () => reflections.find((r) => r.id === today) ?? null,
    [reflections, today]
  );

  return { reflections, todayReflection, loading };
}
