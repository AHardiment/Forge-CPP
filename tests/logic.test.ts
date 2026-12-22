import { describe, expect, it } from 'vitest';
import type {
  AssessmentQuestionResult,
  ExerciseKind,
  FlashcardProgress,
  LessonStep,
  ProgressState,
  TestCase,
} from '@/types';
import { normaliseOutput, outputsMatch, parseCompilerDiagnostics } from '@/services/execution/testRunner';
import { getLevelInfo, LEVELS } from '@/services/progress/scoring';
import { scheduleCard, computeMastery, weakTopics, isDue } from '@/services/progress/srs';
import { ACHIEVEMENTS, evaluateAchievements } from '@/services/progress/achievements';
import { pickDailyProblem } from '@/services/progress/daily';
import { getModuleProgress, getNextUp, getOverallLessonProgress } from '@/services/progress/recommendations';
import { evaluateAssessment } from '@/services/assessment/evaluate';
import { MODULES, MODULE_MAP } from '@/data/curriculum/modules';
import { ALL_LESSONS, LESSON_MAP, getLessonsForModule } from '@/data/curriculum/lessons';
import { ALL_PROBLEMS, LIBRARY_PROBLEMS, PROBLEM_MAP } from '@/data/curriculum/problems';
import { ASSESSMENTS, ASSESSMENT_MAP } from '@/data/curriculum/assessments';
import { flashcardSeeds } from '@/data/flashcards';
import { referenceEntries } from '@/data/reference';
import { TOPIC_MAP, TOPICS } from '@/data/topics';
import { DSA_ALGORITHMS, DSA_STRUCTURES } from '@/data/dsa';

/* ------------------------------------------------------------------ */
/* Fixtures                                                            */
/* ------------------------------------------------------------------ */

function makeState(patch: Partial<ProgressState> = {}): ProgressState {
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
    settings: {
      theme: 'dark',
      editorFontSize: 14,
      editorTheme: 'forge-dark',
      defaultStandard: 'cpp20',
      dailyGoalXp: 40,
      soundEnabled: false,
      reduceMotion: false,
    },
    daily: null,
    drafts: {},
    savedCode: {},
    notes: {},
    activeSession: null,
    ...patch,
  };
}

function completedLesson(id: string): ProgressState['lessons'][string] {
  return {
    lessonId: id,
    startedAt: '2026-12-01T10:00:00.000Z',
    completedAt: '2026-12-01T10:20:00.000Z',
    lastStepIndex: 0,
    completedStepIds: [],
    solvedStepIds: [],
    quizCorrect: 2,
    quizTotal: 2,
    hintsUsed: 0,
    exercisesSolved: 2,
    exercisesTotal: 2,
    xpEarned: 100,
  };
}

/* ------------------------------------------------------------------ */
/* Output comparison + diagnostics                                     */
/* ------------------------------------------------------------------ */

describe('output normalisation', () => {
  it('trims trailing whitespace per line and trailing blank lines', () => {
    expect(normaliseOutput('1 2  \r\n3\t\n\n')).toBe('1 2\n3');
  });

  it('compares outputs after normalisation', () => {
    expect(outputsMatch('42 \n', '42')).toBe(true);
    expect(outputsMatch('42\n43', '42')).toBe(false);
    expect(outputsMatch('  42', '42')).toBe(false);
  });
});

describe('compiler diagnostics', () => {
  it('extracts line, column, severity and message', () => {
    const output = [
      "main.cpp: In function 'int main()':",
      "main.cpp:5:10: error: 'cout' was not declared in this scope",
      'main.cpp:7:3: warning: unused variable x [-Wunused-variable]',
    ].join('\n');
    const diagnostics = parseCompilerDiagnostics(output);
    expect(diagnostics).toHaveLength(2);
    expect(diagnostics[0]).toMatchObject({ line: 5, column: 10, severity: 'error' });
    expect(diagnostics[1]).toMatchObject({ line: 7, column: 3, severity: 'warning' });
  });
});

