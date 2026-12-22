import type {
  Assessment,
  AssessmentAttempt,
  AssessmentFeedbackItem,
  AssessmentQuestionResult,
} from '@/types';
import { PROBLEM_MAP } from '@/data/curriculum/problems';

export interface EvaluateAssessmentInput {
  assessment: Assessment;
  results: AssessmentQuestionResult[];
  startedAt: string;
  completedAt: string;
  durationSec: number;
}

function questionScore(result: AssessmentQuestionResult): number {
  if (result.totalTests === 0) return 0;
  return Math.min(1, result.passedTests / result.totalTests);
}

/**
 * Turn raw per-question results into a scored attempt with written feedback:
 * correctness, pace, complexity and a revision plan.
 */
export function evaluateAssessment(input: EvaluateAssessmentInput): AssessmentAttempt {
  const { assessment, results, startedAt, completedAt, durationSec } = input;
  const timeLimitSec = assessment.durationMinutes * 60;
  const questionCount = Math.max(1, results.length);

  const rawScore = results.reduce((sum, r) => sum + questionScore(r), 0) / questionCount;
  const solvedCount = results.filter((r) => r.status === 'solved').length;
  const passedTests = results.reduce((sum, r) => sum + r.passedTests, 0);
  const totalTests = results.reduce((sum, r) => sum + r.totalTests, 0);
  const score = Math.round(rawScore * 100);
  const passScore = assessment.passScore ?? 60;
  const passed = score >= passScore;

  // Partial XP: passing earns the full reward; otherwise a proportional share.
  const xpEarned = passed ? assessment.xp : Math.round(assessment.xp * 0.5 * (score / 100));

  const feedback: AssessmentFeedbackItem[] = [];
  const suggested = new Set<string>();

  feedback.push({
    title: `${solvedCount} of ${questionCount} questions fully solved`,
    detail:
      solvedCount === questionCount
        ? 'Every question passed all public and hidden tests.'
        : solvedCount === 0
          ? 'No question passed every test yet. Focus on getting a simple correct solution working before optimising.'
          : `You fully solved ${solvedCount}. Partial solutions still earned credit for each passing test.`,
    tone: solvedCount === questionCount ? 'good' : solvedCount === 0 ? 'bad' : 'info',
  });

  feedback.push({
    title: `${passedTests} of ${totalTests} test cases passed`,
    detail:
      totalTests > 0 && passedTests === totalTests
        ? 'All public and hidden cases passed, including the large performance cases.'
        : 'Hidden tests usually cover edge cases (empty input, single element, duplicates) and large inputs that expose slow algorithms.',
    tone: totalTests > 0 && passedTests === totalTests ? 'good' : passedTests >= totalTests / 2 ? 'warn' : 'bad',
  });

  const usedPercent = timeLimitSec > 0 ? Math.round((durationSec / timeLimitSec) * 100) : 0;
  feedback.push({
    title:
      usedPercent <= 80
        ? 'Good time management'
        : usedPercent <= 100
          ? 'You finished close to the limit'
          : 'You ran out of time',
    detail:
      usedPercent <= 80
        ? `You used ${usedPercent}% of the time available. Use leftover time to re-read the constraints and add edge-case checks.`
        : usedPercent <= 100
          ? `You used ${usedPercent}% of the time. Try timeboxing the first read and planning phase to 20% of the total.`
          : 'Running out of time costs more than a slow start saves. Read, plan, then code, and keep a working solution at all times.',
    tone: usedPercent <= 80 ? 'good' : usedPercent <= 100 ? 'warn' : 'bad',
  });

  let efficiencyMentioned = false;
  results.forEach((result, index) => {
    const problem = PROBLEM_MAP[result.problemId];
    const label = `Q${index + 1}${problem ? ` · ${problem.title}` : ''}`;
    if (result.status === 'solved') {
      if (problem && !efficiencyMentioned) {
        efficiencyMentioned = true;
        feedback.push({
          title: `${label}: complexity target met`,
          detail: `Your solution passed the large hidden tests. The intended complexity is ${problem.complexity.time} time and ${problem.complexity.space} space. Be ready to explain why.`,
          tone: 'good',
        });
      }
      return;
    }
    if (problem) {
      for (const topic of problem.topics) suggested.add(topic);
    }
    if (result.status === 'skipped') {
      feedback.push({
        title: `${label}: not attempted`,
        detail: 'Get something written down. A brute-force solution that passes the sample tests earns partial credit and gives you a base to improve.',
        tone: 'warn',
      });
    } else if (result.status === 'partial') {
      feedback.push({
        title: `${label}: partial (${result.passedTests}/${result.totalTests} tests)`,
        detail: `The approach works for some inputs. Compare your solution with edge cases from the problem and check the target complexity (${problem?.complexity.time ?? 'see problem'}).`,
        tone: 'warn',
      });
    } else {
      feedback.push({
        title: `${label}: no passing tests yet`,
        detail: 'Re-read the input format and try the sample by hand. Build from a working solution incrementally instead of rewriting everything at once.',
        tone: 'bad',
      });
    }
  });

  if (passed) {
    feedback.push({
      title: 'What to do next',
      detail: 'Review the questions you did not fully solve, then attempt a longer assessment or the boss challenges.',
      tone: 'info',
    });
  } else {
    feedback.push({
      title: 'Suggested revision',
      detail:
        suggested.size > 0
          ? 'Review the topics listed below, then retake this assessment. A short flashcard session first helps.'
          : 'Review the module lessons and retake this assessment when you can solve each question without hints.',
      tone: 'info',
    });
  }

  return {
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    assessmentId: assessment.id,
    startedAt,
    completedAt,
    durationSec,
    timeLimitSec,
    results,
    score,
    passed,
    xpEarned,
    feedback,
    suggestedTopics: Array.from(suggested),
  };
}

/** Aggregate stats for assessment history charts. */
export function assessmentTrend(attempts: AssessmentAttempt[]): { date: string; score: number; assessmentId: string }[] {
  return [...attempts]
    .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime())
    .map((a) => ({ date: a.completedAt, score: a.score, assessmentId: a.assessmentId }));
}
