import { useEffect, useMemo, useRef, useState } from 'react';
import type { JSX, ReactNode } from 'react';
import { cn } from '../../lib/utils';

/* ------------------------------------------------------------------ */
/* Call stack trace engine                                             */
/* ------------------------------------------------------------------ */

type FnKind = 'factorial' | 'fibonacci' | 'sumTo';
type Tab = 'stack' | 'dp';

interface FnMeta {
  name: string;
  minN: number;
  maxN: number;
  defaultN: number;
  baseLine: string;
  stepLine: string;
  baseNote: string;
}

const FN_META: Record<FnKind, FnMeta> = {
  factorial: {
    name: 'factorial',
    minN: 1,
    maxN: 7,
    defaultN: 4,
    baseLine: 'if (n <= 1) return 1;',
    stepLine: 'return n * factorial(n - 1);',
    baseNote: 'n <= 1 stops the recursion.',
  },
  fibonacci: {
    name: 'fib',
    minN: 1,
    maxN: 8,
    defaultN: 5,
    baseLine: 'if (n <= 1) return n;',
    stepLine: 'return fib(n - 1) + fib(n - 2);',
    baseNote: 'n <= 1 stops the recursion.',
  },
  sumTo: {
    name: 'sumTo',
    minN: 1,
    maxN: 10,
    defaultN: 5,
    baseLine: 'if (n == 0) return 0;',
    stepLine: 'return n + sumTo(n - 1);',
    baseNote: 'n == 0 stops the recursion.',
  },
};

interface CallFrame {
  id: number;
  n: number;
  state: 'waiting' | 'done';
  result?: number;
}

interface StackStep {
  frames: CallFrame[];
  caption: string;
  calls: number;
  currentId: number | null;
  line: 'base' | 'call' | 'return' | 'done';
  result?: number;
}

interface InternalFrame {
  id: number;
  n: number;
  kids: number[];
  base: boolean;
}

type Task = { type: 'enter'; n: number } | { type: 'return'; id: number };

function baseValue(fn: FnKind, n: number): number {
  if (fn === 'fibonacci') return n;
  if (fn === 'factorial') return 1;
  return 0;
}

function buildStackTrace(fn: FnKind, rootN: number): { steps: StackStep[]; calls: number; result: number | undefined } {
  const meta = FN_META[fn];
  const steps: StackStep[] = [];
  const frames: CallFrame[] = [];
  const internalStack: InternalFrame[] = [];
  const tasks: Task[] = [{ type: 'enter', n: rootN }];
  let nextId = 1;
  let calls = 0;
  let finalResult: number | undefined;

  while (tasks.length > 0) {
    const task = tasks.pop();
    if (!task) break;

    if (task.type === 'enter') {
      const id = nextId++;
      calls += 1;
      const isBase = fn === 'sumTo' ? task.n <= 0 : task.n <= 1;
      internalStack.push({ id, n: task.n, kids: [], base: isBase });
      frames.push({ id, n: task.n, state: 'waiting' });
      const snapshot = frames.map((f) => ({ ...f }));

      if (isBase) {
        const value = baseValue(fn, task.n);
        steps.push({
          frames: snapshot,
          caption: `Call ${meta.name}(${task.n}). Base case reached: ${meta.name}(${task.n}) = ${value}. No further calls are made.`,
          calls,
          currentId: id,
          line: 'base',
        });
        tasks.push({ type: 'return', id });
      } else {
        const needs =
          fn === 'fibonacci'
            ? `${meta.name}(${task.n - 1}) and ${meta.name}(${task.n - 2})`
            : `${meta.name}(${task.n - 1})`;
        steps.push({
          frames: snapshot,
          caption: `Call ${meta.name}(${task.n}). Not the base case, so this frame pauses and waits for ${needs}.`,
          calls,
          currentId: id,
          line: 'call',
        });
        tasks.push({ type: 'return', id });
        if (fn === 'fibonacci') {
          tasks.push({ type: 'enter', n: task.n - 2 });
          tasks.push({ type: 'enter', n: task.n - 1 });
        } else {
          tasks.push({ type: 'enter', n: task.n - 1 });
        }
      }
    } else {
      const internal = internalStack.pop();
      if (!internal) continue;
      let value: number;
      let how: string;

      if (internal.base) {
        value = baseValue(fn, internal.n);
        how = 'The base case stops the recursion.';
      } else if (fn === 'fibonacci') {
        const a = internal.kids[0] ?? 0;
        const b = internal.kids[1] ?? 0;
        value = a + b;
        how = `${meta.name}(${internal.n - 1}) + ${meta.name}(${internal.n - 2}) = ${a} + ${b} = ${value}.`;
      } else if (fn === 'factorial') {
        const child = internal.kids[0] ?? 1;
        value = internal.n * child;
        how = `${internal.n} × ${meta.name}(${internal.n - 1}) = ${internal.n} × ${child} = ${value}.`;
      } else {
        const child = internal.kids[0] ?? 0;
        value = internal.n + child;
        how = `${internal.n} + ${meta.name}(${internal.n - 1}) = ${internal.n} + ${child} = ${value}.`;
      }

      // Show the finished frame with its value, then remove it from the stack.
      const shown: CallFrame[] = frames.map((f, i) =>
        i === frames.length - 1 ? { ...f, state: 'done', result: value } : { ...f },
      );
      steps.push({
        frames: shown,
        caption: `${meta.name}(${internal.n}) returns ${value}. ${how}`,
        calls,
        currentId: internal.id,
        line: 'return',
        result: value,
      });
      frames.pop();

      const parent = internalStack[internalStack.length - 1];
      if (parent) parent.kids.push(value);
      else finalResult = value;
    }
  }

  steps.push({
    frames: [],
    caption: `Finished. ${meta.name}(${rootN}) = ${finalResult}, computed with ${calls} call${calls === 1 ? '' : 's'} in total.`,
    calls,
    currentId: null,
    line: 'done',
    result: finalResult,
  });

  return { steps, calls, result: finalResult };
}

