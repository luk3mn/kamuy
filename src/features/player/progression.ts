import { dateKey, daysAgo } from '@/lib/date';
import type { Progression, Streak } from './types';

export const XP = { minimum: 10, full: 25, powerup: 15 } as const;
export const STAT_POINTS = { minimum: 1, full: 2 } as const;
export const MAX_POWER_UPS_PER_DAY = 3;

export function xpForLevel(level: number): number {
  return Math.max(1, level) * 100;
}

export function rankFor(level: number): string {
  if (level >= 20) return 'Lenda';
  if (level >= 15) return 'Mestre';
  if (level >= 10) return 'Veterano';
  if (level >= 5) return 'Guerreiro';
  return 'Iniciante';
}

export function createProgression(): Progression {
  return {
    level: 1,
    currentXp: 0,
    nextLevelXp: xpForLevel(1),
    totalXpEarned: 0,
    rankTitle: rankFor(1),
  };
}

/** Adds XP and rolls over as many levels as needed. */
export function applyXp(progression: Progression, xp: number): Progression {
  let level = progression.level;
  let currentXp = progression.currentXp + xp;
  let nextLevelXp = xpForLevel(level);
  const totalXpEarned = progression.totalXpEarned + xp;

  while (currentXp >= nextLevelXp) {
    currentXp -= nextLevelXp;
    level += 1;
    nextLevelXp = xpForLevel(level);
  }

  return { level, currentXp, nextLevelXp, totalXpEarned, rankTitle: rankFor(level) };
}

export function normalizeProgression(progression: Progression): Progression | null {
  if (progression.currentXp < progression.nextLevelXp) return null;

  let level = progression.level;
  let currentXp = progression.currentXp;
  let nextLevelXp = xpForLevel(level);

  while (currentXp >= nextLevelXp) {
    currentXp -= nextLevelXp;
    level += 1;
    nextLevelXp = xpForLevel(level);
  }

  return { ...progression, level, currentXp, nextLevelXp, rankTitle: rankFor(level) };
}

/** Returns the streak to display: resets to 0 when the last active day is older than yesterday. */
export function effectiveStreak(streak: Streak | null | undefined): number {
  if (!streak?.lastActiveDate) return 0;
  const today = dateKey();
  if (streak.lastActiveDate === today || streak.lastActiveDate === daysAgo(1)) {
    return Math.max(0, streak.currentStreak ?? 0);
  }
  return 0;
}

