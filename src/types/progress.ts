import type { CppStandard } from './content';

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';
export type MasteryLevel = 'unseen' | 'learning' | 'familiar' | 'proficient' | 'mastered';

export interface UserProfile {
  id: string;
  displayName: string;
  createdAt: string;
  goal?: string;
  /** Target minutes of study per day. */
  dailyGoalMinutes: number;
}

export interface LessonProgress {
  lessonId: string;
  startedAt: string;
  completedAt?: string;
  lastStepIndex: number;
  completedStepIds: string[];
  /** Ids of guided/challenge steps that passed every test. */
  solvedStepIds: string[];
  quizCorrect: number;
  quizTotal: number;
  hintsUsed: number;
  exercisesSolved: number;
  exercisesTotal: number;
  xpEarned: number;
}

export interface ProblemProgress {
  problemId: string;
  attempts: number;
  solved: boolean;
  solvedAt?: string;
  hintsUsed: number;
  lastAttemptAt?: string;
  bestTimeMs?: number;
  xpEarned: number;
}

export type SubmissionStatus = 'passed' | 'failed' | 'compile_error' | 'runtime_error' | 'timeout' | 'internal_error';

export interface SubmissionRecord {
  id: string;
  problemId: string;
  problemTitle: string;
  source: 'challenge' | 'lesson' | 'assessment' | 'arena';
  standard: CppStandard;
  code: string;
  status: SubmissionStatus;
  passedCount: number;
  totalCount: number;
  timeMs?: number;
  hintsUsed: number;
  createdAt: string;
}

export interface AssessmentQuestionResult {
  problemId: string;
  status: 'solved' | 'partial' | 'attempted' | 'skipped';
  passedTests: number;
  totalTests: number;
  code: string;
  timeSpentSec: number;
}

export interface AssessmentFeedbackItem {
  title: string;
  detail: string;
  tone: 'good' | 'warn' | 'bad' | 'info';
}

export interface AssessmentAttempt {
  id: string;
  assessmentId: string;
  startedAt: string;
  completedAt: string;
  durationSec: number;
  timeLimitSec: number;
  results: AssessmentQuestionResult[];
  /** 0–100. Combines test pass rate with solved-question weighting. */
  score: number;
  passed: boolean;
  xpEarned: number;
  feedback: AssessmentFeedbackItem[];
  suggestedTopics: string[];
}

export interface FlashcardProgress {
  cardId: string;
  /** SM-2 easiness factor. */
  ease: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  dueAt: string;
  lastReviewedAt?: string;
  lastRating?: ReviewRating;
  /** Number of times the card was rated "again" in a row. */
  streak: number;
}

export interface TopicEvidence {
  topicId: string;
  /** Weighted evidence score accumulated from lessons, exercises and reviews. */
  correct: number;
  total: number;
  hints: number;
  lastAt: string;
}

export interface DayActivity {
  date: string;
  xp: number;
  minutes: number;
  lessonsCompleted: number;
  problemsSolved: number;
  reviews: number;
  assessments: number;
}

export interface StudySession {
  id: string;
  startedAt: string;
  endedAt?: string;
  plannedMinutes: number;
  kind: 'focus' | 'free';
  xpEarned: number;
}

export type ThemeMode = 'dark' | 'light';

export interface UserSettings {
  /** Workspace colour theme. Persisted with the rest of the learner's settings. */
  theme: ThemeMode;
  editorFontSize: number;
  editorTheme: 'forge-dark' | 'forge-light' | 'midnight' | 'graphite';
  defaultStandard: CppStandard;
  dailyGoalXp: number;
  soundEnabled: boolean;
  reduceMotion: boolean;
}

export interface DailyChallengeState {
  date: string;
  problemId: string;
  completed: boolean;
}

/** The entire persisted learning state for a local profile. */
export interface ProgressState {
  version: number;
  profile: UserProfile | null;
  xp: number;
  lessons: Record<string, LessonProgress>;
  problems: Record<string, ProblemProgress>;
  submissions: SubmissionRecord[];
  assessments: AssessmentAttempt[];
  flashcards: Record<string, FlashcardProgress>;
  customCards: import('./content').FlashcardSeed[];
  achievements: Record<string, string>;
  activity: Record<string, DayActivity>;
  topicEvidence: Record<string, TopicEvidence>;
  streak: { current: number; longest: number; lastActiveDate: string | null };
  sessions: StudySession[];
  settings: UserSettings;
  daily: DailyChallengeState | null;
  /** User-saved and auto-saved code keyed by exercise id. */
  drafts: Record<string, string>;
  savedCode: Record<string, string>;
  /** Short private notes keyed by entity, e.g. "lesson:m1-what-is-cpp" or "problem:two-sum". */
  notes: Record<string, string>;
  activeSession: StudySession | null;
}