/* ------------------------------------------------------------------ */
/* Fibonacci recursion tree                                            */
/* ------------------------------------------------------------------ */

interface TreeNode {
  id: number;
  n: number;
  order: number;
  depth: number;
  x: number;
  y: number;
  children: TreeNode[];
}

interface FibTree {
  nodes: TreeNode[];
  width: number;
  height: number;
}

const LEAF_GAP = 26;

function buildFibTree(n: number): FibTree {
  let nextOrder = 0;
  let nextId = 1;
  let leafX = 0;
  const all: TreeNode[] = [];

  const build = (value: number, depth: number): TreeNode => {
    const node: TreeNode = {
      id: nextId++,
      n: value,
      order: nextOrder++,
      depth,
      x: 0,
      y: 28 + depth * 38,
      children: [],
    };
    all.push(node);
    if (value > 1) {
      const left = build(value - 1, depth + 1);
      const right = build(value - 2, depth + 1);
      node.children.push(left, right);
      node.x = (left.x + right.x) / 2;
    } else {
      leafX += 1;
      node.x = leafX * LEAF_GAP + 10;
    }
    return node;
  };

  build(n, 0);
  const maxDepth = all.reduce((max, node) => Math.max(max, node.depth), 0);
  return {
    nodes: all,
    width: leafX * LEAF_GAP + 40,
    height: 46 + maxDepth * 38,
  };
}

/* ------------------------------------------------------------------ */
/* Dynamic programming trace                                           */
/* ------------------------------------------------------------------ */

type DpMode = 'stairs' | 'grid';
type Cell = [number, number];

interface StairsStep {
  values: (number | null)[];
  current: number | null;
  reads: number[];
  caption: string;
  ops: number;
  done: boolean;
}

interface GridStep {
  values: (number | null)[][];
  current: Cell | null;
  reads: Cell[];
  caption: string;
  ops: number;
  done: boolean;
}

function buildStairsSteps(n: number): StairsStep[] {
  const steps: StairsStep[] = [];
  let ops = 0;
  const values: (number | null)[] = Array.from({ length: n + 1 }, () => null);

  values[0] = 1;
  ops += 1;
  steps.push({
    values: [...values],
    current: 0,
    reads: [],
    caption: 'Base case: dp[0] = 1. There is one way to be at the bottom: take no steps at all.',
    ops,
    done: false,
  });

  values[1] = 1;
  ops += 1;
  steps.push({
    values: [...values],
    current: 1,
    reads: [],
    caption: 'Base case: dp[1] = 1. From step 1 there is exactly one way to finish: one single step.',
    ops,
    done: false,
  });

  for (let i = 2; i <= n; i++) {
    const a = values[i - 1] ?? 0;
    const b = values[i - 2] ?? 0;
    values[i] = a + b;
    ops += 1;
    steps.push({
      values: [...values],
      current: i,
      reads: [i - 1, i - 2],
      caption: `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${a} + ${b} = ${a + b}. The last move is either 1 step or 2 steps.`,
      ops,
      done: false,
    });
  }

  steps.push({
    values: [...values],
    current: n,
    reads: [],
    caption: `Answer: dp[${n}] = ${values[n]}. Each cell was computed once, giving ${ops} operations instead of exploring an exponential number of paths.`,
    ops,
    done: true,
  });
  return steps;
}

function naiveStairsCalls(n: number): number {
  if (n <= 1) return 1;
  return 1 + naiveStairsCalls(n - 1) + naiveStairsCalls(n - 2);
}