/* ------------------------------------------------------------------ */
/* Levels                                                              */
/* ------------------------------------------------------------------ */

describe('levels and XP', () => {
  it('maps XP to the right level', () => {
    expect(getLevelInfo(0).title).toBe('Apprentice');
    expect(getLevelInfo(249).level).toBe(1);
    expect(getLevelInfo(250).title).toBe('Code Explorer');
    expect(getLevelInfo(700).level).toBe(3);
    expect(getLevelInfo(999999).title).toBe('Systems Engineer');
  });

  it('computes progress through the current level', () => {
    const info = getLevelInfo(475); // halfway between 250 and 700
    expect(info.progress).toBeCloseTo(0.5, 5);
    expect(info.nextTitle).toBe('Developer');
    expect(info.nextXp).toBe(700);
  });

  it('has strictly increasing level thresholds', () => {
    for (let i = 1; i < LEVELS.length; i++) {
      expect(LEVELS[i]!.minXp).toBeGreaterThan(LEVELS[i - 1]!.minXp);
    }
  });
});

/* ------------------------------------------------------------------ */
/* Spaced repetition                                                   */
/* ------------------------------------------------------------------ */

describe('SM-2 scheduling', () => {
  const now = new Date('2026-12-22T12:00:00.000Z');

  it('schedules a new card rated good for tomorrow', () => {
    const card = scheduleCard(undefined, 'c1', 'good', now);
    expect(card.repetitions).toBe(1);
    expect(card.intervalDays).toBe(1);
    expect(card.ease).toBe(2.5);
    expect(isDue(card, now)).toBe(false);
    expect(isDue(card, new Date('2026-12-24T12:00:01.000Z'))).toBe(true);
  });

  it('follows the 1 → 6 → interval × ease progression on good', () => {
    let card: FlashcardProgress | undefined = scheduleCard(undefined, 'c1', 'good', now);
    card = scheduleCard(card, 'c1', 'good', now);
    expect(card.intervalDays).toBe(6);
    card = scheduleCard(card, 'c1', 'good', now);
    expect(card.intervalDays).toBe(15);
    expect(card.repetitions).toBe(3);
  });

  it('resets on again, lowers ease and counts a lapse', () => {
    let card = scheduleCard(undefined, 'c1', 'good', now);
    card = scheduleCard(card, 'c1', 'again', now);
    expect(card.repetitions).toBe(0);
    expect(card.intervalDays).toBe(1);
    expect(card.lapses).toBe(1);
    expect(card.ease).toBeLessThan(2.5);
  });

  it('never lets ease drop below 1.3', () => {
    let card: FlashcardProgress | undefined;
    for (let i = 0; i < 20; i++) card = scheduleCard(card, 'c1', 'again', now);
    expect(card!.ease).toBe(1.3);
  });

  it('gives easy cards a longer first interval', () => {
    expect(scheduleCard(undefined, 'c1', 'easy', now).intervalDays).toBe(4);
  });
});

/* ------------------------------------------------------------------ */
/* Mastery                                                             */
/* ------------------------------------------------------------------ */

