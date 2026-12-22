import { spawn, spawnSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

/**
 * Local C++ execution service for development.
 *
 * Each submission is compiled and run in its own temporary directory:
 *  - compilation is limited to 15 seconds,
 *  - execution is killed (whole process group) when the wall-clock limit is hit,
 *  - CPU time is limited with `ulimit -t`,
 *  - virtual memory is limited with `ulimit -v` on Linux (macOS has no -v),
 *  - output is capped at 256 KB.
 *
 * The browser never executes submitted code. For production or multi-tenant
 * use, run Judge0 or a containerised sandbox instead (see README).
 */

export interface ExecuteInput {
  standard?: string;
  code?: string;
  stdin?: string;
  timeLimitMs?: number;
  memoryLimitMb?: number;
}

export interface ExecuteResultPayload {
  status: 'success' | 'compile_error' | 'runtime_error' | 'timeout' | 'memory_limit' | 'internal_error';
  stdout: string;
  stderr: string;
  compilerOutput: string;
  exitCode: number | null;
  timeMs: number;
  memoryKb?: number;
  message?: string;
}

const MAX_CODE_BYTES = 100_000;
const MAX_OUTPUT_BYTES = 256 * 1024;
const COMPILE_TIMEOUT_MS = 15_000;
const MAX_CONCURRENCY = 4;
const IS_WINDOWS = process.platform === 'win32';

/** Minimal environment for compiler and program processes. Keeps user secrets out. */
function safeEnv(): Record<string, string> {
  if (IS_WINDOWS) {
    const env: Record<string, string> = {};
    for (const name of ['PATH', 'Path', 'SystemRoot', 'windir', 'TEMP', 'TMP', 'COMSPEC']) {
      const value = process.env[name];
      if (value) env[name] = value;
    }
    return env;
  }
  return { PATH: '/usr/local/bin:/usr/bin:/bin', LANG: 'C', LC_ALL: 'C' };
}

function missingCompilerMessage(): string {
  if (IS_WINDOWS) {
    return 'No C++ compiler was found. Install MSYS2 MinGW-w64 (g++) or LLVM (clang++), add it to your PATH, then restart FORGE.';
  }
  if (process.platform === 'darwin') {
    return 'No C++ compiler was found. Open Terminal, run "xcode-select --install", then restart FORGE.';
  }
  return 'No C++ compiler was found. Install g++ (for example "sudo apt install build-essential"), then restart FORGE.';
}

/* ------------------------------------------------------------------ */
/* Compiler discovery                                                  */
/* ------------------------------------------------------------------ */

let compilerCache: { bin: string; version: string } | null | undefined;

function findCompiler(): { bin: string; version: string } | null {
  if (compilerCache !== undefined) return compilerCache;
  for (const candidate of ['g++', 'clang++']) {
    try {
      const result = spawnSync(candidate, ['--version'], { encoding: 'utf8', timeout: 4000 });
      if (result.status === 0) {
        const firstLine = (result.stdout ?? '').split('\n')[0]?.trim() ?? candidate;
        compilerCache = { bin: candidate, version: firstLine };
        return compilerCache;
      }
    } catch {
      // try the next compiler
    }
  }
  compilerCache = null;
  return null;
}

export function compilerInfo(): { ok: boolean; compiler?: string; detail: string } {
  const compiler = findCompiler();
  if (!compiler) {
    return {
      ok: false,
      detail: missingCompilerMessage(),
    };
  }
  return { ok: true, compiler: compiler.version, detail: 'Local C++ runner is ready.' };
}

/* ------------------------------------------------------------------ */
/* Concurrency gate                                                    */
/* ------------------------------------------------------------------ */

let activeJobs = 0;
const waiting: Array<() => void> = [];

async function acquireSlot(): Promise<void> {
  if (activeJobs < MAX_CONCURRENCY) {
    activeJobs++;
    return;
  }
  await new Promise<void>((resolve) => waiting.push(resolve));
}

function releaseSlot(): void {
  const next = waiting.shift();
  if (next) next();
  else activeJobs = Math.max(0, activeJobs - 1);
}

/* ------------------------------------------------------------------ */
/* Process helper                                                      */
/* ------------------------------------------------------------------ */

interface ProcessOutcome {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  signal: NodeJS.Signals | null;
  timedOut: boolean;
  timeMs: number;
  truncated: boolean;
  spawnError?: string;
}

function runProcess(
  command: string,
  args: string[],
  options: { cwd: string; stdin?: string; timeoutMs: number },
): Promise<ProcessOutcome> {
  return new Promise((resolve) => {
    const started = Date.now();
    let stdout = '';
    let stderr = '';
    let truncated = false;
    let timedOut = false;
    let settled = false;

    const child = spawn(command, args, {
      cwd: options.cwd,
      env: safeEnv(),
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
      detached: process.platform !== 'win32',
    });

    const killTree = (): void => {
      if (IS_WINDOWS) {
        try {
          if (child.pid !== undefined) {
            spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true, timeout: 4000 });
          }
        } catch {
          /* already gone */
        }
        try {
          child.kill();
        } catch {
          /* already gone */
        }
        return;
      }
      try {
        if (child.pid !== undefined) process.kill(-child.pid, 'SIGKILL');
      } catch {
        try {
          child.kill('SIGKILL');
        } catch {
          /* already gone */
        }
      }
    };

    const timer = setTimeout(() => {
      timedOut = true;
      killTree();
      // Second attempt in case the group kill raced with process creation.
      setTimeout(killTree, 300).unref?.();
    }, options.timeoutMs);

    const append = (current: string, chunk: Buffer): string => {
      if (current.length >= MAX_OUTPUT_BYTES) {
        truncated = true;
        return current;
      }
      const next = current + chunk.toString('utf8');
      if (next.length > MAX_OUTPUT_BYTES) {
        truncated = true;
        return next.slice(0, MAX_OUTPUT_BYTES);
      }
      return next;
    };

    child.stdout?.on('data', (chunk: Buffer) => {
      stdout = append(stdout, chunk);
    });
    child.stderr?.on('data', (chunk: Buffer) => {
      stderr = append(stderr, chunk);
    });
    child.stdin?.on('error', () => {
      /* program closed stdin early; that is allowed */
    });

    const finish = (exitCode: number | null, signal: NodeJS.Signals | null, spawnError?: string): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        stdout,
        stderr,
        exitCode,
        signal,
        timedOut,
        timeMs: Math.round(Date.now() - started),
        truncated,
        spawnError,
      });
    };

    child.on('error', (error) => finish(null, null, error.message));
    child.on('close', (code, signal) => finish(code, signal));

    if (options.stdin !== undefined && options.stdin.length > 0) {
      child.stdin?.write(options.stdin);
    }
    child.stdin?.end();
  });
}

