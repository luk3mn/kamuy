import { dateKey } from '@/lib/date';
import { db, firestore, queueWrite, userRef } from '@/lib/firestore';
import { REFLECTION_XP, type Prediction } from './types';
import type { Feeling, MoodKey } from '@/features/player/types';

export interface ReflectionInput {
  planned: string;
  happened: string;
  adjust: string;
  prediction: Prediction | null;
  feeling: Feeling | null;
  moodKey: MoodKey | null;
}

export async function saveReflection(uid: string, input: ReflectionInput, isNew: boolean) {
  const today = dateKey();
  const batch = firestore.writeBatch(db);

  const payload: Record<string, unknown> = { ...input };
  if (isNew) payload.createdAt = firestore.Timestamp.now();

  batch.set(firestore.doc(db, 'users', uid, 'reflections', today), payload, {
    merge: true,
  });

  if (isNew) {
    batch.update(userRef(uid), {
      'progression.currentXp': firestore.increment(REFLECTION_XP),
      'progression.totalXpEarned': firestore.increment(REFLECTION_XP),
      'attributes.spirit': firestore.increment(1),
    });
  }

  await queueWrite(batch.commit());
  return { xp: isNew ? REFLECTION_XP : 0 };
}