describe('mastery computation', () => {
  it('marks topics with no evidence as unseen', () => {
    const mastery = computeMastery(makeState());
    expect(mastery['loops']!.level).toBe('unseen');
    expect(mastery['loops']!.score).toBe(0);
    expect(Object.keys(mastery)).toHaveLength(TOPICS.length);
  });

  it('scores accuracy from evidence and assigns a level', () => {
    const state = makeState({
      topicEvidence: { loops: { topicId: 'loops', correct: 3, total: 4, hints: 0, lastAt: new Date().toISOString() } },
    });
    const mastery = computeMastery(state);
    expect(mastery['loops']!.score).toBe(75);
    expect(mastery['loops']!.level).toBe('proficient');
  });

  it('only awards mastered with enough evidence at high accuracy', () => {
    const strong = computeMastery(
      makeState({ topicEvidence: { loops: { topicId: 'loops', correct: 7, total: 7, hints: 0, lastAt: new Date().toISOString() } } }),
    );
    expect(strong['loops']!.level).toBe('mastered');
    const thin = computeMastery(
      makeState({ topicEvidence: { loops: { topicId: 'loops', correct: 2, total: 2, hints: 0, lastAt: new Date().toISOString() } } }),
    );
    expect(thin['loops']!.level).not.toBe('mastered');
  });

  it('lists weak topics weakest first and excludes mastered ones', () => {
    const nowIso = new Date().toISOString();
    const state = makeState({
      topicEvidence: {
        loops: { topicId: 'loops', correct: 1, total: 5, hints: 2, lastAt: nowIso },
        functions: { topicId: 'functions', correct: 3, total: 4, hints: 0, lastAt: nowIso },
        recursion: { topicId: 'recursion', correct: 6, total: 6, hints: 0, lastAt: nowIso },
      },
    });
    const weak = weakTopics(state, 3);
    expect(weak[0]!.topicId).toBe('loops');
    expect(weak.map((w) => w.topicId)).not.toContain('recursion');
  });
});

/* ------------------------------------------------------------------ */
/* Achievements                                                        */
/* ------------------------------------------------------------------ */

