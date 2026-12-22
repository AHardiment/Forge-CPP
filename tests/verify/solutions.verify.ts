import { describe, expect, it } from 'vitest';
import type { CppStandard, TestCase } from '@/types';
import { executeCpp } from '../../server/executor';
import { outputsMatch } from '@/services/execution/testRunner';
import { ALL_PROBLEMS } from '@/data/curriculum/problems';
import { ALL_LESSONS } from '@/data/curriculum/lessons';

/**
 * Slow, real verification: compiles and runs every authored solution with the
 * same local runner the app uses, against every public and hidden test.
 *
 *   npm run verify:content
 */

interface SolutionCase {
  owner: string;
  title: string;
  code: string;
  tests: TestCase[];
  standard: CppStandard;
}

const cases: SolutionCase[] = [];

for (const problem of ALL_PROBLEMS) {
  cases.push({
    owner: `problem:${problem.id}`,
    title: problem.title,
    code: problem.solution,
    tests: problem.tests,
    standard: problem.standard ?? 'cpp20',
  });
}

for (const lesson of ALL_LESSONS) {
  for (const step of lesson.steps) {
    if (step.kind === 'guided' || step.kind === 'challenge') {
      cases.push({
        owner: `lesson:${lesson.id}/${step.id}`,
        title: step.title,
        code: step.solution,
        tests: step.tests,
        standard: step.kind === 'challenge' ? (step.standard ?? 'cpp20') : 'cpp20',
      });
    }
  }
}

describe('all authored solutions compile and pass every test', () => {
  it('has solutions to verify', () => {
    expect(cases.length).toBeGreaterThanOrEqual(50);
  });

  for (const testCase of cases) {
    it(`${testCase.owner}: ${testCase.title}`, async () => {
      for (const test of testCase.tests) {
        const result = await executeCpp({
          standard: testCase.standard,
          code: testCase.code,
          stdin: test.input,
          timeLimitMs: 2500,
          memoryLimitMb: 256,
        });
        const context = `${testCase.owner} test ${test.id}`;
        if (result.status === 'compile_error') {
          throw new Error(`${context}: compile error\n${result.compilerOutput}`);
        }
        expect(result.status, `${context}: ${result.message ?? ''} ${result.stderr}`).toBe('success');
        expect(outputsMatch(result.stdout, test.expectedOutput), `${context}: wrong output\n--- expected ---\n${test.expectedOutput}\n--- actual ---\n${result.stdout}`).toBe(true);
      }
    }, 20_000);
  }
});
