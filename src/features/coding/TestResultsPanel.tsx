import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  Clock,
  EyeOff,
  Loader2,
  Terminal,
  XCircle,
} from 'lucide-react';
import type { RunOutcome, TestCaseResult } from '@/types';
import { diffLines, diffStats, type DiffRow } from '@/services/execution/diff';
import { cn } from '@/lib/utils';

function statusLabel(outcome: RunOutcome, mode: 'run' | 'submit'): { label: string; tone: 'lime' | 'rose' | 'amber'; Icon: typeof CheckCircle2 } {
  switch (outcome.status) {
    case 'passed':
      return { label: mode === 'submit' ? 'Accepted' : 'Sample tests passed', tone: 'lime', Icon: CheckCircle2 };
    case 'compile_error':
      return { label: 'Compilation error', tone: 'rose', Icon: Terminal };
    case 'timeout':
      return { label: 'Time limit exceeded', tone: 'amber', Icon: Clock };
    case 'runtime_error':
      return { label: 'Runtime error', tone: 'rose', Icon: AlertTriangle };
    case 'internal_error':
      return { label: 'Runner error', tone: 'amber', Icon: AlertTriangle };
    default:
      return { label: 'Wrong answer', tone: 'rose', Icon: XCircle };
  }
}

const TONE_CLASS = {
  lime: 'border-lime-400/30 bg-lime-400/[0.07] text-lime-300',
  rose: 'border-rose-400/30 bg-rose-400/[0.07] text-rose-300',
  amber: 'border-amber-400/30 bg-amber-400/[0.07] text-amber-300',
} as const;

function DataRow({ label, value, tone }: { label: string; value: string; tone?: 'lime' | 'rose' }) {
  return (
    <div>
      <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">{label}</div>
      <pre
        className={cn(
          'max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-white/[0.07] bg-ink-950/70 px-3 py-2 font-mono text-xs leading-5',
          tone === 'rose' ? 'text-rose-200' : tone === 'lime' ? 'text-lime-200' : 'text-mist-200',
        )}
      >
        {value === '' ? '(no output)' : value}
      </pre>
    </div>
  );
}

interface DiffLine {
  marker: ' ' | '-' | '+';
  text: string;
  lineNo?: number;
  tone: 'same' | 'expected' | 'actual';
}

function toDiffLines(rows: DiffRow[]): DiffLine[] {
  const lines: DiffLine[] = [];
  for (const row of rows) {
    if (row.kind === 'same') {
      lines.push({ marker: ' ', text: row.expected ?? '', lineNo: row.expectedLine, tone: 'same' });
    } else if (row.kind === 'changed') {
      lines.push({ marker: '-', text: row.expected ?? '', lineNo: row.expectedLine, tone: 'expected' });
      lines.push({ marker: '+', text: row.actual ?? '', lineNo: row.actualLine, tone: 'actual' });
    } else if (row.kind === 'removed') {
      lines.push({ marker: '-', text: row.expected ?? '', lineNo: row.expectedLine, tone: 'expected' });
    } else {
      lines.push({ marker: '+', text: row.actual ?? '', lineNo: row.actualLine, tone: 'actual' });
    }
  }
  return lines;
}