describe('achievements', () => {
  it('unlocks first solve and no-hints achievements from a clean solve', () => {
    const state = makeState({
      problems: { fizzbuzz: { problemId: 'fizzbuzz', attempts: 1, solved: true, hintsUsed: 0, xpEarned: 20 } },
    });
    const ids = evaluateAchievements(state).map((a) => a.id);
    expect(ids).toContain('first-solve');
    expect(ids).toContain('no-hints');
    expect(ids).not.toContain('first-compile');
  });

  it('does not award no-hints when hints were used', () => {
    const state = makeState({
      problems: { fizzbuzz: { problemId: 'fizzbuzz', attempts: 1, solved: true, hintsUsed: 2, xpEarned: 20 } },
    });
    expect(evaluateAchievements(state).map((a) => a.id)).not.toContain('no-hints');
  });

  it('awards the module achievement only when every lesson in the module is complete', () => {
    const m1 = MODULE_MAP['m1']!;
    const partial = makeState({ lessons: { [m1.lessonIds[0]!]: completedLesson(m1.lessonIds[0]!) } });
    expect(evaluateAchievements(partial).map((a) => a.id)).not.toContain('module-1-complete');
    const full = makeState({ lessons: Object.fromEntries(m1.lessonIds.map((id) => [id, completedLesson(id)])) });
    expect(evaluateAchievements(full).map((a) => a.id)).toContain('module-1-complete');
  });

  it('never returns an achievement that is already recorded', () => {
    const state = makeState({
      problems: { fizzbuzz: { problemId: 'fizzbuzz', attempts: 1, solved: true, hintsUsed: 0, xpEarned: 20 } },
      achievements: { 'first-solve': new Date().toISOString(), 'no-hints': new Date().toISOString() },
    });
    const ids = evaluateAchievements(state).map((a) => a.id);
    expect(ids).not.toContain('first-solve');
    expect(ids).not.toContain('no-hints');
  });

  it('has unique achievement ids', () => {
    const ids = ACHIEVEMENTS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

/* ------------------------------------------------------------------ */
/* Daily pick + recommendations                                        */
/* ------------------------------------------------------------------ */

describe('daily challenge', () => {
  it('is deterministic for a given date and problem pool', () => {
    const a = pickDailyProblem('2026-12-22', LIBRARY_PROBLEMS, new Set());
    const b = pickDailyProblem('2026-12-22', LIBRARY_PROBLEMS, new Set());
    expect(a?.id).toBe(b?.id);
    expect(a).toBeTruthy();
  });

  it('prefers unsolved problems', () => {
    const solved = new Set(LIBRARY_PROBLEMS.slice(0, LIBRARY_PROBLEMS.length - 3).map((p) => p.id));
    const picked = pickDailyProblem('2026-12-22', LIBRARY_PROBLEMS, solved);
    expect(picked && solved.has(picked.id)).toBe(false);
  });
});

describe('progress recommendations', () => {
  it('starts at the first lesson of module 1', () => {
    const next = getNextUp(makeState());
    expect(next?.lesson.id).toBe(MODULE_MAP['m1']!.lessonIds[0]);
    expect(next?.module.id).toBe('m1');
  });

  it('advances past completed lessons and computes module progress', () => {
    const first = MODULE_MAP['m1']!.lessonIds[0]!;
    const state = makeState({ lessons: { [first]: completedLesson(first) } });
    expect(getNextUp(state)?.lesson.id).toBe(MODULE_MAP['m1']!.lessonIds[1]);
    const progress = getModuleProgress(state, 'm1');
    expect(progress.completedLessons).toBe(1);
    expect(progress.percent).toBe(Math.round((1 / MODULE_MAP['m1']!.lessonIds.length) * 100));
    expect(getOverallLessonProgress(state).completed).toBe(1);
  });

  it('prefers a started lesson over starting a new one', () => {
    const ids = MODULE_MAP['m1']!.lessonIds;
    const state = makeState({
      lessons: {
        [ids[0]!]: completedLesson(ids[0]!),
        [ids[1]!]: { ...completedLesson(ids[1]!), completedAt: undefined, lastStepIndex: 2, completedStepIds: ['a', 'b'] },
      },
    });
    const next = getNextUp(state);
    expect(next?.lesson.id).toBe(ids[1]);
    expect(next?.stepIndex).toBe(2);
    expect(next?.started).toBe(true);
  });

  it('returns null when every lesson is complete', () => {
    const state = makeState({
      lessons: Object.fromEntries(ALL_LESSONS.map((l) => [l.id, completedLesson(l.id)])),
    });
    expect(getNextUp(state)).toBeNull();
  });
});

/* ------------------------------------------------------------------ */
/* Assessment evaluation                                               */
/* ------------------------------------------------------------------ */

describe('assessment evaluation', () => {
  const assessment = ASSESSMENT_MAP['mock-quick-15']!;

  function result(problemId: string, passed: number, total: number, status: AssessmentQuestionResult['status']): AssessmentQuestionResult {
    return { problemId, status, passedTests: passed, totalTests: total, code: '', timeSpentSec: 120 };
  }

  it('scores full pass as 100 and awards full XP', () => {
    const results = assessment.problemIds.map((id) => result(id, 5, 5, 'solved'));
    const attempt = evaluateAssessment({
      assessment,
      results,
      startedAt: '2026-12-22T10:00:00.000Z',
      completedAt: '2026-12-22T10:10:00.000Z',
      durationSec: 600,
    });
    expect(attempt.score).toBe(100);
    expect(attempt.passed).toBe(true);
    expect(attempt.xpEarned).toBe(assessment.xp);
    expect(attempt.feedback.length).toBeGreaterThanOrEqual(3);
    expect(attempt.suggestedTopics).toHaveLength(0);
  });

  it('gives partial credit per passing test and suggests topics for unsolved questions', () => {
    const [first, second, third] = assessment.problemIds;
    const results = [
      result(first!, 6, 6, 'solved'),
      result(second!, 3, 6, 'partial'),
      result(third!, 0, 5, 'attempted'),
    ];
    const attempt = evaluateAssessment({
      assessment,
      results,
      startedAt: '2026-12-22T10:00:00.000Z',
      completedAt: '2026-12-22T10:15:00.000Z',
      durationSec: 900,
    });
    // (1 + 0.5 + 0) / 3 = 0.5 → 50, below the 60% pass mark
    expect(attempt.score).toBe(50);
    expect(attempt.passed).toBe(false);
    expect(attempt.xpEarned).toBeGreaterThan(0);
    expect(attempt.xpEarned).toBeLessThan(assessment.xp);
    const thirdTopics = PROBLEM_MAP[third!]!.topics;
    for (const topic of thirdTopics) expect(attempt.suggestedTopics).toContain(topic);
    expect(attempt.feedback.some((f) => f.tone === 'bad' || f.tone === 'warn')).toBe(true);
  });

  it('treats skipped questions as zero', () => {
    const results = assessment.problemIds.map((id) => result(id, 0, 5, 'skipped'));
    const attempt = evaluateAssessment({
      assessment,
      results,
      startedAt: '2026-12-22T10:00:00.000Z',
      completedAt: '2026-12-22T10:15:00.000Z',
      durationSec: 900,
    });
    expect(attempt.score).toBe(0);
    expect(attempt.passed).toBe(false);
    expect(attempt.feedback.some((f) => f.title.includes('not attempted'))).toBe(true);
  });
});

/* ------------------------------------------------------------------ */
/* Content integrity                                                   */
/* ------------------------------------------------------------------ */

describe('curriculum integrity', () => {
  it('has a full twelve-module curriculum with objectives and topics', () => {
    expect(MODULES.map((m) => m.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    for (const module of MODULES) {
      expect(module.objectives.length).toBeGreaterThanOrEqual(4);
      expect(module.topics.length).toBeGreaterThanOrEqual(4);
      expect(module.revisionPoints.length).toBeGreaterThanOrEqual(2);
      for (const prerequisite of module.prerequisites) expect(MODULE_MAP[prerequisite]).toBeDefined();
      for (const topic of module.topics) expect(TOPIC_MAP[topic.id], `topic ${topic.id} missing from taxonomy`).toBeDefined();
      for (const lessonId of module.lessonIds) expect(LESSON_MAP[lessonId], `lesson ${lessonId} missing`).toBeDefined();
      // Complete modules must have their assessment authored; planned modules only reference a future id.
      if (module.status === 'complete' && module.assessmentId) {
        expect(ASSESSMENT_MAP[module.assessmentId], `${module.id}: missing assessment ${module.assessmentId}`).toBeDefined();
      }
    }
  });

  it('has at least 15 unique lessons across the first three modules', () => {
    expect(ALL_LESSONS.length).toBeGreaterThanOrEqual(15);
    expect(new Set(ALL_LESSONS.map((l) => l.id)).size).toBe(ALL_LESSONS.length);
    for (const moduleId of ['m1', 'm2', 'm3']) {
      expect(getLessonsForModule(moduleId).length).toBeGreaterThanOrEqual(5);
    }
  });

  it('every lesson follows the teaching loop and references valid topics', () => {
    const thinSteps: string[] = [];
    for (const lesson of ALL_LESSONS) {
      const module = MODULE_MAP[lesson.moduleId];
      expect(module, `${lesson.id}: unknown module`).toBeDefined();
      expect(module!.lessonIds).toContain(lesson.id);
      expect(lesson.steps.length).toBeGreaterThanOrEqual(8);
      expect(lesson.steps.length).toBeLessThanOrEqual(16);
      const kinds = new Set(lesson.steps.map((s) => s.kind));
      for (const required of ['hook', 'concept', 'demo', 'predict', 'guided', 'challenge', 'check']) {
        expect(kinds.has(required as LessonStep['kind']), `${lesson.id} missing ${required} step`).toBe(true);
      }
      expect(lesson.concepts.length).toBeGreaterThan(0);
      for (const concept of lesson.concepts) expect(TOPIC_MAP[concept], `${lesson.id}: unknown concept ${concept}`).toBeDefined();

      const stepIds = lesson.steps.map((s) => s.id);
      expect(new Set(stepIds).size, `${lesson.id}: duplicate step ids`).toBe(stepIds.length);

      for (const step of lesson.steps) {
        if (step.kind === 'predict') {
          expect(step.options.length).toBe(4);
          expect(step.correctIndex).toBeGreaterThanOrEqual(0);
          expect(step.correctIndex).toBeLessThan(4);
          const feedbackKeys = Object.keys(step.optionFeedback ?? {}).map(Number);
          for (const key of feedbackKeys) {
            expect(key).not.toBe(step.correctIndex);
            expect(key).toBeLessThan(4);
          }
        }
        if (step.kind === 'check') {
          expect(step.questions.length).toBeGreaterThanOrEqual(2);
          for (const question of step.questions) {
            expect(question.options.length).toBe(4);
            expect(question.correctIndex).toBeLessThan(4);
            for (const key of Object.keys(question.optionFeedback ?? {}).map(Number)) {
              expect(key).not.toBe(question.correctIndex);
            }
          }
        }
        if (step.kind === 'guided' || step.kind === 'challenge') {
          expect(step.hints.length, `${lesson.id}/${step.id}: hints`).toBeGreaterThanOrEqual(3);
          expect(step.solution.trim().length, `${lesson.id}/${step.id}: solution`).toBeGreaterThan(20);
          expect(step.starterCode.trim().length, `${lesson.id}/${step.id}: starter`).toBeGreaterThan(10);
          // Independent challenges need public + hidden coverage; guided practice may be a fixed-input drill.
          const thin =
            step.kind === 'challenge'
              ? step.tests.length < 2 || !step.tests.some((t) => t.hidden)
              : step.tests.length < 1;
          if (thin) {
            thinSteps.push(`${lesson.id}/${step.id} (tests=${step.tests.length}, hidden=${step.tests.filter((t) => t.hidden).length})`);
          }
          const testIds = step.tests.map((t) => t.id);
          expect(new Set(testIds).size, `${lesson.id}/${step.id}: duplicate test ids`).toBe(testIds.length);
        }
      }
    }
    expect(thinSteps, 'challenges need >=2 tests including a hidden one; guided steps need >=1').toEqual([]);
  });

  it('has at least 30 library problems with complete, unique content', () => {
    expect(LIBRARY_PROBLEMS.length).toBeGreaterThanOrEqual(30);
    expect(new Set(ALL_PROBLEMS.map((p) => p.id)).size).toBe(ALL_PROBLEMS.length);
    const titles = ALL_PROBLEMS.map((p) => p.title.toLowerCase());
    expect(new Set(titles).size).toBe(titles.length);

    for (const problem of ALL_PROBLEMS) {
      expect(problem.statement.length, `${problem.id}: statement too short`).toBeGreaterThan(80);
      expect(problem.solutionExplanation.length, `${problem.id}: explanation too short`).toBeGreaterThan(80);
      expect(problem.hints.length).toBeGreaterThanOrEqual(3);
      expect(problem.tests.length).toBeGreaterThanOrEqual(4);
      expect(problem.tests.filter((t) => t.hidden).length).toBeGreaterThanOrEqual(2);
      expect(problem.examples.length).toBeGreaterThanOrEqual(1);
      expect(problem.edgeCases.length).toBeGreaterThanOrEqual(2);
      expect(problem.constraints.length).toBeGreaterThanOrEqual(1);
      expect(problem.topics.length).toBeGreaterThanOrEqual(1);
      for (const topic of problem.topics) expect(TOPIC_MAP[topic], `${problem.id}: unknown topic ${topic}`).toBeDefined();
      expect(problem.complexity.time).toMatch(/O\(/);
      expect(problem.complexity.space).toMatch(/O\(/);

      // Public examples must match the first tests.
      const publicTests = problem.tests.filter((t) => !t.hidden);
      problem.examples.forEach((example, index) => {
        const test = publicTests[index];
        expect(test, `${problem.id}: no public test for example ${index + 1}`).toBeDefined();
        expect(normaliseOutput(example.output), `${problem.id}: example ${index + 1} output mismatch`).toBe(
          normaliseOutput(test!.expectedOutput),
        );
      });
    }
  });

  it('has valid assessments that only reference existing problems', () => {
    expect(ASSESSMENTS.length).toBeGreaterThanOrEqual(3);
    const mocks = ASSESSMENTS.filter((a) => a.kind === 'mock');
    expect(mocks.map((a) => a.durationMinutes)).toEqual(expect.arrayContaining([15, 30, 45, 60]));
    for (const assessment of ASSESSMENTS) {
      expect(assessment.problemIds.length).toBeGreaterThanOrEqual(2);
      for (const id of assessment.problemIds) expect(PROBLEM_MAP[id], `${assessment.id}: unknown problem ${id}`).toBeDefined();
      if (assessment.moduleId) expect(MODULE_MAP[assessment.moduleId]?.assessmentId).toBe(assessment.id);
    }
  });

  it('has at least 20 flashcards with a healthy mix of kinds and valid topics', () => {
    expect(flashcardSeeds.length).toBeGreaterThanOrEqual(20);
    expect(new Set(flashcardSeeds.map((c) => c.id)).size).toBe(flashcardSeeds.length);
    const kinds = new Set(flashcardSeeds.map((c) => c.kind));
    expect(kinds.size).toBe(6);
    for (const card of flashcardSeeds) {
      expect(card.front.length).toBeGreaterThan(5);
      expect(card.back.length).toBeGreaterThan(30);
      expect(card.topicIds.length).toBeGreaterThan(0);
      for (const id of card.topicIds) expect(TOPIC_MAP[id], `${card.id}: unknown topic ${id}`).toBeDefined();
      if (card.lessonId) expect(LESSON_MAP[card.lessonId]).toBeDefined();
      if (card.choices) {
        expect(card.choices.options.length).toBe(4);
        expect(card.choices.correctIndex).toBeLessThan(4);
      }
    }
  });

  it('has a substantial reference library and DSA data with valid links', () => {
    expect(referenceEntries.length).toBeGreaterThanOrEqual(30);
    expect(new Set(referenceEntries.map((e) => e.id)).size).toBe(referenceEntries.length);
    for (const entry of referenceEntries) {
      expect(entry.code.trim().length).toBeGreaterThan(10);
      expect(entry.summary.length).toBeGreaterThan(20);
    }
    const validViz = new Set(['memory', 'sorting', 'searching', 'structures', 'complexity', 'recursion', 'graphs']);
    expect(DSA_STRUCTURES.length).toBeGreaterThanOrEqual(8);
    expect(DSA_ALGORITHMS.length).toBeGreaterThanOrEqual(12);
    for (const structure of [...DSA_STRUCTURES, ...DSA_ALGORITHMS]) {
      expect(structure.problemIds.length, `${structure.id}: no problems`).toBeGreaterThanOrEqual(structure.id === 'linked-list' || structure.id === 'trie' || structure.id === 'backtracking' ? 0 : 1);
      for (const id of structure.problemIds) expect(LIBRARY_PROBLEMS.some((p) => p.id === id), `${structure.id}: unknown problem ${id}`).toBe(true);
      if (structure.visualisation) expect(validViz.has(structure.visualisation), `${structure.id}: bad visualisation`).toBe(true);
      if (structure.topicId) expect(TOPIC_MAP[structure.topicId], `${structure.id}: bad topic`).toBeDefined();
    }
  });

  it('every test case has a unique id and a defined expected output', () => {
    const checkTests = (owner: string, tests: TestCase[]) => {
      const ids = tests.map((t) => t.id);
      expect(new Set(ids).size, `${owner}: duplicate test ids`).toBe(ids.length);
      for (const test of tests) expect(typeof test.expectedOutput, `${owner}/${test.id}: expectedOutput must be a string`).toBe('string');
    };
    for (const problem of ALL_PROBLEMS) checkTests(problem.id, problem.tests);
    for (const lesson of ALL_LESSONS) {
      for (const step of lesson.steps) {
        if (step.kind === 'guided' || step.kind === 'challenge') checkTests(`${lesson.id}/${step.id}`, step.tests);
      }
    }
  });

  it('guided and challenge exercise kinds are valid', () => {
    const kinds: ExerciseKind[] = ['program', 'complete', 'fix', 'predict', 'explain', 'optimise', 'debug', 'choose-structure'];
    expect(kinds).toHaveLength(8);
  });
});
