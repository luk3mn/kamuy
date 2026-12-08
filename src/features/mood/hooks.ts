import { dateKey, daysAgo } from '@/lib/date';
import { db, firestore, userRef } from '@/lib/firestore';
import type { MoodSnapshot } from '@/features/player/types';
import { useEffect, useRef, useState } from 'react';
import { usePlayer } from '@/features/player/provider';

export interface MoodDay extends MoodSnapshot {
  id: string;
}

export function useMoodHistory(uid: string | null, days = 7) {
  const [moodDays, setMoodDays] = useState<MoodDay[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setMoodDays([]);
      setLoading(false);
      return;
    }
    const since = `${daysAgo(days)}T00:00:00.000Z`;
    const ref = firestore.collection(db, 'users', uid, 'moodDays');
    const unsubscribe = firestore.onSnapshot(
      ref,
      (snapshot) => {
        setMoodDays(
          snapshot.docs
            .map((d) => ({ id: d.id, ...(d.data() as MoodSnapshot) }))
            .filter((day) => !day.calculatedAt || day.calculatedAt >= since)
            .sort((a, b) => (b.calculatedAt ?? '').localeCompare(a.calculatedAt ?? ''))
        );
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, [uid, days]);

  return { moodDays, loading };
}

/** Persists today's musical mood once per day, on the profile and in moodDays. */
export function useMoodSync(mood: MoodSnapshot | null) {
  const { uid, data } = usePlayer();
  const synced = useRef<string | null>(null);

  useEffect(() => {
    if (!uid || !mood) return;
    const key = `${dateKey()}:${mood.moodKey}:${mood.songsAnalyzed}`;
    if (synced.current === key) return;
    synced.current = key;

    const payload = {
      moodKey: mood.moodKey,
      moodName: mood.moodName,
      avgValence: mood.avgValence,
      avgEnergy: mood.avgEnergy,
      songsAnalyzed: mood.songsAnalyzed,
      calculatedAt: new Date().toISOString(),
    };

    const batch = firestore.writeBatch(db);
    batch.set(firestore.doc(db, 'users', uid, 'moodDays', dateKey()), payload, {
      merge: true,
    });
    batch.update(userRef(uid), { currentMood: payload });

    batch.commit().catch(() => {
      synced.current = null;
    });
  }, [uid, mood?.moodKey, mood?.songsAnalyzed, mood?.avgValence, mood?.avgEnergy, data?.profile.onboarded]);

  return synced.current;
}