/* ------------------------------------------------------------------ */
/* Output sanitising                                                   */
/* ------------------------------------------------------------------ */

function stripControl(text: string): string {
  // Remove ANSI escapes and NUL bytes; keep newlines and tabs.
  return text.replace(/\u001b\[[0-9;]*[A-Za-z]/g, '').replace(/\u0000/g, '');
}

function cleanCompilerOutput(raw: string, dir: string, srcPath: string): string {
  return stripControl(raw)
    .split(srcPath)
    .join('main.cpp')
    .split(dir + path.sep)
    .join('')
    .trim();
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : fallback;
  return Math.min(max, Math.max(min, n));
}

function failure(status: ExecuteResultPayload['status'], message: string): ExecuteResultPayload {
  return { status, stdout: '', stderr: '', compilerOutput: '', exitCode: null, timeMs: 0, message };
}

/* ------------------------------------------------------------------ */
/* Public entry point                                                  */
/* ------------------------------------------------------------------ */

export async function executeCpp(input: ExecuteInput): Promise<ExecuteResultPayload> {
  const code = typeof input.code === 'string' ? input.code : '';
  if (!code.trim()) return failure('internal_error', 'No code was provided.');
  if (Buffer.byteLength(code, 'utf8') > MAX_CODE_BYTES) {
    return failure('internal_error', 'The program is too large (limit: 100 KB of source).');
  }

  const compiler = findCompiler();
  if (!compiler) {
    return failure('internal_error', missingCompilerMessage());
  }

  const std = input.standard === 'cpp17' ? 'c++17' : 'c++20';
  const timeLimitMs = clampInt(input.timeLimitMs, 500, 10_000, 2000);
  const memoryLimitMb = clampInt(input.memoryLimitMb, 32, 512, 128);
  const stdin = typeof input.stdin === 'string' ? input.stdin : '';

  await acquireSlot();
  let dir = '';
  try {
    dir = await mkdtemp(path.join(tmpdir(), 'forge-exec-'));
    const srcPath = path.join(dir, 'main.cpp');
    const exePath = path.join(dir, IS_WINDOWS ? 'main.exe' : 'main');
    await writeFile(srcPath, code, 'utf8');

    /* ---------------------------- compile --------------------------- */
    const compile = await runProcess(
      compiler.bin,
      [`-std=${std}`, '-O2', '-o', exePath, srcPath],
      { cwd: dir, timeoutMs: COMPILE_TIMEOUT_MS },
    );
    let compilerOutput = cleanCompilerOutput(compile.stdout + '\n' + compile.stderr, dir, srcPath);

    if (compile.spawnError) {
      return failure('internal_error', `Could not start the compiler: ${compile.spawnError}`);
    }
    if (compile.timedOut) {
      compilerOutput = `${compilerOutput}\nCompilation timed out after ${COMPILE_TIMEOUT_MS / 1000} seconds.`.trim();
      return { ...failure('compile_error', 'Compilation timed out.'), compilerOutput, timeMs: compile.timeMs };
    }
    if (compile.exitCode !== 0) {
      if (!compilerOutput) compilerOutput = 'Compilation failed.';
      return {
        status: 'compile_error',
        stdout: '',
        stderr: '',
        compilerOutput,
        exitCode: compile.exitCode,
        timeMs: compile.timeMs,
        message: 'Compilation failed. Read the compiler messages to find the cause.',
      };
    }

    /* ----------------------------- run ------------------------------ */
    const cpuSeconds = Math.max(1, Math.ceil(timeLimitMs / 1000) + 1);
    // Windows has no /bin/sh or ulimit. Run the binary directly and rely on the
    // wall-clock timeout plus taskkill to stop it.
    const run = IS_WINDOWS
      ? await runProcess(exePath, [], { cwd: dir, stdin, timeoutMs: timeLimitMs + 150 })
      : await runProcess(
          '/bin/sh',
          [
            '-c',
            `${
              process.platform === 'linux'
                ? `ulimit -t ${cpuSeconds} 2>/dev/null; ulimit -v ${memoryLimitMb * 1024} 2>/dev/null;`
                : `ulimit -t ${cpuSeconds} 2>/dev/null;`
            } exec "$0"`,
            exePath,
          ],
          {
            cwd: dir,
            stdin,
            timeoutMs: timeLimitMs + 150,
          },
        );

    const stdout = stripControl(run.stdout);
    const stderr = stripControl(run.stderr);
    const truncNote = run.truncated ? '\n[output truncated at 256 KB]' : '';

    if (run.spawnError) return failure('internal_error', `Could not run the program: ${run.spawnError}`);

    if (run.timedOut || run.signal === 'SIGXCPU') {
      return {
        status: 'timeout',
        stdout: (stdout + truncNote).slice(0, MAX_OUTPUT_BYTES),
        stderr: stderr.slice(0, 4096),
        compilerOutput: '',
        exitCode: run.exitCode,
        timeMs: run.timeMs,
        message: `Time limit exceeded: the program ran longer than ${timeLimitMs} ms.`,
      };
    }

    if (/std::bad_alloc|Cannot allocate memory|bad_alloc/.test(stderr)) {
      return {
        status: 'memory_limit',
        stdout: (stdout + truncNote).slice(0, MAX_OUTPUT_BYTES),
        stderr: stderr.slice(0, 4096),
        compilerOutput: '',
        exitCode: run.exitCode,
        timeMs: run.timeMs,
        message: `Memory limit exceeded: the program needed more than ${memoryLimitMb} MB.`,
      };
    }

    if (run.signal === 'SIGKILL') {
      return {
        status: 'memory_limit',
        stdout: (stdout + truncNote).slice(0, MAX_OUTPUT_BYTES),
        stderr: stderr.slice(0, 4096),
        compilerOutput: '',
        exitCode: run.exitCode,
        timeMs: run.timeMs,
        message: `The program was killed, most likely for exceeding the ${memoryLimitMb} MB memory limit.`,
      };
    }

    if (run.exitCode !== 0) {
      return {
        status: 'runtime_error',
        stdout: (stdout + truncNote).slice(0, MAX_OUTPUT_BYTES),
        stderr: stderr.slice(0, 4096),
        compilerOutput: '',
        exitCode: run.exitCode,
        timeMs: run.timeMs,
        message: run.signal
          ? `The program crashed with signal ${run.signal}.`
          : `The program exited with code ${run.exitCode}.`,
      };
    }

    return {
      status: 'success',
      stdout: stdout + truncNote,
      stderr: stderr.slice(0, 4096),
      compilerOutput: '',
      exitCode: 0,
      timeMs: run.timeMs,
    };
  } catch (error) {
    return failure('internal_error', `Execution service error: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    if (dir) {
      await rm(dir, { recursive: true, force: true }).catch(() => undefined);
    }
    releaseSlot();
  }
}
