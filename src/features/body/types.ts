export type BodyItem = 'morningLight' | 'sleep7h' | 'caffeineBefore1pm';

export interface BodyDay {
  id: string;
  morningLight: boolean;
  sleep7h: boolean;
  caffeineBefore1pm: boolean;
  score: number;
  createdAt?: unknown;
}

export const BODY_ITEMS: { key: BodyItem; label: string; icon: 'sun' | 'moon' | 'coffee' }[] = [
  { key: 'morningLight', label: 'Luz natural pela manhã', icon: 'sun' },
  { key: 'sleep7h', label: 'Dormi 7 horas ou mais', icon: 'moon' },
  { key: 'caffeineBefore1pm', label: 'Cafeína só até 13h', icon: 'coffee' },
];

export function bodyScore(day: Partial<BodyDay> | null | undefined): number {
  if (!day) return 0;
  return [day.morningLight, day.sleep7h, day.caffeineBefore1pm].filter(Boolean).length;
}
