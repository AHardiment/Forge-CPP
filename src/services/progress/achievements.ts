import type { ProgressState } from '@/types';
import { MODULE_MAP } from '@/data/curriculum/modules';
import { LESSON_MAP } from '@/data/curriculum/lessons';
import { PROBLEM_MAP } from '@/data/curriculum/problems';
import { TOPIC_MAP } from '@/data/topics';

export type AchievementTier = 'bronze' | 'silver' | 'gold';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  /** Icon key resolved by the UI's achievement icon registry. */
  icon: string;
  tier: AchievementTier;
  /** Bonus XP granted when unlocked. */
  xp: number;
  check: (state: ProgressState, stats: DerivedStats) => boolean;
}

export interface DerivedStats {
  lessonsCompleted: number;
  lessonsTotal: number;
  solvedCount: number;
  noHintSolves: number;
  passedAssessments: number;
  assessmentCount: number;
  reviewsDone: number;
  quizPerfect: boolean;
  solvedByTopic: Record<string, number>;
  solvedIds: Set<string>;
}

export function deriveStats(state: ProgressState): DerivedStats {
  const solvedIds = new Set<string>();
  let noHintSolves = 0;
  const solvedByTopic: Record<string, number> = {};

  for (const p of Object.values(state.problems)) {
    if (!p.solved) continue;
    solvedIds.add(p.problemId);
    if (p.hintsUsed === 0) noHintSolves += 1;
    const problem = PROBLEM_MAP[p.problemId];
    if (problem) {
      for (const topic of problem.topics) {
        solvedByTopic[topic] = (solvedByTopic[topic] ?? 0) + 1;
      }
    }
  }

  let reviewsDone = 0;
  for (const day of Object.values(state.activity)) reviewsDone += day.reviews;

  let lessonsCompleted = 0;
  let quizPerfect = false;
  for (const lesson of Object.values(state.lessons)) {
    if (lesson.completedAt) lessonsCompleted += 1;
    if (lesson.quizTotal >= 3 && lesson.quizCorrect === lesson.quizTotal) quizPerfect = true;
  }

  return {
    lessonsCompleted,
    lessonsTotal: Object.keys(LESSON_MAP).length,
    solvedCount: solvedIds.size,
    noHintSolves,
    passedAssessments: state.assessments.filter((a) => a.passed).length,
    assessmentCount: state.assessments.length,
    reviewsDone,
    quizPerfect,
    solvedByTopic,
    solvedIds,
  };
}

function topicScore(state: ProgressState, topicIds: string[]): { correct: number; total: number } {
  let correct = 0;
  let total = 0;
  for (const id of topicIds) {
    const e = state.topicEvidence[id];
    if (e) {
      correct += e.correct;
      total += e.total;
    }
  }
  return { correct, total };
}

