export type TabId = 'home' | 'tools' | 'diary' | 'progress' | 'settings';

export type ActiveTool = 'panic' | 'urge' | 'excuse' | null;

export type BreathingPatternId = '4-7-8' | 'box' | 'coherence';

export type DiaryCategory = 'excuses' | 'drawings' | 'urges' | 'action-plan';

export interface BreathingPace {
  pattern: BreathingPatternId;
  inhale: number;
  hold: number;
  exhale: number;
  holdAfterExhale?: number;
}

export interface DiaryEntry {
  id: string;
  category: DiaryCategory;
  title: string;
  body: string;
  createdAt: string; // ISO date string
  dateLabel: string; // e.g., "Dec 9"
  imageDataUrl?: string; // For panic drawings saved from canvas
  trigger?: string;
  intensity?: number;
  completed?: boolean; // For action plan steps
}

export interface WeekDayStatus {
  label: string; // M, T, W, T, F, S, S
  fullLabel: string;
  checked: boolean;
  isToday?: boolean;
}

export interface PausedSession {
  tool: 'panic' | 'urge' | 'excuse';
  step: number;
  label: string;
}

export interface SanctuaryState {
  hasCompletedOnboarding: boolean;
  userName: string;
  userEmail: string;
  intention: string;
  darkMode: boolean;
  streakDays: number;
  points: number;
  todaysFocus: string;
  todaysFocusDone: boolean;
  weekRhythm: WeekDayStatus[];
  pausedSession: PausedSession | null;
  breathingPace: BreathingPace;
  sessionCounts: {
    panic: number;
    urge: number;
    excuse: number;
  };
  entries: DiaryEntry[];
  feedbackNotes: { id: string; text: string; createdAt: string }[];
}

export interface AyahItem {
  reference: string;
  arabic: string;
  translation: string;
}

export interface DuaItem {
  reference: string;
  arabic: string;
  translation: string;
}
