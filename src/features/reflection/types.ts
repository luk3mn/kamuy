import type { Feeling, MoodKey } from '@/features/player/types';

export interface Prediction {
  questId: string;
  predicted: number;
  actual: number;
}

export interface Reflection {
  id: string;
  planned: string;
  happened: string;
  adjust: string;
  prediction: Prediction | null;
  feeling: Feeling | null;
  moodKey: MoodKey | null;
  createdAt?: unknown;
}

export const REFLECTION_XP = 20;
