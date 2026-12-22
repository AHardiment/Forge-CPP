import { Judge0Adapter } from './judge0Adapter';
import { LocalExecutionAdapter } from './localAdapter';
import type { ExecutionAdapter } from './adapter';
import type { ExecutionRequest, ExecutionResult } from '@/types';

function selectAdapter(): ExecutionAdapter {
  const mode = import.meta.env.VITE_EXECUTION_MODE ?? 'local';
  if (mode === 'judge0') {
    return new Judge0Adapter(
      import.meta.env.VITE_JUDGE0_URL ?? '',
      import.meta.env.VITE_JUDGE0_KEY,
      import.meta.env.VITE_JUDGE0_HOST,
    );
  }
  return new LocalExecutionAdapter();
}

/** The active execution backend for the whole app. */
export const executionAdapter: ExecutionAdapter = selectAdapter();

export function executeCode(request: ExecutionRequest): Promise<ExecutionResult> {
  return executionAdapter.execute(request);
}

export { checkExecutionHealth } from './localAdapter';
export type { ExecutionAdapter } from './adapter';
