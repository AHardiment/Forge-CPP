import type { Problem } from '../../types';
import { setAProblems } from '../problems/setA';
import { setBProblems } from '../problems/setB';
import { setCProblems } from '../problems/setC';
import { setDProblems } from '../problems/setD';
import { setEProblems } from '../problems/setE';
import { setFProblems } from '../problems/setF';
import { setGProblems } from '../problems/setG';
import { setHProblems } from '../problems/setH';
import { setIProblems } from '../problems/setI';
import { setJProblems } from '../problems/setJ';
import { setKProblems } from '../problems/setK';

/** Every problem, including assessment-only ones. */
export const ALL_PROBLEMS: Problem[] = [
  ...setAProblems,
  ...setBProblems,
  ...setCProblems,
  ...setDProblems,
  ...setEProblems,
  ...setFProblems,
  ...setGProblems,
  ...setHProblems,
  ...setIProblems,
  ...setJProblems,
  ...setKProblems,
];

export const PROBLEM_MAP: Record<string, Problem> = Object.fromEntries(ALL_PROBLEMS.map((p) => [p.id, p]));

/** Problems visible in the challenge library and practice arena. */
export const LIBRARY_PROBLEMS: Problem[] = ALL_PROBLEMS.filter((p) => !p.assessmentOnly);

export function getProblem(id: string): Problem | undefined {
  return PROBLEM_MAP[id];
}

export function getLibraryProblem(id: string): Problem | undefined {
  const p = PROBLEM_MAP[id];
  return p && !p.assessmentOnly ? p : undefined;
}