function moduleComplete(state: ProgressState, moduleId: string): boolean {
  const lessonIds = MODULE_MAP[moduleId]?.lessonIds ?? [];
  return lessonIds.length > 0 && lessonIds.every((id) => Boolean(state.lessons[id]?.completedAt));
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-compile',
    title: 'First Compilation',
    description: 'Run your first C++ program and see real compiler output.',
    icon: 'Terminal',
    tier: 'bronze',
    xp: 10,
    check: (state) => state.submissions.length >= 1,
  },
  {
    id: 'first-solve',
    title: 'First Problem Solved',
    description: 'Pass every test case on a coding challenge.',
    icon: 'CheckCircle2',
    tier: 'bronze',
    xp: 20,
    check: (_state, stats) => stats.solvedCount >= 1,
  },
  {
    id: 'ten-solves',
    title: 'Problem Crusher',
    description: 'Solve 10 coding challenges.',
    icon: 'Trophy',
    tier: 'silver',
    xp: 50,
    check: (_state, stats) => stats.solvedCount >= 10,
  },
  {
    id: 'no-hints',
    title: 'No Hints Needed',
    description: 'Solve a challenge from scratch without opening a hint.',
    icon: 'Star',
    tier: 'bronze',
    xp: 30,
    check: (_state, stats) => stats.noHintSolves >= 1,
  },
  {
    id: 'first-lesson',
    title: 'Ignition',
    description: 'Complete your first interactive lesson.',
    icon: 'BookOpen',
    tier: 'bronze',
    xp: 20,
    check: (_state, stats) => stats.lessonsCompleted >= 1,
  },
  {
    id: 'five-lessons',
    title: 'Momentum',
    description: 'Complete 5 lessons.',
    icon: 'Layers',
    tier: 'silver',
    xp: 40,
    check: (_state, stats) => stats.lessonsCompleted >= 5,
  },
  {
    id: 'module-1-complete',
    title: 'Foundations Forged',
    description: 'Complete every lesson in Module 1.',
    icon: 'Cpu',
    tier: 'gold',
    xp: 50,
    check: (state) => moduleComplete(state, 'm1'),
  },
  {
    id: 'module-2-complete',
    title: 'Flow Master',
    description: 'Complete every lesson in Module 2.',
    icon: 'Repeat',
    tier: 'gold',
    xp: 60,
    check: (state) => moduleComplete(state, 'm2'),
  },
  {
    id: 'module-3-complete',
    title: 'Function Architect',
    description: 'Complete every lesson in Module 3.',
    icon: 'GitBranch',
    tier: 'gold',
    xp: 70,
    check: (state) => moduleComplete(state, 'm3'),
  },
  {
    id: 'pointer-master',
    title: 'Pointer Master',
    description: 'Show solid understanding of pointers, memory and RAII through practice and revision.',
    icon: 'Pointer',
    tier: 'silver',
    xp: 50,
    check: (state) => {
      const { correct, total } = topicScore(state, ['pointers', 'smart-pointers', 'raii', 'memory-model', 'dynamic-memory']);
      return total >= 4 && correct / total >= 0.65;
    },
  },
  {
    id: 'stl-specialist',
    title: 'STL Specialist',
    description: 'Solve 3 challenges that use standard containers (vectors, hash maps, stacks or heaps).',
    icon: 'Library',
    tier: 'silver',
    xp: 50,
    check: (_state, stats) => {
      const keys = ['vectors', 'stl-containers', 'hash-tables', 'stacks', 'heaps'];
      return keys.reduce((sum, key) => sum + (stats.solvedByTopic[key] ?? 0), 0) >= 3;
    },
  },
  {
    id: 'recursion-unlocked',
    title: 'Recursion Unlocked',
    description: 'Solve a challenge that uses recursion, dynamic programming or backtracking.',
    icon: 'Workflow',
    tier: 'silver',
    xp: 40,
    check: (_state, stats) => {
      const keys = ['recursion', 'dynamic-programming', 'backtracking'];
      return keys.reduce((sum, key) => sum + (stats.solvedByTopic[key] ?? 0), 0) >= 1;
    },
  },
  {
    id: 'sharp-mind',
    title: 'Sharp Mind',
    description: 'Score 100% on a knowledge check with at least 3 questions.',
    icon: 'Brain',
    tier: 'bronze',
    xp: 30,
    check: (_state, stats) => stats.quizPerfect,
  },
  {
    id: 'first-assessment',
    title: 'Test Pilot',
    description: 'Complete your first mock or module assessment.',
    icon: 'Timer',
    tier: 'bronze',
    xp: 30,
    check: (_state, stats) => stats.assessmentCount >= 1,
  },
  {
    id: 'assessment-ace',
    title: 'Assessment Ace',
    description: 'Pass a timed assessment.',
    icon: 'Target',
    tier: 'silver',
    xp: 60,
    check: (_state, stats) => stats.passedAssessments >= 1,
  },
  {
    id: 'streak-3',
    title: 'Warming Up',
    description: 'Learn for 3 days in a row.',
    icon: 'Flame',
    tier: 'bronze',
    xp: 20,
    check: (state) => state.streak.longest >= 3,
  },
  {
    id: 'streak-7',
    title: 'Seven-Day Forge',
    description: 'Learn for 7 days in a row.',
    icon: 'Flame',
    tier: 'gold',
    xp: 60,
    check: (state) => state.streak.longest >= 7,
  },
  {
    id: 'spaced-learner',
    title: 'Spaced Learner',
    description: 'Complete 10 flashcard reviews.',
    icon: 'CalendarCheck',
    tier: 'bronze',
    xp: 30,
    check: (_state, stats) => stats.reviewsDone >= 10,
  },
  {
    id: 'daily-done',
    title: 'Daily Forge',
    description: 'Complete a Problem of the Day.',
    icon: 'Star',
    tier: 'bronze',
    xp: 20,
    check: (state) => Boolean(state.daily?.completed),
  },
  {
    id: 'xp-1000',
    title: 'Rising Talent',
    description: 'Earn 1,000 XP.',
    icon: 'Zap',
    tier: 'silver',
    xp: 0,
    check: (state) => state.xp >= 1000,
  },
];

export const ACHIEVEMENT_MAP: Record<string, AchievementDef> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a]),
);

/** Achievement definitions that are satisfied but not yet recorded. */
export function evaluateAchievements(state: ProgressState): AchievementDef[] {
  const stats = deriveStats(state);
  return ACHIEVEMENTS.filter((a) => !state.achievements[a.id] && a.check(state, stats));
}

/** All topic ids referenced by evidence, used for validation and analytics. */
export function knownEvidenceTopics(state: ProgressState): string[] {
  return Object.keys(state.topicEvidence).filter((id) => Boolean(TOPIC_MAP[id]));
}