function buildGridSteps(rows: number, cols: number): GridStep[] {
  const steps: GridStep[] = [];
  let ops = 0;
  const values: (number | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => null),
  );

  for (let r = 0; r < rows; r++) {
    const row = values[r];
    if (!row) continue;
    for (let c = 0; c < cols; c++) {
      if (r === 0 || c === 0) {
        row[c] = 1;
        ops += 1;
        steps.push({
          values: values.map((rw) => [...rw]),
          current: [r, c],
          reads: [],
          caption: `dp[${r}][${c}] = 1. On the first row or first column there is only one path: all rights, or all downs.`,
          ops,
          done: false,
        });
      } else {
        const above = values[r - 1]?.[c] ?? 0;
        const left = values[r]?.[c - 1] ?? 0;
        row[c] = above + left;
        ops += 1;
        steps.push({
          values: values.map((rw) => [...rw]),
          current: [r, c],
          reads: [
            [r - 1, c],
            [r, c - 1],
          ],
          caption: `dp[${r}][${c}] = dp[${r - 1}][${c}] + dp[${r}][${c - 1}] = ${above} + ${left} = ${above + left}. A path arrives either from above or from the left.`,
          ops,
          done: false,
        });
      }
    }
  }

  const answer = values[rows - 1]?.[cols - 1] ?? 0;
  steps.push({
    values: values.map((rw) => [...rw]),
    current: [rows - 1, cols - 1],
    reads: [],
    caption: `Answer: dp[${rows - 1}][${cols - 1}] = ${answer}. The table has ${rows * cols} cells and each one was filled once.`,
    ops,
    done: true,
  });
  return steps;
}

function naiveGridCalls(rows: number, cols: number): number {
  if (rows <= 1 || cols <= 1) return 1;
  return 1 + naiveGridCalls(rows - 1, cols) + naiveGridCalls(rows, cols - 1);
}

/* ------------------------------------------------------------------ */
/* Shared controls                                                     */
/* ------------------------------------------------------------------ */

function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}): JSX.Element {
  return (
    <div role="group" aria-label={label} className="inline-flex flex-wrap rounded-xl border border-white/10 bg-ink-900/70 p-1">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={value === opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
            value === opt.value
              ? 'bg-cyan-400 text-ink-950 shadow-[0_0_18px_-4px_rgba(55,226,240,0.6)]'
              : 'text-mist-300 hover:bg-white/5 hover:text-mist-100',
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}): JSX.Element {
  return (
    <label className="flex items-center gap-2 text-xs text-mist-300">
      <span className="font-medium uppercase tracking-wider text-mist-400">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-white/10 bg-ink-900 px-2.5 py-1.5 text-xs font-medium text-mist-100 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-cyan-400/70"
      >
        {children}
      </select>
    </label>
  );
}

function PlaybackBar({
  playing,
  atEnd,
  onTogglePlay,
  onStep,
  onReset,
  status,
}: {
  playing: boolean;
  atEnd: boolean;
  onTogglePlay: () => void;
  onStep: () => void;
  onReset: () => void;
  status: string;
}): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onTogglePlay}
        className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-ink-950 shadow-[0_0_24px_-6px_rgba(55,226,240,0.7)] transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 active:scale-95"
      >
        {playing ? (
          <>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <rect x="1" y="1" width="3.5" height="10" rx="1" fill="currentColor" />
              <rect x="7.5" y="1" width="3.5" height="10" rx="1" fill="currentColor" />
            </svg>
            Pause
          </>
        ) : (
          <>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2 1.2v9.6a.6.6 0 0 0 .92.5l7.6-4.8a.6.6 0 0 0 0-1L2.92.7A.6.6 0 0 0 2 1.2Z" fill="currentColor" />
            </svg>
            {atEnd ? 'Replay' : 'Play'}
          </>
        )}
      </button>
      <button
        type="button"
        onClick={onStep}
        disabled={atEnd}
        className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-mist-100 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Step
      </button>
      <button
        type="button"
        onClick={onReset}
        className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-mist-100 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
      >
        Reset
      </button>
      <span className="ml-auto font-mono text-xs text-mist-400">{status}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stack frame card                                                    */
/* ------------------------------------------------------------------ */

