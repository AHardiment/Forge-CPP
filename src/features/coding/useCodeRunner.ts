import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CppStandard, RunOutcome, TestCase } from '@/types';
import { parseCompilerDiagnostics, runTests, type CompileDiagnostic } from '@/services/execution/testRunner';
import { useForgeStore } from '@/stores/forgeStore';

export interface CodeRunnerOptions {
  /** Stable key for drafts and saved code, e.g. "problem:fizzbuzz". */
  storageKey: string;
  starterCode: string;
  tests: TestCase[];
  standard?: CppStandard;
  timeLimitMs?: number;
  memoryLimitMb?: number;
  hints?: string[];
  onRun?: (outcome: RunOutcome) => void;
  onSubmit?: (outcome: RunOutcome, code: string, hintsUsed: number) => void;
}

export interface CodeRunner {
  code: string;
  setCode: (code: string) => void;
  running: boolean;
  submitting: boolean;
  busy: boolean;
  outcome: RunOutcome | null;
  lastAction: 'run' | 'submit' | null;
  diagnostics: CompileDiagnostic[];
  compileOutput: string;
  hintsRevealed: number;
  hintsTotal: number;
  revealHint: () => void;
  hintsUsed: number;
  solutionRevealed: boolean;
  revealSolution: () => void;
  failedSubmits: number;
  solutionUnlocked: boolean;
  run: () => Promise<void>;
  submit: () => Promise<void>;
  reset: () => void;
  save: () => void;
  savedFlash: boolean;
  clearOutcome: () => void;
  publicTestCount: number;
}

/**
 * Owns the code, draft persistence, execution and results for one exercise.
 * "run" executes public tests; "submit" executes every test, including hidden ones.
 */
export function useCodeRunner(options: CodeRunnerOptions): CodeRunner {
  const { storageKey, starterCode, tests } = options;
  const hintsTotal = options.hints?.length ?? 0;

  const [code, setCodeState] = useState<string>(() => useForgeStore.getState().drafts[storageKey] ?? starterCode);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [outcome, setOutcome] = useState<RunOutcome | null>(null);
  const [lastAction, setLastAction] = useState<'run' | 'submit' | null>(null);
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [solutionRevealed, setSolutionRevealed] = useState(false);
  const [failedSubmits, setFailedSubmits] = useState(0);
  const [savedFlash, setSavedFlash] = useState(false);

  const optionsRef = useRef(options);
  optionsRef.current = options;
  const busyRef = useRef(false);
  busyRef.current = running || submitting;
  const codeRef = useRef(code);
  codeRef.current = code;
  const hintsRef = useRef(hintsRevealed);
  hintsRef.current = hintsRevealed;

  // Auto-save drafts (debounced).
  useEffect(() => {
    const timer = setTimeout(() => {
      useForgeStore.getState().setDraft(storageKey, code);
    }, 450);
    return () => clearTimeout(timer);
  }, [code, storageKey]);

  const setCode = useCallback((next: string) => {
    setCodeState(next);
    setOutcome(null);
    setLastAction(null);
  }, []);

  const execute = useCallback(
    async (mode: 'run' | 'submit') => {
      if (busyRef.current) return;
      const opts = optionsRef.current;
      if (mode === 'run') setRunning(true);
      else setSubmitting(true);
      setLastAction(mode);
      try {
        const result = await runTests({
          standard: opts.standard ?? 'cpp20',
          code: codeRef.current,
          tests: opts.tests,
          timeLimitMs: opts.timeLimitMs,
          memoryLimitMb: opts.memoryLimitMb,
          mode,
        });
        // Ignore stale results if the code changed while running.
        if (codeRef.current !== codeRef.current) return;
        setOutcome(result);
        if (mode === 'run') {
          opts.onRun?.(result);
        } else {
          if (result.status !== 'passed') setFailedSubmits((n) => n + 1);
          opts.onSubmit?.(result, codeRef.current, hintsRef.current);
        }
      } catch (error) {
        const fallback: RunOutcome = {
          status: 'internal_error',
          results: [],
          passedCount: 0,
          totalCount: mode === 'run' ? opts.tests.filter((t) => !t.hidden).length : opts.tests.length,
          totalTimeMs: 0,
          message: error instanceof Error ? error.message : 'Unexpected runner error.',
        };
        setOutcome(fallback);
      } finally {
        if (mode === 'run') setRunning(false);
        else setSubmitting(false);
      }
    },
    [],
  );

  const run = useCallback(() => execute('run'), [execute]);
  const submit = useCallback(() => execute('submit'), [execute]);

  const reset = useCallback(() => {
    const draft = useForgeStore.getState().drafts[storageKey];
    setCodeState(starterCode);
    setOutcome(null);
    setLastAction(null);
    setFailedSubmits(0);
    if (draft !== undefined) useForgeStore.getState().setDraft(storageKey, starterCode);
  }, [starterCode, storageKey]);

  const save = useCallback(() => {
    useForgeStore.getState().setDraft(storageKey, codeRef.current);
    useForgeStore.getState().saveCode(storageKey);
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1600);
  }, [storageKey]);

  const revealHint = useCallback(() => {
    setHintsRevealed((n) => Math.min(hintsTotal, n + 1));
  }, [hintsTotal]);

  const revealSolution = useCallback(() => setSolutionRevealed(true), []);

  const compileOutput = outcome?.status === 'compile_error' ? (outcome.compileOutput ?? '') : '';
  const diagnostics = useMemo(() => (compileOutput ? parseCompilerDiagnostics(compileOutput) : []), [compileOutput]);

  return {
    code,
    setCode,
    running,
    submitting,
    busy: running || submitting,
    outcome,
    lastAction,
    diagnostics,
    compileOutput,
    hintsRevealed,
    hintsTotal,
    revealHint,
    hintsUsed: hintsRevealed,
    solutionRevealed,
    revealSolution,
    failedSubmits,
    solutionUnlocked: solutionRevealed || failedSubmits >= 2,
    run,
    submit,
    reset,
    save,
    savedFlash,
    clearOutcome: () => {
      setOutcome(null);
      setLastAction(null);
    },
    publicTestCount: tests.filter((t) => !t.hidden).length,
  };
}
