import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  AssessmentAttempt,
  CppStandard,
  DayActivity,
  FlashcardProgress,
  FlashcardSeed,
  LessonProgress,
  ProblemProgress,
  ProgressState,
  ReviewRating,
  RunOutcome,
  SubmissionRecord,
  TopicEvidence,
  UserProfile,
  UserSettings,
} from '@/types';
import { LESSON_MAP } from '@/data/curriculum/lessons';
import { PROBLEM_MAP } from '@/data/curriculum/problems';
import { TOPIC_MAP } from '@/data/topics';
import { addDaysKey, dateKey } from '@/lib/date';
import { createForgeStorage, STORAGE_KEY } from '@/services/persistence';
import { XP_RULES, getLevelInfo, type LevelInfo } from '@/services/progress/scoring';
import { evaluateAchievements, type AchievementDef } from '@/services/progress/achievements';
import { scheduleCard } from '@/services/progress/srs';
import { useUiStore } from './uiStore';

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface RewardResult {
  /** Total XP granted by this action (base + bonuses; excludes achievement XP). */
  xpGained: number;
  bonusXp: number;
  firstSolve: boolean;
  dailyBonus: boolean;
  newlyUnlocked: AchievementDef[];
  leveledUp: boolean;
  level: LevelInfo;
}

export interface ProblemAttemptInput {
  problemId: string;
  problemTitle: string;
  topics: string[];
  xp: number;
  estimatedMinutes?: number;
  source: SubmissionRecord['source'];
  code: string;
  standard: CppStandard;
  outcome: RunOutcome;
  hintsUsed: number;
}

export interface ExerciseAttemptInput {
  lessonId: string;
  stepId: string;
  title: string;
  code: string;
  standard: CppStandard;
  outcome: RunOutcome;
  hintsUsed: number;
  xp: number;
}

export interface ForgeStore extends ProgressState {
  hydrated: boolean;
  setHydrated: (value: boolean) => void;

  // Profile & settings
  createProfile: (displayName: string, goal?: string) => void;
  updateProfile: (patch: Partial<Pick<UserProfile, 'displayName' | 'goal' | 'dailyGoalMinutes'>>) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  resetAll: () => void;
  /** Replace the whole progress snapshot (used by backup import). */
  replaceState: (next: ProgressState) => void;

  // Lessons
  startLesson: (lessonId: string) => void;
  setLessonStep: (lessonId: string, index: number) => void;
  markStepComplete: (lessonId: string, stepId: string) => void;
  recordQuizAnswer: (lessonId: string, correct: boolean) => void;
  recordExerciseAttempt: (input: ExerciseAttemptInput) => RewardResult;
  completeLesson: (lessonId: string) => RewardResult;

  // Challenges & assessments
  recordProblemAttempt: (input: ProblemAttemptInput) => RewardResult;
  saveAssessmentAttempt: (attempt: AssessmentAttempt) => RewardResult;

  // Revision
  reviewFlashcard: (cardId: string, rating: ReviewRating, topicIds: string[]) => RewardResult;
  addCustomCard: (seed: FlashcardSeed) => void;
  removeCustomCard: (cardId: string) => void;

  // Code
  setDraft: (key: string, code: string) => void;
  saveCode: (key: string) => void;
  clearDraft: (key: string) => void;

  // Notes
  setNote: (key: string, text: string) => void;
  removeNote: (key: string) => void;

  // Sessions & daily
  startSession: (plannedMinutes: number, kind: 'focus' | 'free') => void;
  endSession: (completed: boolean) => RewardResult;
  ensureDaily: (problemId: string) => void;
}

/* ------------------------------------------------------------------ */
/* Pure helpers                                                        */
/* ------------------------------------------------------------------ */

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  editorFontSize: 14,
  editorTheme: 'forge-dark',
  defaultStandard: 'cpp20',
  dailyGoalXp: 40,
  soundEnabled: false,
  reduceMotion: false,
};

