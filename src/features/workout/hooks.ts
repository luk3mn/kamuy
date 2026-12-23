import { firestore, userSubcollection } from '@/lib/firestore';
import { useEffect, useState } from 'react';
import type { WorkoutDay } from './types';

function toMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'object' && value && 'toDate' in (value as any)) {
    const d = (value as { toDate: () => Date }).toDate();
    return d instanceof Date ? d.getTime() : 0;
  }
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'string') return new Date(value).getTime();
  return 0;
}

export function useWorkoutDays(uid: string | null, limit = 60) {
  const [days, setDays] = useState<WorkoutDay[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setDays([]);
      setLoading(false);
      return;
    }
    const ref = userSubcollection(uid, 'workoutDays');
    const unsubscribe = firestore.onSnapshot(
      ref,
      (snapshot) => {
        setDays(
          snapshot.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<WorkoutDay, 'id'>) }))
            .sort((a, b) => (b.date || '').localeCompare(a.date || '') || toMillis(b.createdAt) - toMillis(a.createdAt))
            .slice(0, limit),
        );
        setLoading(false);
      },
      () => setLoading(false),
    );
    return unsubscribe;
  }, [uid, limit]);

  return { days, loading };
}
