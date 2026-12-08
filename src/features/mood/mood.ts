import type { Feeling, MoodKey, MoodLevel, MoodSnapshot } from '@/features/player/types';

export const MOOD_NAMES: Record<MoodKey, string> = {
  'high-low': 'Serena',
  'high-mid': 'Leve',
  'high-high': 'Animada',
  'mid-low': 'Calma',
  'mid-mid': 'Equilibrada',
  'mid-high': 'Dinâmica',
  'low-low': 'Introspectiva',
  'low-mid': 'Reflexiva',
  'low-high': 'Intensa',
};

export const MOOD_ABBR: Record<MoodKey, string> = {
  'high-low': 'Ser',
  'high-mid': 'Lev',
  'high-high': 'Ani',
  'mid-low': 'Cal',
  'mid-mid': 'Equ',
  'mid-high': 'Din',
  'low-low': 'Int',
  'low-mid': 'Ref',
  'low-high': 'Ite',
};

/** Rows: valence high → low. Columns: energy low → high. */
export const MOOD_MATRIX: MoodKey[][] = [
  ['high-low', 'high-mid', 'high-high'],
  ['mid-low', 'mid-mid', 'mid-high'],
  ['low-low', 'low-mid', 'low-high'],
];

export const FEELINGS: { id: Feeling; label: string }[] = [
  { id: 'heavy', label: 'Pesado' },
  { id: 'tired', label: 'Cansado' },
  { id: 'neutral', label: 'Neutro' },
  { id: 'good', label: 'Bem' },
  { id: 'energized', label: 'Energizado' },
];

const LEVEL_ORDER: MoodLevel[] = ['low', 'mid', 'high'];

export function classify(value: number): MoodLevel {
  if (value < 0.4) return 'low';
  if (value > 0.6) return 'high';
  return 'mid';
}

export function classifyMood(
  features: { valence: number; energy: number }[]
): MoodSnapshot | null {
  if (!features.length) return null;

  const avgValence = features.reduce((sum, f) => sum + f.valence, 0) / features.length;
  const avgEnergy = features.reduce((sum, f) => sum + f.energy, 0) / features.length;
  const moodKey = `${classify(avgValence)}-${classify(avgEnergy)}` as MoodKey;

  return {
    moodKey,
    moodName: MOOD_NAMES[moodKey],
    avgValence,
    avgEnergy,
    songsAnalyzed: features.length,
    calculatedAt: new Date().toISOString(),
  };
}

export function moodName(key: MoodKey | null | undefined): string {
  return key ? MOOD_NAMES[key] : 'Sem dados';
}

export function feelingLevel(feeling: Feeling): MoodLevel {
  switch (feeling) {
    case 'heavy':
    case 'tired':
      return 'low';
    case 'energized':
      return 'high';
    default:
      return 'mid';
  }
}

/**
 * Compares how the person says they feel with the energy of the day's music.
 * There is no verdict and no score — only whether they line up.
 */
export function contrastLabel(mood: MoodSnapshot | null, feeling: Feeling | null): string {
  if (!mood || !feeling) return 'Sem comparação';
  const musicLevel = classify(mood.avgEnergy);
  const feelingLevelValue = feelingLevel(feeling);
  const distance = Math.abs(
    LEVEL_ORDER.indexOf(musicLevel) - LEVEL_ORDER.indexOf(feelingLevelValue)
  );
  if (distance === 0) return 'Em sintonia';
  if (distance === 1) return 'Quase em sintonia';
  return 'Contraste';
}

export function formatFeature(value: number): string {
  return value.toFixed(2).replace('.', ',');
}
