import type { ExecutionRequest, ExecutionResult } from '@/types';

/**
 * The contract every C++ execution backend implements. The UI and the test
 * runner only ever talk to this interface, so Judge0, a remote sandbox or the
 * local dev runner are interchangeable.
 */
export interface ExecutionAdapter {
  id: string;
  label: string;
  description: string;
  execute(request: ExecutionRequest): Promise<ExecutionResult>;
}

export function internalError(message: string): ExecutionResult {
  return {
    status: 'internal_error',
    stdout: '',
    stderr: '',
    compilerOutput: '',
    exitCode: null,
    timeMs: 0,
    message,
  };
}
