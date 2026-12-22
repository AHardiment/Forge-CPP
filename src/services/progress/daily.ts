import type { Problem } from '@/types';

function hashString(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Deterministic Problem of the Day: same day → same problem (until it is
 * pinned in the store). Prefers problems the learner has not solved yet.
 */
export function pickDailyProblem(dateKey: string, problems: Problem[], solvedIds: ReadonlySet<string>): Problem | null {
  if (problems.length === 0) return null;
  const unsolved = problems.filter((p) => !solvedIds.has(p.id));
  const pool = unsolved.length > 0 ? unsolved : problems;
  const index = hashString(dateKey) % pool.length;
  return pool[index] ?? pool[0] ?? null;
}

/** Short practice sets: 5–10 minute challenges. */
export function isQuickPractice(problem: Problem): boolean {
  return problem.estimatedMinutes <= 10 && (problem.difficulty === 'beginner' || problem.difficulty === 'easy' || problem.difficulty === 'intermediate');
}

export function isBossProblem(problem: Problem): boolean {
  return problem.difficulty === 'advanced' || problem.difficulty === 'expert' || problem.estimatedMinutes >= 30;
}
