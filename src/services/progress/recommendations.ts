import type { Lesson, Module, ProgressState } from '@/types';
import { LESSON_MAP, getLessonsForModule } from '@/data/curriculum/lessons';
import { MODULES, MODULE_MAP } from '@/data/curriculum/modules';
import { LIBRARY_PROBLEMS } from '@/data/curriculum/problems';
import { getLevelInfo } from './scoring';
import { weakTopics } from './srs';

/* ------------------------------------------------------------------ */
/* Lesson progress                                                     */
/* ------------------------------------------------------------------ */

export interface LessonProgressSummary {
  percent: number;
  completedSteps: number;
  totalSteps: number;
  started: boolean;
  completed: boolean;
}

export function getLessonProgressSummary(state: ProgressState, lesson: Lesson): LessonProgressSummary {
  const p = state.lessons[lesson.id];
  const totalSteps = lesson.steps.length;
  const completedSteps = p?.completedStepIds.length ?? 0;
  return {
    percent: totalSteps === 0 ? 0 : Math.min(100, Math.round((completedSteps / totalSteps) * 100)),
    completedSteps,
    totalSteps,
    started: Boolean(p),
    completed: Boolean(p?.completedAt),
  };
}

export interface ModuleProgress {
  moduleId: string;
  completedLessons: number;
  totalLessons: number;
  percent: number;
  complete: boolean;
}

export function getModuleProgress(state: ProgressState, moduleId: string): ModuleProgress {
  const module = MODULE_MAP[moduleId];
  const lessonIds = module?.lessonIds ?? [];
  const completedLessons = lessonIds.filter((id) => Boolean(state.lessons[id]?.completedAt)).length;
  return {
    moduleId,
    completedLessons,
    totalLessons: lessonIds.length,
    percent: lessonIds.length === 0 ? 0 : Math.round((completedLessons / lessonIds.length) * 100),
    complete: lessonIds.length > 0 && completedLessons === lessonIds.length,
  };
}

export function getOverallLessonProgress(state: ProgressState): { completed: number; total: number; percent: number } {
  const total = Object.keys(LESSON_MAP).length;
  const completed = Object.values(state.lessons).filter((l) => Boolean(l.completedAt)).length;
  return { completed, total, percent: total === 0 ? 0 : Math.round((completed / total) * 100) };
}

/* ------------------------------------------------------------------ */
/* What to do next                                                     */
/* ------------------------------------------------------------------ */

export interface NextUp {
  lesson: Lesson;
  module: Module;
  stepIndex: number;
  completedSteps: number;
  totalSteps: number;
  percent: number;
  started: boolean;
}

function toNextUp(state: ProgressState, lesson: Lesson): NextUp {
  const module = MODULE_MAP[lesson.moduleId] ?? MODULES[0];
  const p = state.lessons[lesson.id];
  const totalSteps = lesson.steps.length;
  const completedSteps = p?.completedStepIds.length ?? 0;
  const stepIndex = p ? Math.min(p.lastStepIndex, totalSteps - 1) : 0;
  return {
    lesson,
    module: module ?? MODULES[0]!,
    stepIndex,
    completedSteps,
    totalSteps,
    percent: totalSteps === 0 ? 0 : Math.round((completedSteps / totalSteps) * 100),
    started: Boolean(p),
  };
}

/**
 * The next lesson worth doing: the first unfinished lesson in curriculum order,
 * preferring lessons that were already started.
 */
export function getNextUp(state: ProgressState): NextUp | null {
  for (const module of MODULES) {
    if (module.lessonIds.length === 0) continue;
    const lessons = getLessonsForModule(module.id);
    const started = lessons.find((l) => state.lessons[l.id] && !state.lessons[l.id]?.completedAt);
    if (started) return toNextUp(state, started);
    const next = lessons.find((l) => !state.lessons[l.id]?.completedAt);
    if (next) return toNextUp(state, next);
  }
  return null;
}

/** Upcoming lessons after the current one (for "continue learning" queues). */
export function getUpcomingLessons(state: ProgressState, count: number): NextUp[] {
  const queue: NextUp[] = [];
  for (const module of MODULES) {
    for (const lesson of getLessonsForModule(module.id)) {
      if (!state.lessons[lesson.id]?.completedAt) queue.push(toNextUp(state, lesson));
    }
  }
  return queue.slice(0, count);
}

/* ------------------------------------------------------------------ */
/* Recommendations                                                     */
/* ------------------------------------------------------------------ */

export interface Recommendation {
  id: string;
  kind: 'lesson' | 'review' | 'practice' | 'daily' | 'assessment';
  title: string;
  description: string;
  to: string;
  cta: string;
}

export function getRecommendations(state: ProgressState, dueReviews: number): Recommendation[] {
  const out: Recommendation[] = [];

  const next = getNextUp(state);
  if (next) {
    out.push({
      id: 'next-lesson',
      kind: 'lesson',
      title: next.started ? `Continue: ${next.lesson.title}` : `Start: ${next.lesson.title}`,
      description: `${next.module.title} · ${next.lesson.estimatedMinutes} min · ${next.lesson.subtitle}`,
      to: `/lessons/${next.lesson.id}`,
      cta: next.started ? 'Resume lesson' : 'Start lesson',
    });
  }

  if (dueReviews > 0) {
    out.push({
      id: 'due-reviews',
      kind: 'review',
      title: `${dueReviews} ${dueReviews === 1 ? 'flashcard is' : 'flashcards are'} due`,
      description: 'A short review now keeps the ideas fresh for weeks.',
      to: '/flashcards/review',
      cta: 'Review now',
    });
  }

  const weak = weakTopics(state, 1)[0];
  if (weak) {
    const candidate =
      LIBRARY_PROBLEMS.find((p) => !state.problems[p.id]?.solved && p.topics.includes(weak.topicId)) ??
      LIBRARY_PROBLEMS.find((p) => p.topics.includes(weak.topicId));
    if (candidate) {
      out.push({
        id: `weak-${weak.topicId}`,
        kind: 'practice',
        title: `Strengthen: ${weak.title}`,
        description: `Your mastery is ${weak.score}%. Try “${candidate.title}” to practise this topic.`,
        to: `/challenges/${candidate.id}?source=weak`,
        cta: 'Practise',
      });
    }
  }

  if (state.daily && state.daily.date === new Date().toISOString().slice(0, 10) && !state.daily.completed) {
    out.push({
      id: 'daily',
      kind: 'daily',
      title: 'Problem of the Day',
      description: 'One featured challenge. Complete it for a bonus reward.',
      to: `/challenges/${state.daily.problemId}?source=daily`,
      cta: 'Start',
    });
  }

  // Suggest a module assessment when a module's lessons are all complete but not yet passed.
  for (const module of MODULES) {
    if (!module.assessmentId || module.lessonIds.length === 0) continue;
    const progress = getModuleProgress(state, module.id);
    if (!progress.complete) continue;
    const passed = state.assessments.some((a) => a.assessmentId === module.assessmentId && a.passed);
    if (!passed) {
      out.push({
        id: `assessment-${module.assessmentId}`,
        kind: 'assessment',
        title: `Take the ${module.title} assessment`,
        description: 'You finished every lesson. Try the assessment under a timer.',
        to: `/assessments/${module.assessmentId}`,
        cta: 'Start assessment',
      });
      break;
    }
  }

  return out;
}

/** Human-readable label for the learner's current stage. */
export function currentLevelLabel(xp: number): string {
  return getLevelInfo(xp).title;
}