function initialProgressState(): ProgressState {
  return {
    version: 1,
    profile: null,
    xp: 0,
    lessons: {},
    problems: {},
    submissions: [],
    assessments: [],
    flashcards: {},
    customCards: [],
    achievements: {},
    activity: {},
    topicEvidence: {},
    streak: { current: 0, longest: 0, lastActiveDate: null },
    sessions: [],
    settings: { ...DEFAULT_SETTINGS },
    daily: null,
    drafts: {},
    savedCode: {},
    notes: {},
    activeSession: null,
  };
}

function cloneState(s: ProgressState): ProgressState {
  return {
    ...s,
    lessons: { ...s.lessons },
    problems: { ...s.problems },
    submissions: [...s.submissions],
    assessments: [...s.assessments],
    flashcards: { ...s.flashcards },
    customCards: [...s.customCards],
    achievements: { ...s.achievements },
    activity: { ...s.activity },
    topicEvidence: { ...s.topicEvidence },
    streak: { ...s.streak },
    sessions: [...s.sessions],
    settings: { ...s.settings },
    daily: s.daily ? { ...s.daily } : null,
    drafts: { ...s.drafts },
    savedCode: { ...s.savedCode },
    notes: { ...s.notes },
    activeSession: s.activeSession ? { ...s.activeSession } : null,
  };
}

interface DayPatch {
  minutes?: number;
  lessonsCompleted?: number;
  problemsSolved?: number;
  reviews?: number;
  assessments?: number;
}

/** Record activity for today and advance the streak. */
function touchDay(draft: ProgressState, xpDelta: number, patch: DayPatch = {}): void {
  const today = dateKey();
  const prev: DayActivity = draft.activity[today] ?? {
    date: today,
    xp: 0,
    minutes: 0,
    lessonsCompleted: 0,
    problemsSolved: 0,
    reviews: 0,
    assessments: 0,
  };
  draft.activity[today] = {
    ...prev,
    xp: prev.xp + Math.max(0, xpDelta),
    minutes: Math.round((prev.minutes + (patch.minutes ?? 0)) * 10) / 10,
    lessonsCompleted: prev.lessonsCompleted + (patch.lessonsCompleted ?? 0),
    problemsSolved: prev.problemsSolved + (patch.problemsSolved ?? 0),
    reviews: prev.reviews + (patch.reviews ?? 0),
    assessments: prev.assessments + (patch.assessments ?? 0),
  };

  if (draft.streak.lastActiveDate !== today) {
    const yesterday = addDaysKey(today, -1);
    const current = draft.streak.lastActiveDate === yesterday ? draft.streak.current + 1 : 1;
    draft.streak = {
      current,
      longest: Math.max(draft.streak.longest, current),
      lastActiveDate: today,
    };
  }
}

function awardXp(draft: ProgressState, amount: number, patch: DayPatch = {}): void {
  if (amount > 0) draft.xp += amount;
  const hasActivity =
    amount > 0 ||
    (patch.minutes ?? 0) > 0 ||
    (patch.lessonsCompleted ?? 0) > 0 ||
    (patch.problemsSolved ?? 0) > 0 ||
    (patch.reviews ?? 0) > 0 ||
    (patch.assessments ?? 0) > 0;
  if (hasActivity) touchDay(draft, amount, patch);
}

function addEvidence(
  draft: ProgressState,
  topicIds: string[],
  correctWeight: number,
  totalWeight: number,
  hints = 0,
): void {
  const now = new Date().toISOString();
  for (const id of new Set(topicIds)) {
    if (!TOPIC_MAP[id]) continue;
    const prev: TopicEvidence = draft.topicEvidence[id] ?? {
      topicId: id,
      correct: 0,
      total: 0,
      hints: 0,
      lastAt: now,
    };
    draft.topicEvidence[id] = {
      topicId: id,
      correct: Math.round((prev.correct + correctWeight) * 100) / 100,
      total: Math.round((prev.total + totalWeight) * 100) / 100,
      hints: prev.hints + hints,
      lastAt: now,
    };
  }
}

