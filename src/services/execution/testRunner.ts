import type {
  CaseStatus,
  CppStandard,
  RunOutcome,
  TestCase,
  TestCaseResult,
} from '@/types';
import { executeCode } from './index';

/**
 * Normalise program output for comparison: unify newlines, trim trailing
 * spaces/tabs on each line and drop trailing blank lines.
 */
export function normaliseOutput(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .join('\n')
    .replace(/\n+$/g, '');
}

export function outputsMatch(actual: string, expected: string): boolean {
  return normaliseOutput(actual) === normaliseOutput(expected);
}

export interface RunTestsOptions {
  standard: CppStandard;
  code: string;
  tests: TestCase[];
  timeLimitMs?: number;
  memoryLimitMb?: number;
  /** "run" executes public tests only. "submit" executes every test. */
  mode: 'run' | 'submit';
  onCase?: (result: TestCaseResult, index: number, total: number) => void;
}

function statusFromExecution(status: string): CaseStatus {
  switch (status) {
    case 'timeout':
      return 'timeout';
    case 'memory_limit':
      return 'memory_limit';
    case 'runtime_error':
      return 'runtime_error';
    case 'internal_error':
      return 'internal_error';
    default:
      return 'wrong_answer';
  }
}

/**
 * Compile once, then run the program against each selected test case.
 * Hidden tests never expose their input/output on failure.
 */
export async function runTests(options: RunTestsOptions): Promise<RunOutcome> {
  const { standard, code, tests, mode, onCase } = options;
  const timeLimitMs = options.timeLimitMs ?? 2000;
  const memoryLimitMb = options.memoryLimitMb ?? 128;
  const selected =
    mode === 'run' ? tests.filter((t) => !t.hidden) : tests;
  const runnable = selected.length > 0 ? selected : tests.slice(0, 2);

  const startedAll = performance.now();
  const results: TestCaseResult[] = [];

  for (let i = 0; i < runnable.length; i++) {
    const test = runnable[i];
    if (!test) continue;
    const execution = await executeCode({
      standard,
      code,
      stdin: test.input,
      timeLimitMs,
      memoryLimitMb,
    });

    if (execution.status === 'compile_error') {
      return {
        status: 'compile_error',
        results: [],
        passedCount: 0,
        totalCount: runnable.length,
        compileOutput: execution.compilerOutput,
        totalTimeMs: Math.round(performance.now() - startedAll),
        message: execution.message,
      };
    }

    const hidden = Boolean(test.hidden);
    let caseStatus: CaseStatus;
    let passed = false;

    if (execution.status === 'success') {
      passed = outputsMatch(execution.stdout, test.expectedOutput);
      caseStatus = passed ? 'success' : 'wrong_answer';
    } else {
      caseStatus = statusFromExecution(execution.status);
    }

    const result: TestCaseResult = {
      testId: test.id,
      name: test.name,
      hidden,
      passed,
      status: caseStatus,
      timeMs: execution.timeMs,
      memoryKb: execution.memoryKb,
    };

    if (!hidden) {
      result.input = test.input;
      result.expectedOutput = test.expectedOutput;
      result.actualOutput = execution.stdout;
      if (execution.stderr) result.stderr = execution.stderr;
      if (execution.message && !passed) result.stderr = [result.stderr, execution.message].filter(Boolean).join('\n');
    }

    results.push(result);
    onCase?.(result, i, runnable.length);

    if (execution.status === 'internal_error') {
      return {
        status: 'internal_error',
        results,
        passedCount: results.filter((r) => r.passed).length,
        totalCount: runnable.length,
        totalTimeMs: Math.round(performance.now() - startedAll),
        message: execution.message ?? 'The execution service failed.',
      };
    }
  }

  const passedCount = results.filter((r) => r.passed).length;
  const firstFailure = results.find((r) => !r.passed);
  let status: RunOutcome['status'] = 'passed';
  if (firstFailure) {
    if (firstFailure.status === 'timeout') status = 'timeout';
    else if (firstFailure.status === 'runtime_error' || firstFailure.status === 'memory_limit') status = 'runtime_error';
    else if (firstFailure.status === 'internal_error') status = 'internal_error';
    else status = 'failed';
  }

  return {
    status,
    results,
    passedCount,
    totalCount: runnable.length,
    totalTimeMs: Math.round(performance.now() - startedAll),
    message:
      status === 'timeout'
        ? `A test case exceeded the ${timeLimitMs} ms time limit.`
        : status === 'runtime_error'
          ? 'A test case crashed at runtime.'
          : undefined,
  };
}

/** Parse g++/clang++ diagnostics into editor markers (1-based line/column). */
export interface CompileDiagnostic {
  line: number;
  column?: number;
  severity: 'error' | 'warning';
  message: string;
}

export function parseCompilerDiagnostics(output: string): CompileDiagnostic[] {
  const diagnostics: CompileDiagnostic[] = [];
  const pattern = /main\.cpp:(\d+)(?::(\d+))?:\s*(fatal error|error|warning):\s*(.+)/g;
  for (const match of output.matchAll(pattern)) {
    const line = Number(match[1]);
    if (!Number.isFinite(line)) continue;
    diagnostics.push({
      line,
      column: match[2] ? Number(match[2]) : undefined,
      severity: match[3] === 'warning' ? 'warning' : 'error',
      message: match[4]?.trim() ?? 'Compiler error',
    });
  }
  return diagnostics;
}