function FrameCard({
  frame,
  fnName,
  isCurrent,
  order,
}: {
  frame: CallFrame;
  fnName: string;
  isCurrent: boolean;
  order: number;
}): JSX.Element {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 font-mono text-sm transition-all duration-300',
        isCurrent && frame.state === 'waiting' && 'border-cyan-400/70 bg-cyan-400/10 text-cyan-200 shadow-[0_0_24px_-8px_rgba(55,226,240,0.8)]',
        isCurrent && frame.state === 'done' && 'border-lime-400/70 bg-lime-400/10 text-lime-200 shadow-[0_0_24px_-8px_rgba(182,240,60,0.8)]',
        !isCurrent && frame.state === 'done' && 'border-lime-400/25 bg-lime-400/5 text-lime-300/80',
        !isCurrent && frame.state === 'waiting' && 'border-white/10 bg-ink-800/80 text-mist-300',
      )}
    >
      <span className="flex items-center gap-2">
        <span className="text-2xs text-mist-500">{order}</span>
        <span>
          {fnName}(<span className="font-bold">{frame.n}</span>)
        </span>
      </span>
      {frame.state === 'done' ? (
        <span className="font-semibold">→ {frame.result}</span>
      ) : (
        <span className="text-2xs uppercase tracking-wider text-mist-500">waiting…</span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Call stack tab                                                      */
/* ------------------------------------------------------------------ */

function CallStackTab(): JSX.Element {
  const [fn, setFn] = useState<FnKind>('factorial');
  const [n, setN] = useState<number>(FN_META.factorial.defaultN);
  const [index, setIndex] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(700);
  const treeScrollRef = useRef<HTMLDivElement | null>(null);

  const meta = FN_META[fn];
  const trace = useMemo(() => buildStackTrace(fn, n), [fn, n]);
  const tree = useMemo(() => (fn === 'fibonacci' ? buildFibTree(n) : null), [fn, n]);
  const safeIndex = Math.min(index, trace.steps.length - 1);
  const step = trace.steps[safeIndex] ?? trace.steps[0]!;
  const atEnd = safeIndex >= trace.steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (atEnd) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setIndex((i) => Math.min(i + 1, trace.steps.length - 1));
    }, speed);
    return () => window.clearTimeout(id);
  }, [playing, safeIndex, atEnd, speed, trace.steps.length]);

  useEffect(() => {
    if (!tree) return;
    const el = treeScrollRef.current;
    if (!el) return;
    const order = Math.max(0, step.calls - 1);
    const node = tree.nodes.find((nd) => nd.order === order);
    if (!node) return;
    el.scrollTo({ left: Math.max(0, node.x - el.clientWidth / 2), behavior: 'smooth' });
  }, [tree, step.calls]);

  const changeFn = (next: FnKind): void => {
    setFn(next);
    setN(FN_META[next].defaultN);
    setIndex(0);
    setPlaying(false);
  };

  const changeN = (next: number): void => {
    setN(next);
    setIndex(0);
    setPlaying(false);
  };

  const currentOrder = tree && step.calls > 0 ? step.calls - 1 : -1;
  const dpStepsForFib = Math.max(1, n);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <Segmented
          label="Recursive function"
          value={fn}
          onChange={changeFn}
          options={[
            { value: 'factorial', label: 'factorial' },
            { value: 'fibonacci', label: 'fibonacci' },
            { value: 'sumTo', label: 'sumTo' },
          ]}
        />
        <SelectField label="n" value={String(n)} onChange={(v) => changeN(Number(v))}>
          {Array.from({ length: meta.maxN - meta.minN + 1 }, (_, i) => meta.minN + i).map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </SelectField>
        <SelectField label="Speed" value={String(speed)} onChange={(v) => setSpeed(Number(v))}>
          <option value="1100">Slow</option>
          <option value="700">Normal</option>
          <option value="220">Fast</option>
        </SelectField>
      </div>

      <PlaybackBar
        playing={playing}
        atEnd={atEnd}
        onTogglePlay={() => {
          if (atEnd) setIndex(0);
          setPlaying((p) => !p);
        }}
        onStep={() => {
          setPlaying(false);
          setIndex((i) => Math.min(i + 1, trace.steps.length - 1));
        }}
        onReset={() => {
          setPlaying(false);
          setIndex(0);
        }}
        status={`step ${safeIndex + 1} / ${trace.steps.length}`}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-4">
          {/* Caption + result */}
          <div className="rounded-2xl border border-white/10 bg-ink-850/80 p-4">
            <p aria-live="polite" className="min-h-[3rem] text-sm leading-relaxed text-mist-100">
              {step.caption}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-mist-300">
                Calls made <span className="font-mono font-bold text-cyan-300">{step.calls}</span>
              </span>
              {step.result !== undefined && (
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono font-semibold',
                    step.line === 'done'
                      ? 'border-lime-400/40 bg-lime-400/10 text-lime-300'
                      : 'border-amber-400/30 bg-amber-400/10 text-amber-300',
                  )}
                >
                  {step.line === 'done' ? 'Result' : 'Returned value'}: {step.result}
                </span>
              )}
              {fn === 'fibonacci' && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/30 bg-violet-400/10 px-2.5 py-1 text-violet-300">
                  DP would need only <span className="font-mono font-bold">{dpStepsForFib}</span> steps
                </span>
              )}
            </div>
          </div>

          {/* Stack frames */}
          <div className="rounded-2xl border border-white/10 bg-ink-850/80 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-mist-100">Call stack</h3>
              <span className="text-2xs uppercase tracking-wider text-mist-500">top of stack ↑</span>
            </div>
            {step.frames.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 bg-ink-900/50 px-4 py-8 text-center">
                <p className="font-mono text-sm text-lime-300">
                  {meta.name}({n}) = {trace.result}
                </p>
                <p className="mt-2 text-xs text-mist-400">The stack is empty: every call has returned.</p>
              </div>
            ) : (
              <div className="flex flex-col-reverse gap-2">
                {step.frames.map((frame, i) => (
                  <FrameCard
                    key={frame.id}
                    frame={frame}
                    fnName={meta.name}
                    isCurrent={step.currentId === frame.id}
                    order={i + 1}
                  />
                ))}
              </div>
            )}
            <p className="mt-3 text-xs leading-relaxed text-mist-400">
              Each frame is one active call. It keeps its own argument {meta.name === 'fibonacci' ? 'and partial sums' : 'and waits'}
              until the call below it returns. Deep recursion walks this stack until it overflows.
            </p>
          </div>

          {/* Fibonacci recursion tree */}
          {fn === 'fibonacci' && tree && (
            <div className="rounded-2xl border border-white/10 bg-ink-850/80 p-4">
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-mist-100">Recursion tree for fib({n})</h3>
                <span className="font-mono text-xs text-mist-400">
                  {trace.calls} calls · {tree.nodes.length} nodes
                </span>
              </div>
              <p className="mb-3 text-xs leading-relaxed text-mist-400">
                The same subproblem appears again and again: fib(1) alone is computed many times. That repetition is why naive
                recursion is O(2ⁿ). A DP table computes each value once.
              </p>
              <div ref={treeScrollRef} className="overflow-x-auto rounded-xl border border-white/5 bg-ink-950/70 p-2">
                <svg
                  width={Math.max(tree.width, 520)}
                  height={tree.height}
                  viewBox={`0 0 ${Math.max(tree.width, 520)} ${tree.height}`}
                  role="img"
                  aria-label={`Recursion tree for fib(${n}) with ${tree.nodes.length} nodes; ${step.calls} visited so far.`}
                  className="block"
                >
                  {tree.nodes.map((node) => {
                    const parentX = node.x;
                    const parentY = node.y;
                    return node.children.map((child) => (
                      <line
                        key={`${node.id}-${child.id}`}
                        x1={parentX}
                        y1={parentY}
                        x2={child.x}
                        y2={child.y}
                        stroke={child.order < step.calls ? 'rgba(163,230,53,0.35)' : 'rgb(var(--c-lab-line) / 0.18)'}
                        strokeWidth={1.5}
                        className="transition-colors duration-300"
                      />
                    ));
                  })}
                  {tree.nodes.map((node) => {
                    const visited = node.order < step.calls;
                    const isCurrent = node.order === currentOrder;
                    return (
                      <g key={node.id}>
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={isCurrent ? 11 : 9.5}
                          fill={isCurrent ? '#22d3ee' : visited ? '#a3e635' : '#111622'}
                          stroke={isCurrent ? '#7deef8' : visited ? '#d3fa7a' : 'rgb(var(--c-lab-line) / 0.3)'}
                          strokeWidth={isCurrent ? 2 : 1}
                          className="transition-colors duration-200"
                        />
                        <text
                          x={node.x}
                          y={node.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize="9"
                          fontWeight="700"
                          fill={isCurrent || visited ? '#07090f' : '#687389'}
                          className="pointer-events-none font-mono"
                        >
                          {node.n}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* Side panel */}
        <aside className="min-w-0 space-y-4">
          <section className="rounded-2xl border border-white/10 bg-ink-850/80 p-4">
            <h3 className="font-display text-sm font-semibold text-mist-100">The recursive function</h3>
            <pre className="mt-3 overflow-x-auto rounded-xl border border-white/5 bg-ink-950/80 p-3 font-mono text-xs leading-relaxed">
              <div className="text-mist-500">
                int {meta.name}(int n) {'{'}
              </div>
              <div
                className={cn(
                  'rounded px-1.5 py-0.5 transition-colors',
                  step.line === 'base' && 'bg-amber-400/20 text-amber-200',
                )}
              >
                <span className="text-mist-500">  </span>
                {meta.baseLine}
              </div>
              <div
                className={cn(
                  'rounded px-1.5 py-0.5 transition-colors',
                  (step.line === 'call' || step.line === 'return') && 'bg-cyan-400/15 text-cyan-200',
                )}
              >
                <span className="text-mist-500">  </span>
                {meta.stepLine}
              </div>
              <div className="text-mist-500">{'}'}</div>
            </pre>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-mist-300">
              <li>
                <span className="font-semibold text-amber-300">Base case:</span> {meta.baseNote} Without it, the calls never stop.
              </li>
              <li>
                <span className="font-semibold text-cyan-300">Recursive case:</span> the function calls itself with a smaller
                input, then combines the returned values.
              </li>
              <li>
                <span className="font-semibold text-mist-100">Return order:</span> the most recent call returns first. Results
                flow back up the stack, one frame at a time.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-white/10 bg-ink-850/80 p-4">
            <h3 className="font-display text-sm font-semibold text-mist-100">Cost of this run</h3>
            <div className="mt-3 grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="font-mono text-lg font-bold text-cyan-300">{trace.calls}</p>
                <p className="text-2xs uppercase tracking-wider text-mist-500">total calls</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="font-mono text-lg font-bold text-lime-300">
                  {fn === 'fibonacci' ? Math.max(1, n) : n}
                </p>
                <p className="text-2xs uppercase tracking-wider text-mist-500">DP steps needed</p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-mist-400">
              {fn === 'factorial' && 'One call per value: O(n) time and O(n) stack space. Iteration uses O(1) space.'}
              {fn === 'sumTo' && 'One call per value: O(n) time and O(n) stack space. An iterative loop is O(1) space.'}
              {fn === 'fibonacci' &&
                'Each call branches into two, so the work grows exponentially: O(2ⁿ) time. The recursion tree shows the repeated subproblems that dynamic programming removes.'}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dynamic programming tab                                             */
/* ------------------------------------------------------------------ */

function CellBox({
  label,
  value,
  state,
}: {
  label: string;
  value: number | null;
  state: 'idle' | 'read' | 'current' | 'done' | 'filled';
}): JSX.Element {
  return (
    <div
      className={cn(
        'flex min-h-[64px] flex-col items-center justify-center rounded-xl border px-2 py-1.5 transition-all duration-300',
        state === 'idle' && 'border-dashed border-white/10 bg-ink-900/50 text-mist-600',
        state === 'filled' && 'border-lime-400/25 bg-lime-400/5 text-lime-200',
        state === 'read' && 'border-amber-400/60 bg-amber-400/10 text-amber-200',
        state === 'current' && 'border-cyan-400/80 bg-cyan-400/15 text-cyan-100 shadow-[0_0_24px_-8px_rgba(55,226,240,0.9)]',
        state === 'done' && 'border-lime-400/80 bg-lime-400/15 text-lime-100 shadow-[0_0_24px_-8px_rgba(182,240,60,0.9)]',
      )}
    >
      <span className="font-mono text-2xs text-mist-500">{label}</span>
      <span className="font-mono text-base font-bold">{value === null ? '·' : value}</span>
    </div>
  );
}

function DynamicProgrammingTab(): JSX.Element {
  const [mode, setMode] = useState<DpMode>('stairs');
  const [stairsN, setStairsN] = useState<number>(6);
  const [rows, setRows] = useState<number>(4);
  const [cols, setCols] = useState<number>(4);
  const [index, setIndex] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(700);

  const stairsSteps = useMemo(() => buildStairsSteps(stairsN), [stairsN]);
  const gridSteps = useMemo(() => buildGridSteps(rows, cols), [rows, cols]);
  const steps = mode === 'stairs' ? stairsSteps : gridSteps;
  const safeIndex = Math.min(index, steps.length - 1);
  const atEnd = safeIndex >= steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (atEnd) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setIndex((i) => Math.min(i + 1, steps.length - 1));
    }, speed);
    return () => window.clearTimeout(id);
  }, [playing, safeIndex, atEnd, speed, steps.length]);

  useEffect(() => {
    setIndex(0);
    setPlaying(false);
  }, [mode, stairsN, rows, cols]);

  const stairsStep = stairsSteps[Math.min(safeIndex, stairsSteps.length - 1)] ?? stairsSteps[0]!;
  const gridStep = gridSteps[Math.min(safeIndex, gridSteps.length - 1)] ?? gridSteps[0]!;
  const caption = mode === 'stairs' ? stairsStep.caption : gridStep.caption;
  const ops = mode === 'stairs' ? stairsStep.ops : gridStep.ops;

  const naiveCalls = mode === 'stairs' ? naiveStairsCalls(stairsN) : naiveGridCalls(rows, cols);
  const dpCells = mode === 'stairs' ? stairsN + 1 : rows * cols;
  const resultValue = mode === 'stairs' ? (stairsStep.values[stairsN] ?? null) : (gridStep.values[rows - 1]?.[cols - 1] ?? null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <Segmented
          label="Problem"
          value={mode}
          onChange={(m) => setMode(m)}
          options={[
            { value: 'stairs', label: 'Climbing stairs (1D)' },
            { value: 'grid', label: 'Grid paths (2D)' },
          ]}
        />
        {mode === 'stairs' ? (
          <SelectField label="n" value={String(stairsN)} onChange={(v) => setStairsN(Number(v))}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </SelectField>
        ) : (
          <>
            <SelectField label="Rows" value={String(rows)} onChange={(v) => setRows(Number(v))}>
              {[2, 3, 4, 5, 6].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </SelectField>
            <SelectField label="Cols" value={String(cols)} onChange={(v) => setCols(Number(v))}>
              {[2, 3, 4, 5, 6].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </SelectField>
          </>
        )}
        <SelectField label="Speed" value={String(speed)} onChange={(v) => setSpeed(Number(v))}>
          <option value="1100">Slow</option>
          <option value="700">Normal</option>
          <option value="220">Fast</option>
        </SelectField>
      </div>

      <PlaybackBar
        playing={playing}
        atEnd={atEnd}
        onTogglePlay={() => {
          if (atEnd) setIndex(0);
          setPlaying((p) => !p);
        }}
        onStep={() => {
          setPlaying(false);
          setIndex((i) => Math.min(i + 1, steps.length - 1));
        }}
        onReset={() => {
          setPlaying(false);
          setIndex(0);
        }}
        status={`step ${safeIndex + 1} / ${steps.length}`}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-4">
          <div className="rounded-2xl border border-white/10 bg-ink-850/80 p-4">
            <p aria-live="polite" className="min-h-[3rem] text-sm leading-relaxed text-mist-100">
              {caption}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-2xs text-mist-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" /> writing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> reading
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-lime-400" /> computed
              </span>
              <span className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-mist-300">
                table writes <span className="font-mono font-bold text-cyan-300">{ops}</span>
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-ink-850/80 p-4">
            {mode === 'stairs' ? (
              <div>
                <h3 className="mb-3 font-display text-sm font-semibold text-mist-100">
                  dp[0..{stairsN}]: ways to reach step i
                </h3>
                <div className="flex flex-wrap gap-2">
                  {stairsStep.values.map((value, i) => {
                    const isCurrent = stairsStep.current === i;
                    const isRead = stairsStep.reads.includes(i);
                    const state: 'idle' | 'read' | 'current' | 'done' | 'filled' =
                      isCurrent && stairsStep.done
                        ? 'done'
                        : isCurrent
                          ? 'current'
                          : isRead
                            ? 'read'
                            : value === null
                              ? 'idle'
                              : 'filled';
                    return <CellBox key={i} label={`dp[${i}]`} value={value} state={state} />;
                  })}
                </div>
                <p className="mt-4 font-mono text-xs text-mist-400">
                  dp[i] = dp[i - 1] + dp[i - 2] &nbsp;·&nbsp; dp[0] = 1, dp[1] = 1
                </p>
              </div>
            ) : (
              <div>
                <h3 className="mb-3 font-display text-sm font-semibold text-mist-100">
                  dp[{rows}][{cols}]: paths from the top-left to each cell
                </h3>
                <div
                  className="grid gap-2"
                  style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
                >
                  {gridStep.values.map((row, r) =>
                    row.map((value, c) => {
                      const isCurrent = gridStep.current?.[0] === r && gridStep.current?.[1] === c;
                      const isRead = gridStep.reads.some(([rr, cc]) => rr === r && cc === c);
                      const state: 'idle' | 'read' | 'current' | 'done' | 'filled' =
                        isCurrent && gridStep.done
                          ? 'done'
                          : isCurrent
                            ? 'current'
                            : isRead
                              ? 'read'
                              : value === null
                                ? 'idle'
                                : 'filled';
                      return <CellBox key={`${r}-${c}`} label={`dp[${r}][${c}]`} value={value} state={state} />;
                    }),
                  )}
                </div>
                <p className="mt-4 font-mono text-xs text-mist-400">
                  dp[r][c] = dp[r - 1][c] + dp[r][c - 1] &nbsp;·&nbsp; first row and column are 1
                </p>
              </div>
            )}
          </div>

          {/* Naive vs DP comparison */}
          <div className="rounded-2xl border border-white/10 bg-ink-850/80 p-4">
            <h3 className="font-display text-sm font-semibold text-mist-100">Naive recursion vs dynamic programming</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-rose-400/25 bg-rose-400/5 p-3">
                <p className="text-2xs font-semibold uppercase tracking-wider text-rose-300">Plain recursion</p>
                <p className="mt-1 font-mono text-2xl font-bold text-rose-300">{naiveCalls.toLocaleString()}</p>
                <p className="text-xs text-mist-400">function calls for this input</p>
              </div>
              <div className="rounded-xl border border-lime-400/25 bg-lime-400/5 p-3">
                <p className="text-2xs font-semibold uppercase tracking-wider text-lime-300">DP table</p>
                <p className="mt-1 font-mono text-2xl font-bold text-lime-300">{dpCells.toLocaleString()}</p>
                <p className="text-xs text-mist-400">cells filled, each exactly once</p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-mist-400">
              Same answer{resultValue !== null ? ` (${resultValue})` : ''}, far less work. Plain recursion re-solves the same
              subproblem many times; the DP table stores each answer and reuses it.
            </p>
          </div>
        </div>

        <aside className="min-w-0 space-y-4">
          <section className="rounded-2xl border border-white/10 bg-ink-850/80 p-4">
            <h3 className="font-display text-sm font-semibold text-mist-100">How to think about it</h3>
            <div className="mt-3 space-y-3 text-xs leading-relaxed text-mist-300">
              <div>
                <p className="font-semibold text-cyan-300">1. Define the state</p>
                <p className="mt-0.5">
                  {mode === 'stairs'
                    ? 'dp[i] = the number of distinct ways to reach step i.'
                    : 'dp[r][c] = the number of paths from the top-left cell to cell (r, c).'}
                </p>
              </div>
              <div>
                <p className="font-semibold text-amber-300">2. Write the recurrence</p>
                <p className="mt-0.5">
                  {mode === 'stairs'
                    ? 'The last move is either 1 step from i - 1 or 2 steps from i - 2. Those cases are disjoint, so add them.'
                    : 'The last move into (r, c) comes from above (r - 1, c) or from the left (r, c - 1). Those cases are disjoint, so add them.'}
                </p>
              </div>
              <div>
                <p className="font-semibold text-lime-300">3. Find the base cases</p>
                <p className="mt-0.5">
                  {mode === 'stairs'
                    ? 'dp[0] = 1 (do nothing) and dp[1] = 1 (one single step).'
                    : 'Every cell on the top row or left column has exactly one path.'}
                </p>
              </div>
              <div>
                <p className="font-semibold text-mist-100">4. Fill in dependency order</p>
                <p className="mt-0.5">
                  {mode === 'stairs'
                    ? 'dp[i] reads only earlier cells, so a loop from 2 to n is enough.'
                    : 'dp[r][c] reads cells above and to the left, so fill row by row, left to right.'}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-ink-850/80 p-4">
            <h3 className="font-display text-sm font-semibold text-mist-100">Memoisation vs tabulation</h3>
            <ul className="mt-2 space-y-2 text-xs leading-relaxed text-mist-300">
              <li>
                <span className="font-semibold text-cyan-300">Top-down (memoisation):</span> write the recursion, then cache each
                result the first time you compute it. Reads like the recurrence.
              </li>
              <li>
                <span className="font-semibold text-lime-300">Bottom-up (tabulation):</span> fill a table in dependency order.
                No recursion, no stack frames, and often less memory.
              </li>
            </ul>
            <div className="mt-3 grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                <p className="font-mono text-sm font-bold text-mist-100">
                  {mode === 'stairs' ? 'O(n)' : `O(${rows}·${cols})`}
                </p>
                <p className="text-2xs uppercase tracking-wider text-mist-500">time</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                <p className="font-mono text-sm font-bold text-mist-100">
                  {mode === 'stairs' ? 'O(n) → O(1)' : `O(${rows}·${cols})`}
                </p>
                <p className="text-2xs uppercase tracking-wider text-mist-500">space</p>
              </div>
            </div>
            {mode === 'stairs' && (
              <p className="mt-2 text-xs leading-relaxed text-mist-400">
                The stairs table only ever reads the previous two cells, so two variables replace the whole array: O(1) space.
              </p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export function RecursionLab(): JSX.Element {
  const [tab, setTab] = useState<Tab>('stack');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Recursion lab mode"
          value={tab}
          onChange={(t) => setTab(t)}
          options={[
            { value: 'stack', label: 'Call stack' },
            { value: 'dp', label: 'Dynamic programming' },
          ]}
        />
        <p className="text-xs text-mist-400">
          {tab === 'stack'
            ? 'Step through calls and returns. Watch the stack grow, unwind, and repeat work.'
            : 'Watch a table replace repeated work. Same answer, far fewer operations.'}
        </p>
      </div>

      {tab === 'stack' ? <CallStackTab /> : <DynamicProgrammingTab />}
    </div>
  );
}
