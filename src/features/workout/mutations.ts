import { dateKey } from '@/lib/date';
import { db, firestore, queueWrite, userRef, userSubcollection } from '@/lib/firestore';
import { nextStreak } from '@/features/player/progression';
import type { Streak, UserDoc } from '@/features/player/types';

export async function logWorkoutDay(
  uid: string,
  input: { note: string; date?: string; streak?: Streak | null },
) {
  const day = input.date ?? dateKey();
  const ref = firestore.doc(userSubcollection(uid, 'workoutDays'), day);

  await queueWrite(
    firestore.setDoc(
      ref,
      {
        date: day,
        note: input.note.trim(),
        createdAt: firestore.Timestamp.now(),
        updatedAt: firestore.Timestamp.now(),
      },
      { merge: true },
    ),
  );

  // marca atividade do dia e atualiza streak (transação para evitar corrida)
  await queueWrite(
    firestore.runTransaction(db, async (tx) => {
      const snap = await tx.get(userRef(uid));
      const data = snap.exists() ? (snap.data() as UserDoc) : null;
      const streak = nextStreak(data?.streak ?? input.streak ?? null);
      tx.set(userRef(uid), { streak }, { merge: true });
    }),
  );

  return ref.id;
}

export async function deleteWorkoutDay(uid: string, id: string) {
  await queueWrite(firestore.deleteDoc(firestore.doc(userSubcollection(uid, 'workoutDays'), id)));
}
