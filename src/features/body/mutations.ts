import { dateKey } from '@/lib/date';
import { db, firestore, queueWrite, userRef } from '@/lib/firestore';
import { bodyScore, type BodyDay, type BodyItem } from './types';

export async function toggleBodyItem(
  uid: string,
  day: BodyDay | null | undefined,
  item: BodyItem,
  nextValue: boolean
) {
  const today = dateKey();
  const previousValue = Boolean(day?.[item]);
  const next: BodyDay = {
    id: today,
    morningLight: day?.morningLight ?? false,
    sleep7h: day?.sleep7h ?? false,
    caffeineBefore1pm: day?.caffeineBefore1pm ?? false,
    score: 0,
    [item]: nextValue,
  };
  next.score = bodyScore(next);

  const batch = firestore.writeBatch(db);
  const payload: Record<string, unknown> = {
    morningLight: next.morningLight,
    sleep7h: next.sleep7h,
    caffeineBefore1pm: next.caffeineBefore1pm,
    score: next.score,
  };
  if (!day) payload.createdAt = firestore.Timestamp.now();

  batch.set(firestore.doc(db, 'users', uid, 'bodyDays', today), payload, { merge: true });

  if (nextValue !== previousValue) {
    batch.update(userRef(uid), {
      'attributes.vitality': firestore.increment(nextValue ? 1 : -1),
    });
  }

  await queueWrite(batch.commit());
  return next;
}
