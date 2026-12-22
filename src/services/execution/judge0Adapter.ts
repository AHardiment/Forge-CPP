import type { ExecutionRequest, ExecutionResult, ExecutionStatus } from '@/types';
import { internalError, type ExecutionAdapter } from './adapter';

/**
 * Judge0 adapter (self-hosted or RapidAPI-hosted).
 *
 * Enable it with:
 *   VITE_EXECUTION_MODE=judge0
 *   VITE_JUDGE0_URL=https://your-judge0-host   (or the RapidAPI endpoint)
 *   VITE_JUDGE0_KEY=<api key>                  (optional for self-hosted)
 *
 * Language ids: 54 = C++ (GCC 9.2.0, C++17), 89 = C++20 (GCC 14+, when the
 * Judge0 instance includes it).
 */

interface Judge0SubmissionResponse {
  stdout?: string | null;
  stderr?: string | null;
  compile_output?: string | null;
  message?: string | null;
  exit_code?: number | null;
  time?: string | null;
  memory?: number | null;
  status?: { id: number; description?: string };
}

const JUDGE0_LANGUAGE_IDS: Record<string, number> = { cpp17: 54, cpp20: 89 };

function mapJudge0Status(id: number): { status: ExecutionStatus; message?: string } {
  switch (id) {
    case 3:
    case 4:
      return { status: 'success' };
    case 5:
      return { status: 'timeout', message: 'Time limit exceeded.' };
    case 6:
      return { status: 'compile_error', message: 'Compilation failed.' };
    case 7:
    case 8:
    case 9:
    case 10:
    case 11:
    case 12:
      return { status: 'runtime_error', message: 'The program exited with a runtime error.' };
    case 14:
      return { status: 'internal_error', message: 'Execution service internal error.' };
    case 1:
    case 2:
      return { status: 'internal_error', message: 'Judge0 could not process the submission.' };
    default:
      return { status: 'runtime_error' };
  }
}

export class Judge0Adapter implements ExecutionAdapter {
  readonly id = 'judge0';
  readonly label = 'Judge0 sandbox';
  readonly description = 'Runs submissions in a Judge0 sandbox through its HTTP API.';

  constructor(
    private readonly baseUrl: string,
    private readonly apiKey?: string,
    private readonly apiHost?: string,
  ) {}

  async execute(request: ExecutionRequest): Promise<ExecutionResult> {
    if (!this.baseUrl) return internalError('VITE_JUDGE0_URL is not configured.');
    const languageId = JUDGE0_LANGUAGE_IDS[request.standard] ?? 54;
    const url = `${this.baseUrl.replace(/\/$/, '')}/submissions?base64_encoded=false&wait=true`;
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (this.apiKey) {
      headers['X-RapidAPI-Key'] = this.apiKey;
      if (this.apiHost) headers['X-RapidAPI-Host'] = this.apiHost;
    }
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          language_id: languageId,
          source_code: request.code,
          stdin: request.stdin,
          cpu_time_limit: Math.max(1, request.timeLimitMs / 1000),
          wall_time_limit: Math.max(1, request.timeLimitMs / 1000) + 1,
          memory_limit: request.memoryLimitMb * 1024,
        }),
      });
      if (!response.ok) {
        return internalError(`Judge0 returned HTTP ${response.status}.`);
      }
      const data = (await response.json()) as Judge0SubmissionResponse;
      const statusId = data.status?.id ?? 13;
      const mapped = mapJudge0Status(statusId);
      const runtimeSeconds = Number.parseFloat(data.time ?? '0');
      return {
        status: mapped.status,
        stdout: data.stdout ?? '',
        stderr: data.stderr ?? '',
        compilerOutput: data.compile_output ?? '',
        exitCode: data.exit_code ?? null,
        timeMs: Number.isFinite(runtimeSeconds) ? Math.round(runtimeSeconds * 1000) : 0,
        memoryKb: data.memory ?? undefined,
        message: mapped.message ?? data.message ?? data.status?.description,
      };
    } catch {
      return internalError('Could not reach the Judge0 service. Check VITE_JUDGE0_URL and your network.');
    }
  }
}
