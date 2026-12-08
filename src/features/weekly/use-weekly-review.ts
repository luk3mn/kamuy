import { startOfWeek } from '@/lib/date';
import { useBodyDays } from '@/features/body/hooks';
import { useReflections } from '@/features/reflection/hooks';
import { toMillis, useCompletions } from '@/features/quests/hooks';

export function useWeeklyReview(uid: string | null) {
  const { completions } = useCompletions(uid, 14);
  const { reflections } = useReflections(uid, 14);
  const { bodyDays } = useBodyDays(uid, 7);
  const weekStart = startOfWeek().getTime();

  const inWeek = (value: unknown) => toMillis(value) >= weekStart;

  const missions = completions.filter((c) => c.kind !== 'powerup' && inWeek(c.completedAt)).length;
  const powerUps = completions.filter((c) => c.kind === 'powerup' && inWeek(c.completedAt)).length;
  const reflectionCount = reflections.filter((r) => inWeek(r.createdAt)).length;
  const bodyAvg = bodyDays.length
    ? bodyDays.reduce((sum, day) => sum + (day.score ?? 0), 0) / bodyDays.length
    : 0;

  return { missions, powerUps, reflections: reflectionCount, bodyAvg };
}