/** Unlock any satisfied achievements, adding their bonus XP. */
function finalise(draft: ProgressState): AchievementDef[] {
  const unlocked: AchievementDef[] = [];
  for (let pass = 0; pass < 3; pass++) {
    const fresh = evaluateAchievements(draft);
    if (fresh.length === 0) break;
    for (const achievement of fresh) {
      draft.achievements[achievement.id] = new Date().toISOString();
      draft.xp += achievement.xp;
      unlocked.push(achievement);
    }
  }
  return unlocked;
}

function buildReward(
  beforeXp: number,
  afterXp: number,
  unlocked: AchievementDef[],
  extra: Partial<Pick<RewardResult, 'xpGained' | 'bonusXp' | 'firstSolve' | 'dailyBonus'>> = {},
): RewardResult {
  const before = getLevelInfo(beforeXp);
  const after = getLevelInfo(afterXp + unlocked.reduce((sum, a) => sum + a.xp, 0));
  return {
    xpGained: extra.xpGained ?? 0,
    bonusXp: extra.bonusXp ?? 0,
    firstSolve: extra.firstSolve ?? false,
    dailyBonus: extra.dailyBonus ?? false,
    newlyUnlocked: unlocked,
    leveledUp: after.index > before.index,
    level: after,
  };
}

function announce(reward: RewardResult): void {
  const ui = useUiStore.getState();
  for (const achievement of reward.newlyUnlocked) {
    ui.notify({
      kind: 'achievement',
      title: `Achievement unlocked: ${achievement.title}`,
      description: achievement.description,
      icon: achievement.icon,
      xp: achievement.xp,
    });
  }
  if (reward.leveledUp) {
    ui.notify({
      kind: 'level-up',
      title: `Level ${reward.level.level}: ${reward.level.title}`,
      description: reward.level.blurb,
      icon: 'Rocket',
    });
  }
}

function makeSubmission(
  problemId: string,
  problemTitle: string,
  source: SubmissionRecord['source'],
  code: string,
  standard: CppStandard,
  outcome: RunOutcome,
  hintsUsed: number,
): SubmissionRecord {
  return {
    id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    problemId,
    problemTitle,
    source,
    standard,
    code,
    status: outcome.status,
    passedCount: outcome.passedCount,
    totalCount: outcome.totalCount,
    timeMs: outcome.totalTimeMs,
    hintsUsed,
    createdAt: new Date().toISOString(),
  };
}

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