/** Aligned line diff: `-` lines are expected, `+` lines are what the program printed. */
function OutputDiff({ expected, actual }: { expected: string; actual: string }) {
  const rows = diffLines(expected, actual);
  const lines = toDiffLines(rows);
  const changed = rows.some((row) => row.kind !== 'same');

  if (!changed) {
    return (
      <div className="grid gap-2.5 sm:grid-cols-2">
        <DataRow label="Expected output" value={expected} tone="lime" />
        <DataRow label="Your output" value={actual} tone="rose" />
      </div>
    );
  }

  return (
    <div>
      <p className="mb-1 text-xs text-mist-500">
        Output diff: <span className="font-mono text-lime-300">-</span> expected,{' '}
        <span className="font-mono text-rose-300">+</span> your output.
      </p>
      <div
        className="max-h-64 overflow-auto rounded-lg border border-white/[0.07] bg-ink-950/70 py-1.5 font-mono text-xs leading-5"
        role="group"
        aria-label="Line by line comparison of expected output and your output"
      >
        {lines.map((line, i) => (
          <div
            key={i}
            className={cn(
              'flex gap-2 px-3',
              line.tone === 'expected' && 'bg-lime-400/[0.06] text-lime-200',
              line.tone === 'actual' && 'bg-rose-400/[0.06] text-rose-200',
              line.tone === 'same' && 'text-mist-400',
            )}
          >
            <span className="w-6 shrink-0 select-none text-right tabular-nums text-mist-600" aria-hidden="true">
              {line.lineNo ?? ''}
            </span>
            <span className="w-2 shrink-0 select-none" aria-hidden="true">
              {line.marker === ' ' ? '' : line.marker}
            </span>
            <span className="min-w-0 flex-1 whitespace-pre-wrap break-words">
              {line.text === '' ? '\u00a0' : line.text}
              {line.marker === '-' ? <span className="sr-only"> (expected)</span> : null}
              {line.marker === '+' ? <span className="sr-only"> (your output)</span> : null}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** One plain sentence naming the first failed test, so the learner knows where to look. */
function FirstFailureNote({ outcome }: { outcome: RunOutcome }) {
  const index = outcome.results.findIndex((result) => !result.passed);
  if (index < 0) return null;
  const result = outcome.results[index]!;
  const label = result.status.replace('_', ' ');
  if (result.hidden) {
    return (
      <p className="text-xs leading-5 text-mist-400">
        First failure: test {index + 1} (hidden, {label}). Hidden test data stays private.
      </p>
    );
  }
  const stats = diffStats(diffLines(result.expectedOutput ?? '', result.actualOutput ?? ''));
  const plural = (n: number) => `${n} ${n === 1 ? 'line' : 'lines'}`;
  return (
    <p className="text-xs leading-5 text-mist-400">
      First failure: test {index + 1} ({label}). Expected {plural(stats.expectedLines)} of output, your program printed{' '}
      {plural(stats.actualLines)}.
    </p>
  );
}

function ResultCard({ result, index }: { result: TestCaseResult; index: number }) {
  const failed = !result.passed;
  return (
    <li
      className={cn(
        'rounded-xl border px-3.5 py-3',
        failed ? 'border-rose-400/20 bg-rose-400/[0.035]' : 'border-white/[0.07] bg-white/[0.02]',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {result.passed ? (
            <CheckCircle2 className="h-4 w-4 text-lime-400" aria-hidden="true" />
          ) : (
            <XCircle className="h-4 w-4 text-rose-400" aria-hidden="true" />
          )}
          <span className="text-sm font-semibold text-mist-100">
            Test {index + 1}
            {result.name ? <span className="ml-1.5 font-normal text-mist-400">· {result.name}</span> : null}
          </span>
          <span className="sr-only">{result.passed ? 'passed' : 'failed'}</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-mist-500">
          {result.hidden ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5">
              <EyeOff className="h-3 w-3" aria-hidden="true" /> Hidden
            </span>
          ) : null}
          {failed ? (
            <span className="rounded-full border border-white/10 px-2 py-0.5 capitalize text-mist-300">
              {result.status.replace('_', ' ')}
            </span>
          ) : null}
          <span className="tabular-nums">{result.timeMs} ms</span>
        </div>
      </div>

      {failed ? (
        result.hidden ? (
          <p className="mt-2.5 text-xs leading-5 text-mist-400">
            This hidden test failed ({result.status.replace('_', ' ')}). Test data stays hidden so you have to reason
            about edge cases and limits. Check small inputs, extreme values and duplicates, and make sure your algorithm
            is fast enough.
          </p>
        ) : (
          <div className="mt-3 grid gap-2.5">
            <DataRow label="Input" value={result.input ?? ''} />
            <OutputDiff expected={result.expectedOutput ?? ''} actual={result.actualOutput ?? ''} />
            {result.stderr ? <DataRow label="Diagnostics" value={result.stderr} tone="rose" /> : null}
          </div>
        )
      ) : null}
    </li>
  );
}

/** Shows compile errors, test verdicts and per-test diffs for a run or submission. */
export function TestResultsPanel({
  outcome,
  mode,
  running,
  totalTests,
  publicTestCount,
  className,
}: {
  outcome: RunOutcome | null;
  mode: 'run' | 'submit' | null;
  running: boolean;
  totalTests: number;
  publicTestCount: number;
  className?: string;
}) {
  if (running) {
    return (
      <div className={cn('flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-ink-900/50 px-4 py-5 text-sm text-mist-300', className)} role="status">
        <Loader2 className="h-4 w-4 animate-spin text-cyan-300" aria-hidden="true" />
        Compiling and running your program…
      </div>
    );
  }

  if (!outcome) {
    return (
      <div className={cn('rounded-xl border border-dashed border-white/10 bg-ink-900/40 px-4 py-6 text-center', className)}>
        <CircleDashed className="mx-auto h-5 w-5 text-mist-500" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-mist-200">No results yet</p>
        <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-mist-500">
          <span className="font-semibold text-mist-300">Run</span> compiles and tests your code against the{' '}
          {publicTestCount} sample {publicTestCount === 1 ? 'case' : 'cases'}.{' '}
          <span className="font-semibold text-mist-300">Submit</span> runs all {totalTests} cases, including hidden
          ones.
        </p>
      </div>
    );
  }

  if (outcome.status === 'compile_error') {
    return (
      <div className={cn('rounded-xl border border-rose-400/25 bg-rose-400/[0.04]', className)} role="alert">
        <div className="flex items-center gap-2 border-b border-rose-400/15 px-4 py-2.5 text-sm font-semibold text-rose-200">
          <Terminal className="h-4 w-4" aria-hidden="true" />
          Compilation failed
        </div>
        <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words px-4 py-3 font-mono text-xs leading-5 text-rose-200/90">
          {outcome.compileOutput || 'The compiler did not report a message.'}
        </pre>
        <p className="border-t border-rose-400/15 px-4 py-2 text-xs leading-5 text-mist-400">
          Fix the first error first. Later errors are often consequences of it. Use the red markers in the editor to
          jump to the line.
        </p>
      </div>
    );
  }

  const status = statusLabel(outcome, mode ?? 'submit');
  const StatusIcon = status.Icon;

  return (
    <div className={cn('space-y-3', className)} aria-live="polite">
      <div className={cn('flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5', TONE_CLASS[status.tone])}>
        <span className="inline-flex items-center gap-2 text-sm font-semibold">
          <StatusIcon className="h-4 w-4" aria-hidden="true" />
          {status.label}
        </span>
        <span className="text-xs font-medium tabular-nums opacity-90">
          {outcome.passedCount} / {outcome.totalCount} tests passed · {outcome.totalTimeMs} ms total
        </span>
      </div>

      {outcome.message && (outcome.status === 'timeout' || outcome.status === 'runtime_error' || outcome.status === 'internal_error') ? (
        <p className="rounded-xl border border-amber-400/20 bg-amber-400/[0.05] px-3.5 py-2.5 text-xs leading-5 text-amber-200">
          {outcome.message}
        </p>
      ) : null}

      {outcome.status === 'passed' && mode === 'submit' ? (
        <p className="text-xs leading-5 text-mist-400">
          Every sample and hidden test passed. If you used hints or looked up syntax, try a similar problem from memory
          to make the pattern stick.
        </p>
      ) : null}

      <FirstFailureNote outcome={outcome} />

      <ul className="space-y-2">
        {outcome.results.map((result, index) => (
          <ResultCard key={result.testId} result={result} index={index} />
        ))}
      </ul>
    </div>
  );
}
