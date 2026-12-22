import type { CppStandard } from './content';

export type ExecutionStatus =
  | 'success'
  | 'compile_error'
  | 'runtime_error'
  | 'timeout'
  | 'memory_limit'
  | 'internal_error';

export interface ExecutionRequest {
  standard: CppStandard;
  code: string;
  stdin: string;
  timeLimitMs: number;
  memoryLimitMb: number;
}

export interface ExecutionResult {
  status: ExecutionStatus;
  stdout: string;
  stderr: string;
  compilerOutput: string;
  exitCode: number | null;
  timeMs: number;
  /** Peak resident memory in kilobytes, when the runner can measure it. */
  memoryKb?: number;
  /** Human-readable diagnostic for failures that are not compile errors. */
  message?: string;
}

export type CaseStatus = ExecutionStatus | 'wrong_answer';

export interface TestCaseResult {
  testId: string;
  name?: string;
  hidden: boolean;
  passed: boolean;
  status: CaseStatus;
  /** Omitted for hidden failing tests so test data stays private. */
  input?: string;
  expectedOutput?: string;
  actualOutput?: string;
  stderr?: string;
  timeMs: number;
  memoryKb?: number;
}

export interface RunOutcome {
  /** Overall verdict of a test run or submission. */
  status: 'passed' | 'failed' | 'compile_error' | 'runtime_error' | 'timeout' | 'internal_error';
  results: TestCaseResult[];
  passedCount: number;
  totalCount: number;
  compileOutput?: string;
  totalTimeMs: number;
  message?: string;
}
