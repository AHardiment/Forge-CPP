import type { ExecutionRequest, ExecutionResult } from '@/types';
import { internalError, type ExecutionAdapter } from './adapter';

export interface ExecutionHealth {
  ok: boolean;
  detail: string;
  compiler?: string;
  /** True when the local runner server could not be reached at all. */
  runnerUnreachable?: boolean;
}

/**
 * Development execution adapter. It sends the program to `/api/execute`, which
 * is served by the Vite dev/preview server plugin in `server/`. That runner
 * compiles with g++/clang++ in an isolated temp directory and enforces time and
 * memory limits. It never runs code in the browser.
 */
export class LocalExecutionAdapter implements ExecutionAdapter {
  readonly id = 'local';
  readonly label = 'Local C++ runner';
  readonly description = 'Compiles and runs C++ on this computer with g++ or clang++ in a temporary folder with a time limit.';

  async execute(request: ExecutionRequest): Promise<ExecutionResult> {
    try {
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });
      if (!response.ok) {
        return internalError(`Execution service returned HTTP ${response.status}.`);
      }
      return (await response.json()) as ExecutionResult;
    } catch {
      return internalError('The local runner did not answer. Restart FORGE and try again.');
    }
  }
}

export async function checkExecutionHealth(): Promise<ExecutionHealth> {
  try {
    const response = await fetch('/api/health');
    if (!response.ok) {
      return { ok: false, detail: `Health check failed with HTTP ${response.status}.` };
    }
    const data = (await response.json()) as { ok?: boolean; compiler?: string; detail?: string };
    return {
      ok: Boolean(data.ok),
      compiler: data.compiler,
      detail: data.detail ?? (data.ok ? 'Local C++ runner is ready.' : 'Local C++ runner is unavailable.'),
    };
  } catch {
    return {
      ok: false,
      runnerUnreachable: true,
      detail: 'The local runner did not answer. Restart FORGE and try again.',
    };
  }
}
