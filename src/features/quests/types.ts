import type { AttributeKey, CompletionKind, QuestStatus, QuestType } from '@/features/player/types';

export interface Goal {
  id: string;
  title: string;
  category: AttributeKey;
  status: 'active' | 'archived';
  createdAt?: unknown;
}

export interface Quest {
  id: string;
  goalId: string | null;
  title: string;
  category: AttributeKey;
  minimumAction: string;
  fullAction: string | null;
  estMins: number | null;
  type: QuestType;
  status: QuestStatus;
  dueDate?: string | null;
  lastCompletedDate?: string | null;
  createdAt?: unknown;
}

export interface Completion {
  id: string;
  questId: string;
  category: AttributeKey | null;
  kind: CompletionKind;
  xp: number;
  proofNote: string | null;
  resistance: number | null;
  completedAt?: unknown;
}

export type NewQuest = Omit<Quest, 'id' | 'createdAt' | 'lastCompletedDate' | 'status'> & {
  status?: QuestStatus;
};