export const useForgeStore = create<ForgeStore>()(
  persist(
    (set, get) => ({
      ...initialProgressState(),
      hydrated: false,
      setHydrated: (value) => set({ hydrated: value }),

      /* ------------------------- profile ------------------------- */
      createProfile: (displayName, goal) =>
        set({
          profile: {
            id: `local-${Date.now()}`,
            displayName: displayName.trim() || 'Learner',
            createdAt: new Date().toISOString(),
            goal,
            dailyGoalMinutes: 30,
          },
        }),

      updateProfile: (patch) =>
        set((s) => (s.profile ? { profile: { ...s.profile, ...patch } } : {})),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      resetAll: () => set({ ...initialProgressState(), hydrated: true }),

      replaceState: (next) => set({ ...initialProgressState(), ...next, hydrated: true }),

      /* ------------------------- lessons ------------------------- */
      startLesson: (lessonId) => {
        const lesson = LESSON_MAP[lessonId];
        if (!lesson) return;
        const existing = get().lessons[lessonId];
        if (existing) return;
        const progress: LessonProgress = {
          lessonId,
          startedAt: new Date().toISOString(),
          lastStepIndex: 0,
          completedStepIds: [],
          solvedStepIds: [],
          quizCorrect: 0,
          quizTotal: 0,
          hintsUsed: 0,
          exercisesSolved: 0,
          exercisesTotal: lesson.steps.filter((st) => st.kind === 'guided' || st.kind === 'challenge').length,
          xpEarned: 0,
        };
        set((s) => ({ lessons: { ...s.lessons, [lessonId]: progress } }));
      },

      setLessonStep: (lessonId, index) => {
        const prev = get().lessons[lessonId];
        if (!prev) return;
        if (prev.lastStepIndex === index) return;
        set((s) => ({ lessons: { ...s.lessons, [lessonId]: { ...prev, lastStepIndex: index } } }));
      },

      markStepComplete: (lessonId, stepId) => {
        const prev = get().lessons[lessonId];
        if (!prev || prev.completedStepIds.includes(stepId)) return;
        set((s) => ({
          lessons: {
            ...s.lessons,
            [lessonId]: { ...prev, completedStepIds: [...prev.completedStepIds, stepId] },
          },
        }));
      },

      recordQuizAnswer: (lessonId, correct) => {
        const lesson = LESSON_MAP[lessonId];
        const prev = get().lessons[lessonId];
        if (!lesson || !prev) return;
        const draft = cloneState(get());
        draft.lessons[lessonId] = {
          ...prev,
          quizCorrect: prev.quizCorrect + (correct ? 1 : 0),
          quizTotal: prev.quizTotal + 1,
        };
        addEvidence(draft, lesson.concepts, correct ? 1 : 0, 1);
        set(draft);
      },

      recordExerciseAttempt: (input) => {
        const before = get();
        const lesson = LESSON_MAP[input.lessonId];
        const prev = before.lessons[input.lessonId];
        if (!lesson || !prev) {
          return { ...buildReward(before.xp, before.xp, []), level: getLevelInfo(before.xp) };
        }
        const draft = cloneState(before);
        const passed = input.outcome.status === 'passed';
        const alreadySolved = prev.solvedStepIds.includes(input.stepId);
        draft.submissions = [
          makeSubmission(input.stepId, input.title, 'lesson', input.code, input.standard, input.outcome, input.hintsUsed),
          ...draft.submissions,
        ].slice(0, 60);

        let xpGained = 0;
        let bonusXp = 0;
        let firstSolve = false;

        if (passed && !alreadySolved) {
          firstSolve = true;
          xpGained = input.xp;
          if (input.hintsUsed === 0) bonusXp = XP_RULES.firstTryBonus;
          const quality = Math.max(0.25, 1 - 0.18 * input.hintsUsed);
          draft.lessons[input.lessonId] = {
            ...prev,
            solvedStepIds: [...prev.solvedStepIds, input.stepId],
            exercisesSolved: prev.exercisesSolved + 1,
            hintsUsed: prev.hintsUsed + input.hintsUsed,
            xpEarned: prev.xpEarned + xpGained + bonusXp,
          };
          addEvidence(draft, lesson.concepts, 2 * quality, 2, input.hintsUsed);
          awardXp(draft, xpGained + bonusXp, { minutes: 2 });
        }

        const unlocked = finalise(draft);
        set(draft);
        const reward = buildReward(before.xp, draft.xp, unlocked, {
          xpGained: xpGained + bonusXp,
          bonusXp,
          firstSolve,
        });
        announce(reward);
        return reward;
      },

      completeLesson: (lessonId) => {
        const before = get();
        const lesson = LESSON_MAP[lessonId];
        const prev = before.lessons[lessonId];
        if (!lesson || !prev || prev.completedAt) {
          return { ...buildReward(before.xp, before.xp, []), level: getLevelInfo(before.xp) };
        }
        const draft = cloneState(before);
        const now = new Date().toISOString();
        draft.lessons[lessonId] = {
          ...prev,
          completedAt: now,
          xpEarned: prev.xpEarned + lesson.xp,
        };
        const ratio = prev.exercisesTotal > 0 ? prev.exercisesSolved / prev.exercisesTotal : 0;
        addEvidence(draft, lesson.concepts, 1.5 + ratio, 2.5);
        awardXp(draft, lesson.xp, {
          minutes: Math.max(2, Math.round(lesson.estimatedMinutes * 0.6)),
          lessonsCompleted: 1,
        });
        const unlocked = finalise(draft);
        set(draft);
        const reward = buildReward(before.xp, draft.xp, unlocked, { xpGained: lesson.xp });
        announce(reward);
        return reward;
      },

      /* ---------------------- challenges ------------------------- */
      recordProblemAttempt: (input) => {
        const before = get();
        const draft = cloneState(before);
        const now = new Date().toISOString();
        const today = dateKey();
        const passed = input.outcome.status === 'passed';

        draft.submissions = [
          makeSubmission(input.problemId, input.problemTitle, input.source, input.code, input.standard, input.outcome, input.hintsUsed),
          ...draft.submissions,
        ].slice(0, 60);

        const prev: ProblemProgress = draft.problems[input.problemId] ?? {
          problemId: input.problemId,
          attempts: 0,
          solved: false,
          hintsUsed: 0,
          xpEarned: 0,
        };
        const progress: ProblemProgress = {
          ...prev,
          attempts: prev.attempts + 1,
          lastAttemptAt: now,
          hintsUsed: Math.max(prev.hintsUsed, input.hintsUsed),
        };

        let xpGained = 0;
        let bonusXp = 0;
        let firstSolve = false;
        let dailyBonus = false;
        const minutes = Math.max(1, Math.round(input.estimatedMinutes ?? 2));

        if (passed && !prev.solved) {
          firstSolve = true;
          xpGained = input.xp;
          if (input.hintsUsed === 0) bonusXp += XP_RULES.firstTryBonus;
          if (draft.daily && draft.daily.date === today && draft.daily.problemId === input.problemId && !draft.daily.completed) {
            draft.daily = { ...draft.daily, completed: true };
            bonusXp += XP_RULES.dailyBonus;
            dailyBonus = true;
          }
          progress.solved = true;
          progress.solvedAt = now;
          progress.xpEarned = prev.xpEarned + xpGained + bonusXp;
          progress.bestTimeMs = input.outcome.totalTimeMs;
          const quality = Math.max(0.25, 1 - 0.18 * input.hintsUsed);
          addEvidence(draft, input.topics, 3 * quality, 3, input.hintsUsed);
          awardXp(draft, xpGained + bonusXp, { minutes, problemsSolved: 1 });
        } else if (!passed) {
          addEvidence(draft, input.topics, 0, 0.75, Math.min(1, input.hintsUsed));
          awardXp(draft, 0, { minutes: 1 });
        }

        draft.problems[input.problemId] = progress;
        const unlocked = finalise(draft);
        set(draft);
        const reward = buildReward(before.xp, draft.xp, unlocked, {
          xpGained: xpGained + bonusXp,
          bonusXp,
          firstSolve,
          dailyBonus,
        });
        announce(reward);
        return reward;
      },

      saveAssessmentAttempt: (attempt) => {
        const before = get();
        const draft = cloneState(before);
        draft.assessments = [attempt, ...draft.assessments].slice(0, 40);
        for (const result of attempt.results) {
          if (result.status === 'skipped') continue;
          const problem = PROBLEM_MAP[result.problemId];
          if (!problem) continue;
          const ratio = result.totalTests > 0 ? result.passedTests / result.totalTests : 0;
          addEvidence(draft, problem.topics, 3 * ratio, 3);
        }
        awardXp(draft, attempt.xpEarned, {
          minutes: Math.max(1, Math.round(attempt.durationSec / 60)),
          assessments: 1,
        });
        const unlocked = finalise(draft);
        set(draft);
        const reward = buildReward(before.xp, draft.xp, unlocked, { xpGained: attempt.xpEarned });
        announce(reward);
        return reward;
      },

      /* ------------------------ revision ------------------------- */
      reviewFlashcard: (cardId, rating, topicIds) => {
        const before = get();
        const draft = cloneState(before);
        const prev: FlashcardProgress | undefined = before.flashcards[cardId];
        draft.flashcards[cardId] = scheduleCard(prev, cardId, rating);
        const xp = XP_RULES.review[rating] ?? 2;
        const quality = rating === 'good' || rating === 'easy' ? 1.5 : rating === 'hard' ? 0.75 : 0;
        addEvidence(draft, topicIds, quality, 1.5);
        awardXp(draft, xp, { minutes: 0.5, reviews: 1 });
        const unlocked = finalise(draft);
        set(draft);
        const reward = buildReward(before.xp, draft.xp, unlocked, { xpGained: xp });
        announce(reward);
        return reward;
      },

      addCustomCard: (seed) => {
        if (get().customCards.some((c) => c.id === seed.id)) return;
        set((s) => ({ customCards: [seed, ...s.customCards] }));
      },

      removeCustomCard: (cardId) =>
        set((s) => ({ customCards: s.customCards.filter((c) => c.id !== cardId) })),

      /* -------------------------- code --------------------------- */
      setDraft: (key, code) => set((s) => ({ drafts: { ...s.drafts, [key]: code } })),
      saveCode: (key) =>
        set((s) => ({ savedCode: { ...s.savedCode, [key]: s.drafts[key] ?? s.savedCode[key] ?? '' } })),
      clearDraft: (key) =>
        set((s) => {
          const drafts = { ...s.drafts };
          delete drafts[key];
          return { drafts };
        }),

      /* -------------------------- notes -------------------------- */
      setNote: (key, text) => set((s) => ({ notes: { ...s.notes, [key]: text } })),
      removeNote: (key) =>
        set((s) => {
          const notes = { ...s.notes };
          delete notes[key];
          return { notes };
        }),

      /* ------------------ sessions and daily --------------------- */
      startSession: (plannedMinutes, kind) =>
        set({
          activeSession: {
            id: `ses-${Date.now()}`,
            startedAt: new Date().toISOString(),
            plannedMinutes,
            kind,
            xpEarned: 0,
          },
        }),

      endSession: (completed) => {
        const before = get();
        const session = before.activeSession;
        if (!session) return { ...buildReward(before.xp, before.xp, []), level: getLevelInfo(before.xp) };
        const draft = cloneState(before);
        const now = Date.now();
        const elapsedMin = Math.max(1, Math.round((now - new Date(session.startedAt).getTime()) / 60_000));
        const finished = {
          ...session,
          endedAt: new Date().toISOString(),
          xpEarned: completed ? XP_RULES.sessionComplete : 0,
        };
        draft.sessions = [finished, ...draft.sessions].slice(0, 40);
        draft.activeSession = null;
        const bonus = completed ? XP_RULES.sessionComplete : 0;
        awardXp(draft, bonus, { minutes: Math.min(elapsedMin, session.plannedMinutes + 5) });
        const unlocked = finalise(draft);
        set(draft);
        const reward = buildReward(before.xp, draft.xp, unlocked, { xpGained: bonus });
        announce(reward);
        return reward;
      },

      ensureDaily: (problemId) => {
        const today = dateKey();
        const daily = get().daily;
        if (daily && daily.date === today) return;
        set({ daily: { date: today, problemId, completed: false } });
      },
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => createForgeStorage()),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<ForgeStore>;
        return {
          ...current,
          ...p,
          settings: { ...current.settings, ...(p.settings ?? {}) },
          streak: { ...current.streak, ...(p.streak ?? {}) },
          notes: { ...(p.notes ?? {}) },
        };
      },
    },
  ),
);

/** Small helper for components that only need the profile name. */
export function useDisplayName(): string {
  return useForgeStore((s) => s.profile?.displayName ?? 'Learner');
}
