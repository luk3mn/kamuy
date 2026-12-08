import { daysAgo } from '@/lib/date';
import { firestore, userSubcollection } from '@/lib/firestore';
import { useEffect, useMemo, useState } from 'react';
import type { BodyDay } from './types';

function toMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'object' && 'toDate' in (value as object)) {
    return (value as { toDate: () => Date }).toDate().getTime();
  }
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'string') return new Date(value).getTime();
  return 0;
}

export function useBodyDays(uid: string | null, days = 7) {
  const [bodyDays, setBodyDays] = useState<BodyDay[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setBodyDays([]);
      setLoading(false);
      return;
    }
    const since = new Date(`${daysAgo(days)}T00:00:00`).getTime();
    const ref = userSubcollection(uid, 'bodyDays');
    const unsubscribe = firestore.onSnapshot(
      ref,
      (snapshot) => {
        setBodyDays(
          snapshot.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<BodyDay, 'id'>) }))
            .filter((day) => {
              const ms = toMillis(day.createdAt);
              return ms === 0 || ms >= since;
            })
            .sort((a, b) => b.id.localeCompare(a.id))
        );
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, [uid, days]);

  const byDate = useMemo(
    () => Object.fromEntries(bodyDays.map((day) => [day.id, day])),
    [bodyDays]
  );

  return { bodyDays, byDate, loading };
}
