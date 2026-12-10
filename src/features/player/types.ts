import type { AttributeKey } from '@/theme/tokens';

export type { AttributeKey };

export type Feeling = 'heavy' | 'tired' | 'neutral' | 'good' | 'energized';
export type MoodLevel = 'low' | 'mid' | 'high';
export type MoodKey = `${MoodLevel}-${MoodLevel}`;
export type CompletionKind = 'minimum' | 'full' | 'powerup';
export type QuestStatus = 'pending' | 'archived';
export type QuestType = 'daily' | 'weekly';
export type ThemePreference = 'system' | 'light' | 'dark';

export interface UserProfile {
  displayName: string;
  email: string;
  avatarUrl: string | null;
  createdAt?: unknown;
  onboarded?: boolean;
}

export interface Progression {
  level: number;
  currentXp: number;
  nextLevelXp: number;
  totalXpEarned: number;
  rankTitle: string;
}

export interface AttributesDoc {
  strength: number;
  vitality: number;
  focus: number;
  spirit: number;
}

export interface Streak {
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string | null;
}

export interface UserStats {
  proofsCount: number;
}

export interface PowerUpsToday {
  date: string;
  count: number;
}

export interface SpotifyIntegration {
  isConnected: boolean;
  spotifyUserId?: string | null;
  refreshToken?: string | null;
  lastSyncedAt?: string | null;
}

export interface MoodSnapshot {
  moodKey: MoodKey;
  moodName: string;
  avgValence: number;
  avgEnergy: number;
  songsAnalyzed: number;
  calculatedAt?: string;
}

export interface UserSettings {
  theme: ThemePreference;
  reminders: boolean;
  reminderPlanHour?: number;
  reminderPlanMinute?: number;
  reminderReflectHour?: number;
  reminderReflectMinute?: number;
}

export interface UserDoc {
  profile: UserProfile;
  progression: Progression;
  attributes: AttributesDoc;
  streak: Streak;
  stats: UserStats;
  powerUpsToday: PowerUpsToday;
  spotifyIntegration: SpotifyIntegration;
  currentMood?: MoodSnapshot | null;
  settings: UserSettings;
}

export const EMPTY_ATTRIBUTES: AttributesDoc = {
  strength: 0,
  vitality: 0,
  focus: 0,
  spirit: 0,
};
