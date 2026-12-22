import { useEffect, useMemo, useState } from 'react';
import type { JSX, ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  Binary,
  MoveHorizontal,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  StepForward,
} from 'lucide-react';
import { cn } from '../../lib/utils';

/* ================================================================== */
/* Pure step generators (no React), also used by the verification     */
/* harness. Each step describes the state AFTER the named action.      */
/* ================================================================== */

export type BinarySearchAction = 'init' | 'probe' | 'found' | 'go-right' | 'go-left' | 'not-found';

export interface BinarySearchStep {
  low: number;
  high: number;
  mid: number | null;
  action: BinarySearchAction;
  caption: string;
}

export function buildBinarySearchSteps(arr: number[], target: number): BinarySearchStep[] {
  const steps: BinarySearchStep[] = [];
  if (arr.length === 0) {
    steps.push({ low: 0, high: -1, mid: null, action: 'not-found', caption: 'The array is empty, so the target cannot be found.' });
    return steps;
  }
  let low = 0;
  let high = arr.length - 1;
  let probes = 0;
  steps.push({
    low,
    high,
    mid: null,
    action: 'init',
    caption: `We are looking for ${target} in the sorted range [0, ${high}]. Invariant: if the target is in the array at all, it is inside [low, high].`,
  });
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const value = arr[mid] as number;
    probes += 1;
    steps.push({ low, high, mid, action: 'probe', caption: `Probe the middle: a[${mid}] = ${value}. (Probe ${probes}.)` });
    if (value === target) {
      steps.push({ low, high, mid, action: 'found', caption: `${value} equals the target. Found at index ${mid} after ${probes} probe${probes === 1 ? '' : 's'}.` });
      return steps;
    }
    if (value < target) {
      const nextLow = mid + 1;
      steps.push({
        low: nextLow,
        high,
        mid,
        action: 'go-right',
        caption: `a[${mid}] = ${value} is less than ${target}. Everything at or left of index ${mid} is too small, so low moves to ${nextLow}.`,
      });
      low = nextLow;
    } else {
      const nextHigh = mid - 1;
      steps.push({
        low,
        high: nextHigh,
        mid,
        action: 'go-left',
        caption: `a[${mid}] = ${value} is greater than ${target}. Everything at or right of index ${mid} is too large, so high moves to ${nextHigh}.`,
      });
      high = nextHigh;
    }
  }
  steps.push({
    low,
    high,
    mid: null,
    action: 'not-found',
    caption: `low (${low}) is now greater than high (${high}). The range is empty, so ${target} is not in the array.`,
  });
  return steps;
}

export type TwoPointerAction = 'init' | 'compare' | 'move-left' | 'move-right' | 'found' | 'none';

export interface TwoPointerStep {
  left: number;
  right: number;
  sum: number | null;
  action: TwoPointerAction;
  caption: string;
  found?: [number, number];
}

export function buildTwoPointerSteps(arr: number[], target: number): TwoPointerStep[] {
  const steps: TwoPointerStep[] = [];
  let left = 0;
  let right = arr.length - 1;
  if (arr.length < 2) {
    steps.push({ left, right, sum: null, action: 'none', caption: 'With fewer than two numbers there is no pair to check.' });
    return steps;
  }
  steps.push({
    left,
    right,
    sum: null,
    action: 'init',
    caption: `Start with left at index 0 (value ${arr[0]}) and right at index ${right} (value ${arr[right]}). The array is sorted, so the smallest value is on the left and the largest on the right.`,
  });
  while (left < right) {
    const l = arr[left] as number;
    const r = arr[right] as number;
    const sum = l + r;
    steps.push({
      left,
      right,
      sum,
      action: 'compare',
      caption: `a[left] + a[right] = ${l} + ${r} = ${sum}. Compare it with the target, ${target}.`,
    });
    if (sum === target) {
      steps.push({
        left,
        right,
        sum,
        action: 'found',
        found: [left, right],
        caption: `${sum} equals the target, so indices ${left} and ${right} (values ${l} and ${r}) form a pair.`,
      });
      return steps;
    }
    if (sum < target) {
      const next = left + 1;
      steps.push({
        left: next,
        right,
        sum,
        action: 'move-left',
        caption: `${sum} is too small. For every j <= right, a[left] + a[j] <= ${l} + ${r} < ${target}, so no pair can use a[${left}]. Move left to ${next}.`,
      });
      left = next;
    } else {
      const next = right - 1;
      steps.push({
        left,
        right: next,
        sum,
        action: 'move-right',
        caption: `${sum} is too large. For every i >= left, a[i] + a[right] >= ${l} + ${r} > ${target}, so no pair can use a[${right}]. Move right to ${next}.`,
      });
      right = next;
    }
  }
  steps.push({
    left,
    right,
    sum: null,
    action: 'none',
    caption: `The pointers meet (left = ${left}, right = ${right}). No pair of values adds up to ${target}.`,
  });
  return steps;
}

export type WindowAction = 'init' | 'add' | 'shrink' | 'done';

export interface WindowStep {
  left: number;
  right: number;
  window: string;
  bestLen: number;
  bestRange: [number, number] | null;
  action: WindowAction;
  caption: string;
}

export function buildSlidingWindowSteps(text: string): WindowStep[] {
  const s = Array.from(text);
  const n = s.length;
  const steps: WindowStep[] = [];
  if (n === 0) {
    steps.push({ left: 0, right: -1, window: '', bestLen: 0, bestRange: null, action: 'done', caption: 'The string is empty, so the longest substring without repeating characters has length 0.' });
    return steps;
  }
  let left = 0;
  let bestLen = 0;
  let bestRange: [number, number] | null = null;
  const inWindow = new Set<string>();
  steps.push({
    left: 0,
    right: -1,
    window: '',
    bestLen: 0,
    bestRange: null,
    action: 'init',
    caption: 'Start with an empty window just before index 0. The right edge expands the window; the left edge shrinks it when a character would repeat.',
  });
  for (let right = 0; right < n; right++) {
    const ch = s[right] as string;
    while (inWindow.has(ch)) {
      const out = s[left] as string;
      inWindow.delete(out);
      left += 1;
      steps.push({
        left,
        right,
        window: s.slice(left, right).join(''),
        bestLen,
        bestRange,
        action: 'shrink',
        caption: `'${ch}' at index ${right} is already in the window. Drop '${out}' at index ${left - 1} from the left so left becomes ${left}.`,
      });
    }
    inWindow.add(ch);
    const len = right - left + 1;
    const improved = len > bestLen;
    if (improved) {
      bestLen = len;
      bestRange = [left, right];
    }
    const windowText = s.slice(left, right + 1).join('');
    steps.push({
      left,
      right,
      window: windowText,
      bestLen,
      bestRange,
      action: 'add',
      caption: `Add '${ch}' at index ${right}. Window = "${windowText}" (length ${len}). ${improved ? `New best: ${bestLen}.` : `Best stays ${bestLen}.`}`,
    });
  }
  const bestText = bestRange ? s.slice(bestRange[0], bestRange[1] + 1).join('') : '';
  steps.push({
    left,
    right: n - 1,
    window: s.slice(left, n).join(''),
    bestLen,
    bestRange,
    action: 'done',
    caption: `Finished. The longest substring without repeating characters has length ${bestLen}: "${bestText}".`,
  });
  return steps;
}

/* ================================================================== */
/* Shared UI pieces                                                    */
/* ================================================================== */

const SPEEDS = [0.5, 1, 2] as const;

function useStepPlayer(count: number, stepMs: number, resetKey: string) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reduced = Boolean(useReducedMotion());

  useEffect(() => {
    setIndex(0);
    setPlaying(false);
  }, [resetKey, count]);

  useEffect(() => {
    if (!playing) return;
    if (index >= count - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setIndex((i) => Math.min(i + 1, count - 1));
    }, stepMs);
    return () => window.clearTimeout(timer);
  }, [playing, index, count, stepMs]);

  const safeIndex = Math.min(index, Math.max(0, count - 1));
  const atEnd = safeIndex >= count - 1;

  return {
    index: safeIndex,
    atEnd,
    playing,
    reduced,
    togglePlay: () => {
      if (playing) {
        setPlaying(false);
      } else {
        if (atEnd) setIndex(0);
        setPlaying(true);
      }
    },
    stepForward: () => {
      setPlaying(false);
      setIndex((i) => Math.min(i + 1, Math.max(0, count - 1)));
    },
    reset: () => {
      setPlaying(false);
      setIndex(0);
    },
  };
}

function PlayerControls({
  playing,
  atEnd,
  index,
  count,
  speed,
  onSpeed,
  onTogglePlay,
  onStep,
  onReset,
  accent = 'cyan',
}: {
  playing: boolean;
  atEnd: boolean;
  index: number;
  count: number;
  speed: number;
  onSpeed: (speed: number) => void;
  onTogglePlay: () => void;
  onStep: () => void;
  onReset: () => void;
  accent?: 'cyan' | 'lime' | 'violet';
}) {
  const playClasses =
    accent === 'lime'
      ? 'border-lime-400/50 bg-lime-400/15 text-lime-200 hover:bg-lime-400/25'
      : accent === 'violet'
        ? 'border-violet-400/50 bg-violet-400/15 text-violet-200 hover:bg-violet-400/25'
        : 'border-cyan-400/50 bg-cyan-400/15 text-cyan-200 hover:bg-cyan-400/25';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onTogglePlay}
        className={cn(
          'inline-flex h-9 items-center gap-2 rounded-lg border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
          playClasses,
        )}
        aria-label={playing ? 'Pause animation' : atEnd ? 'Replay from the start' : 'Play animation'}
      >
        {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
        {playing ? 'Pause' : atEnd ? 'Replay' : 'Play'}
      </button>
      <button
        type="button"
        onClick={onStep}
        disabled={atEnd}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 text-sm font-medium text-mist-200 transition-colors hover:border-white/20 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <StepForward className="h-4 w-4" aria-hidden />
        Step
      </button>
      <button
        type="button"
        onClick={onReset}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 text-sm font-medium text-mist-200 transition-colors hover:border-white/20 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
      >
        <RotateCcw className="h-4 w-4" aria-hidden />
        Reset
      </button>
      <div className="ml-auto flex items-center gap-3">
        <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-ink-900/60 p-1" role="group" aria-label="Animation speed">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSpeed(s)}
              aria-pressed={speed === s}
              className={cn(
                'rounded-md px-2 py-1 font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                speed === s ? 'bg-cyan-400/20 text-cyan-200' : 'text-mist-400 hover:text-mist-100',
              )}
            >
              {s}×
            </button>
          ))}
        </div>
        <span className="font-mono text-xs tabular-nums text-mist-400" aria-live="polite">
          Step {index + 1} / {count}
        </span>
      </div>
    </div>
  );
}

function Caption({ children, tone = 'cyan' }: { children: ReactNode; tone?: 'cyan' | 'lime' | 'amber' | 'violet' | 'rose' }) {
  const toneClass =
    tone === 'lime'
      ? 'border-lime-400/30 bg-lime-400/[0.06]'
      : tone === 'amber'
        ? 'border-amber-400/30 bg-amber-400/[0.06]'
        : tone === 'violet'
          ? 'border-violet-400/30 bg-violet-400/[0.06]'
          : tone === 'rose'
            ? 'border-rose-400/30 bg-rose-400/[0.06]'
            : 'border-cyan-400/25 bg-cyan-400/[0.05]';
  return (
    <div className={cn('min-h-[4.25rem] rounded-xl border px-4 py-3 text-sm leading-relaxed text-mist-100', toneClass)} aria-live="polite">
      {children}
    </div>
  );
}

function Tag({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn('rounded border px-1 py-px font-mono text-[9px] font-semibold uppercase leading-none tracking-wide', className)}>
      {label}
    </span>
  );
}

function LegendDot({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-mist-400">
      <span className={cn('h-2.5 w-2.5 rounded-sm border', className)} aria-hidden />
      {label}
    </span>
  );
}

function Mono({ children }: { children: ReactNode }) {
  return <code className="rounded bg-white/[0.06] px-1 py-0.5 font-mono text-[0.85em] text-cyan-200">{children}</code>;
}

function InsightCard({ title, items, icon }: { title: string; items: ReactNode[]; icon?: ReactNode }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <div className="mb-2 flex items-center gap-2 font-display text-sm font-semibold text-mist-100">
        {icon}
        {title}
      </div>
      <ul className="space-y-1.5 text-sm text-mist-300">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2">
            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan-400" aria-hidden />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-ink-950/80">
      {label ? (
        <div className="flex items-center gap-1.5 border-b border-white/[0.06] px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-mist-500">
          <span className="h-2 w-2 rounded-full bg-rose-400/70" aria-hidden />
          <span className="h-2 w-2 rounded-full bg-amber-400/70" aria-hidden />
          <span className="h-2 w-2 rounded-full bg-lime-400/70" aria-hidden />
          <span className="ml-2">{label}</span>
        </div>
      ) : null}
      <pre className="overflow-x-auto px-4 py-3 font-mono text-xs leading-relaxed text-mist-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function TargetInput({
  id,
  label,
  value,
  onChange,
  min,
  max,
  presets,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  presets?: { label: string; value: number }[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <label htmlFor={id} className="text-xs font-medium uppercase tracking-wider text-mist-400">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="range"
          aria-label={`${label} slider`}
          min={min}
          max={max}
          step={1}
          value={Math.min(max, Math.max(min, value))}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-1.5 w-36 cursor-pointer accent-cyan-400 sm:w-48"
        />
        <input
          id={id}
          type="number"
          value={value}
          min={min}
          max={max}
          onChange={(e) => {
            const next = Number(e.target.value);
            if (Number.isFinite(next)) onChange(Math.min(max, Math.max(min, Math.round(next))));
          }}
          className="h-9 w-20 rounded-lg border border-white/10 bg-ink-900/70 px-2.5 text-center font-mono text-sm text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
        />
      </div>
      {presets && presets.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => onChange(p.value)}
              aria-pressed={value === p.value}
              className={cn(
                'rounded-md border px-2 py-1 font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                value === p.value
                  ? 'border-cyan-400/50 bg-cyan-400/15 text-cyan-200'
                  : 'border-white/10 bg-white/[0.03] text-mist-300 hover:border-white/20 hover:text-mist-100',
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ================================================================== */
/* Panel 1: Binary search                                              */
/* ================================================================== */

const BINARY_ARRAY = [-9, -4, -1, 0, 3, 5, 7, 8, 12, 15, 18, 21, 25, 30, 34];

function BinarySearchPanel() {
  const [target, setTarget] = useState(21);
  const [speed, setSpeed] = useState(1);
  const steps = useMemo(() => buildBinarySearchSteps(BINARY_ARRAY, target), [target]);
  const player = useStepPlayer(steps.length, Math.round(1500 / speed), `binary-${target}`);
  const step = steps[player.index] as BinarySearchStep;
  const probes = useMemo(
    () => steps.slice(0, player.index + 1).filter((s) => s.action === 'probe' || s.action === 'found').length,
    [steps, player.index],
  );
  const remaining = step.low <= step.high ? step.high - step.low + 1 : 0;
  const worstCase = Math.ceil(Math.log2(BINARY_ARRAY.length + 1));

  const captionTone = step.action === 'found' ? 'lime' : step.action === 'not-found' ? 'rose' : 'cyan';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <TargetInput
          id="binary-target"
          label="Target"
          value={target}
          onChange={setTarget}
          min={-10}
          max={35}
          presets={[
            { label: 'First: -9', value: -9 },
            { label: 'Present: 21', value: 21 },
            { label: 'Last: 34', value: 34 },
            { label: 'Missing: 11', value: 11 },
          ]}
        />
      </div>

      <div className="rounded-2xl border border-white/10 bg-ink-900/50 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="text-xs font-medium uppercase tracking-wider text-mist-400">Sorted array · {BINARY_ARRAY.length} elements</span>
          <div className="ml-auto flex flex-wrap items-center gap-3">
            <LegendDot className="border-cyan-400/60 bg-cyan-400/15" label="low" />
            <LegendDot className="border-violet-400/60 bg-violet-400/15" label="high" />
            <LegendDot className="border-amber-400/70 bg-amber-400/20" label="mid" />
            <LegendDot className="border-lime-400/70 bg-lime-400/25" label="found" />
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="flex min-w-max gap-1.5 px-0.5">
            {BINARY_ARRAY.map((value, i) => {
              const isLow = i === step.low && step.low <= step.high + 1;
              const isHigh = i === step.high;
              const isMid = step.mid === i;
              const found = step.action === 'found' && isMid;
              const outOfRange = step.low > step.high ? true : i < step.low || i > step.high;
              return (
                <div key={i} className="flex w-11 shrink-0 flex-col items-center gap-1">
                  <div className="flex h-8 flex-wrap content-end items-end justify-center gap-0.5">
                    {isLow ? <Tag label="low" className="border-cyan-400/50 bg-cyan-400/15 text-cyan-200" /> : null}
                    {isHigh ? <Tag label="high" className="border-violet-400/50 bg-violet-400/15 text-violet-200" /> : null}
                    {isMid ? <Tag label="mid" className="border-amber-400/60 bg-amber-400/20 text-amber-200" /> : null}
                    {found ? <Tag label="✓" className="border-lime-400/60 bg-lime-400/25 text-lime-200" /> : null}
                  </div>
                  <div
                    aria-label={`index ${i}, value ${value}${outOfRange ? ', eliminated' : ''}`}
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-lg border font-mono text-sm tabular-nums',
                      !player.reduced && 'transition-all duration-200',
                      found
                        ? 'border-lime-400 bg-lime-400/25 text-lime-100 shadow-[0_0_18px_-4px_rgba(182,240,60,0.6)]'
                        : isMid
                          ? 'border-amber-400/80 bg-amber-400/20 text-amber-100 shadow-[0_0_18px_-4px_rgba(251,191,36,0.5)]'
                          : outOfRange
                            ? 'border-white/[0.06] bg-ink-900/40 text-mist-600'
                            : 'border-cyan-400/30 bg-cyan-400/[0.08] text-mist-100',
                    )}
                  >
                    {value}
                  </div>
                  <span className={cn('font-mono text-[10px] tabular-nums', outOfRange ? 'text-mist-600' : 'text-mist-500')}>{i}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-mist-500">Search range</div>
            <div className="font-mono text-sm tabular-nums text-cyan-200">[{step.low}, {step.high}]</div>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-mist-500">Candidates left</div>
            <div className="font-mono text-sm tabular-nums text-mist-100">{remaining}</div>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-mist-500">Probes so far</div>
            <div className="font-mono text-sm tabular-nums text-amber-200">{probes}</div>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-mist-500">Worst case (n=15)</div>
            <div className="font-mono text-sm tabular-nums text-violet-200">≈ {worstCase} probes</div>
          </div>
        </div>
      </div>

      <Caption tone={captionTone}>{step.caption}</Caption>

      <PlayerControls
        playing={player.playing}
        atEnd={player.atEnd}
        index={player.index}
        count={steps.length}
        speed={speed}
        onSpeed={setSpeed}
        onTogglePlay={player.togglePlay}
        onStep={player.stepForward}
        onReset={player.reset}
      />

      <div className="grid gap-3 md:grid-cols-2">
        <InsightCard
          title="Why it works"
          items={[
            <>
              The invariant: if the target is anywhere in the array, it is inside <Mono>[low, high]</Mono>.
            </>,
            <>
              Each probe checks the middle value and throws away half of the remaining range: the half that cannot contain the target.
            </>,
            <>
              The range size goes n → n/2 → n/4 → … → 1, so it empties after about <Mono>log₂(n)</Mono> probes. For 15 elements that is at most 4.
            </>,
            <>
              It needs sorted data. On unsorted data, binary search gives wrong answers. Use a linear scan or sort first.
            </>,
          ]}
        />
        <CodeBlock
          label="binary_search.cpp"
          code={`int binarySearch(const std::vector<int>& a, int target) {
    int low = 0;
    int high = static_cast<int>(a.size()) - 1;
    while (low <= high) {                 // <= so a 1-element range is checked
        int mid = low + (high - low) / 2; // avoids overflow
        if (a[mid] == target) return mid;
        if (a[mid] < target)  low  = mid + 1;
        else                  high = mid - 1;
    }
    return -1;                            // range became empty
}`}
        />
      </div>
    </div>
  );
}

/* ================================================================== */
/* Panel 2: Two pointers (pair sum in a sorted array)                  */
/* ================================================================== */

const DEFAULT_TWO_ARRAY = [-8, -3, 1, 2, 4, 7, 10, 12, 15, 19];
const DEFAULT_TWO_TARGET = 13;

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makePairPuzzle(seed: number): { arr: number[]; target: number } {
  const rnd = mulberry32(seed);
  const values = new Set<number>();
  while (values.size < 10) values.add(Math.floor(rnd() * 61) - 20);
  const arr = [...values].sort((a, b) => a - b);
  const sums = new Set<number>();
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) sums.add((arr[i] as number) + (arr[j] as number));
  }
  const i = Math.floor(rnd() * arr.length);
  let j = Math.floor(rnd() * arr.length);
  if (i === j) j = (j + 1) % arr.length;
  let target = (arr[i] as number) + (arr[j] as number);
  if (rnd() < 0.25) {
    for (let attempt = 0; attempt < 40; attempt++) {
      const candidate = Math.floor(rnd() * 81) - 40;
      if (!sums.has(candidate)) {
        target = candidate;
        break;
      }
    }
  }
  return { arr, target };
}

function TwoPointerPanel() {
  const [puzzle, setPuzzle] = useState(() => ({ arr: DEFAULT_TWO_ARRAY, target: DEFAULT_TWO_TARGET }));
  const [seed, setSeed] = useState(7);
  const [speed, setSpeed] = useState(1);
  const { arr, target } = puzzle;
  const steps = useMemo(() => buildTwoPointerSteps(arr, target), [arr, target]);
  const player = useStepPlayer(steps.length, Math.round(1500 / speed), `two-${seed}-${arr.join(',')}-${target}`);
  const step = steps[player.index] as TwoPointerStep;
  const sum = step.sum;
  const relation = sum === null ? null : sum === target ? 'equal' : sum < target ? 'small' : 'large';

  const tone = step.action === 'found' ? 'lime' : step.action === 'none' ? 'rose' : 'cyan';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <TargetInput
          id="two-pointer-target"
          label="Target sum"
          value={target}
          onChange={(value) => setPuzzle((p) => ({ ...p, target: value }))}
          min={-40}
          max={60}
        />
        <button
          type="button"
          onClick={() => {
            const nextSeed = seed + 1;
            setSeed(nextSeed);
            setPuzzle(makePairPuzzle(nextSeed));
          }}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 text-sm font-medium text-mist-200 transition-colors hover:border-white/20 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
        >
          <Shuffle className="h-4 w-4" aria-hidden />
          New puzzle
        </button>
      </div>

      <div className="rounded-2xl border border-white/10 bg-ink-900/50 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="text-xs font-medium uppercase tracking-wider text-mist-400">Sorted array · find two values that add to {target}</span>
          <div className="ml-auto flex flex-wrap items-center gap-3">
            <LegendDot className="border-cyan-400/60 bg-cyan-400/15" label="left" />
            <LegendDot className="border-lime-400/60 bg-lime-400/15" label="right" />
            <LegendDot className="border-lime-400/70 bg-lime-400/25" label="pair found" />
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="flex min-w-max gap-1.5 px-0.5">
            {arr.map((value, i) => {
              const isLeft = i === step.left && step.action !== 'found';
              const isRight = i === step.right && step.action !== 'found' && step.right !== step.left;
              const found = step.action === 'found' && step.found !== undefined && (i === step.found[0] || i === step.found[1]);
              const outOfRange = step.action === 'none' || step.action === 'found' ? !found : i < step.left || i > step.right;
              return (
                <div key={i} className="flex w-11 shrink-0 flex-col items-center gap-1">
                  <div className="flex h-8 flex-wrap content-end items-center justify-center gap-0.5">
                    {found ? <Tag label="pair" className="border-lime-400/60 bg-lime-400/25 text-lime-200" /> : null}
                    {isLeft ? <Tag label="left" className="border-cyan-400/50 bg-cyan-400/15 text-cyan-200" /> : null}
                    {isRight ? <Tag label="right" className="border-lime-400/50 bg-lime-400/15 text-lime-200" /> : null}
                  </div>
                  <div
                    aria-label={`index ${i}, value ${value}${outOfRange ? ', ruled out' : ''}`}
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-lg border font-mono text-sm tabular-nums',
                      !player.reduced && 'transition-all duration-200',
                      found
                        ? 'border-lime-400 bg-lime-400/25 text-lime-100 shadow-[0_0_18px_-4px_rgba(182,240,60,0.6)]'
                        : isLeft
                          ? 'border-cyan-400 bg-cyan-400/15 text-cyan-100 shadow-[0_0_18px_-4px_rgba(55,226,240,0.5)]'
                          : isRight
                            ? 'border-lime-400 bg-lime-400/15 text-lime-100 shadow-[0_0_18px_-4px_rgba(182,240,60,0.45)]'
                            : outOfRange
                              ? 'border-white/[0.06] bg-ink-900/40 text-mist-600'
                              : 'border-white/10 bg-white/[0.03] text-mist-200',
                    )}
                  >
                    {value}
                  </div>
                  <span className={cn('font-mono text-[10px] tabular-nums', outOfRange ? 'text-mist-600' : 'text-mist-500')}>{i}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2 font-mono text-sm text-mist-200">
            a[left] + a[right] ={' '}
            <span className="text-cyan-200">{arr[step.left] ?? '–'}</span> + <span className="text-lime-200">{arr[step.right] ?? '–'}</span> ={' '}
            <span className="text-mist-50">{sum === null ? '–' : sum}</span>
          </div>
          {relation ? (
            <span
              className={cn(
                'rounded-lg border px-3 py-2 font-mono text-xs',
                relation === 'equal'
                  ? 'border-lime-400/50 bg-lime-400/15 text-lime-200'
                  : relation === 'small'
                    ? 'border-amber-400/40 bg-amber-400/10 text-amber-200'
                    : 'border-violet-400/40 bg-violet-400/10 text-violet-200',
              )}
            >
              {relation === 'equal' ? 'sum == target' : relation === 'small' ? `sum < target → move left right` : 'sum > target → move right left'}
            </span>
          ) : null}
        </div>
      </div>

      <Caption tone={tone}>{step.caption}</Caption>

      <PlayerControls
        playing={player.playing}
        atEnd={player.atEnd}
        index={player.index}
        count={steps.length}
        speed={speed}
        onSpeed={setSpeed}
        onTogglePlay={player.togglePlay}
        onStep={player.stepForward}
        onReset={player.reset}
        accent="lime"
      />

      <div className="grid gap-3 md:grid-cols-2">
        <InsightCard
          title="When to recognise two pointers"
          items={[
            'The array is sorted and you need a pair or triplet with a given sum or difference.',
            'You compare one end with the other: pair sum, container with most water, palindrome check.',
            'You move elements in place: removing duplicates, moving zeroes, partitioning.',
            'Two indices move monotonically. Each step does O(1) work, so the whole scan is O(n).',
          ]}
        />
        <CodeBlock
          label="pair_sum.cpp"
          code={`// Sorted array: does any pair add up to target?
int left = 0, right = n - 1;
while (left < right) {
    int sum = a[left] + a[right];
    if (sum == target) return {left, right};
    if (sum < target)  ++left;   // a[left] is too small to pair with anything <= a[right]
    else               --right;  // a[right] is too large to pair with anything >= a[left]
}
return {-1, -1};                 // O(n) time, O(1) space`}
        />
      </div>
    </div>
  );
}

/* ================================================================== */
/* Panel 3: Sliding window                                             */
/* ================================================================== */

const WINDOW_PRESETS = ['abcabcbb', 'pwwkew', 'bbbbb', 'dvdf'];

function SlidingWindowPanel() {
  const [text, setText] = useState('abcabcbb');
  const [speed, setSpeed] = useState(1);
  const chars = useMemo(() => Array.from(text), [text]);
  const steps = useMemo(() => buildSlidingWindowSteps(text), [text]);
  const player = useStepPlayer(steps.length, Math.round(1600 / speed), `window-${text}`);
  const step = steps[player.index] as WindowStep;

  const bestText = step.bestRange ? chars.slice(step.bestRange[0], step.bestRange[1] + 1).join('') : '';
  const windowChars = Array.from(step.window);

  const tone = step.action === 'done' ? 'lime' : step.action === 'shrink' ? 'amber' : 'cyan';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <label htmlFor="window-text" className="text-xs font-medium uppercase tracking-wider text-mist-400">
          String
        </label>
        <input
          id="window-text"
          type="text"
          value={text}
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => setText(e.target.value.replace(/\s/g, '').slice(0, 26))}
          placeholder="type a string…"
          className="h-9 w-52 rounded-lg border border-white/10 bg-ink-900/70 px-3 font-mono text-sm tracking-wide text-mist-100 placeholder:text-mist-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
        />
        <div className="flex flex-wrap gap-1.5">
          {WINDOW_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setText(preset)}
              aria-pressed={text === preset}
              className={cn(
                'rounded-md border px-2 py-1 font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                text === preset
                  ? 'border-cyan-400/50 bg-cyan-400/15 text-cyan-200'
                  : 'border-white/10 bg-white/[0.03] text-mist-300 hover:border-white/20 hover:text-mist-100',
              )}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-ink-900/50 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="text-xs font-medium uppercase tracking-wider text-mist-400">Longest substring without repeating characters</span>
          <div className="ml-auto flex flex-wrap items-center gap-3">
            <LegendDot className="border-cyan-400/60 bg-cyan-400/15" label="window" />
            <LegendDot className="border-amber-400/60 bg-amber-400/15" label="incoming / shrinking" />
            <LegendDot className="border-lime-400/70 bg-lime-400/25" label="best window" />
          </div>
        </div>

        {chars.length === 0 ? (
          <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-white/10 text-sm text-mist-500">
            Type a string to trace the window.
          </div>
        ) : (
          <div className="overflow-x-auto pb-2">
            <div className="flex min-w-max gap-1.5 px-0.5">
              {chars.map((ch, i) => {
                const done = step.action === 'done';
                const inBest = done && step.bestRange !== null && i >= step.bestRange[0] && i <= step.bestRange[1];
                const inWindow = !done && i >= step.left && i <= step.right;
                const shrinking = step.action === 'shrink' && i === step.right;
                const incoming = (step.action === 'add' || step.action === 'shrink') && i === step.right;
                const showLeft = !done && i === step.left;
                const showRight = !done && i === step.right && step.right >= 0;
                const outside = done ? !inBest : !inWindow && !shrinking;
                return (
                  <div key={i} className="flex w-10 shrink-0 flex-col items-center gap-1">
                    <div className="flex h-8 flex-wrap content-end items-center justify-center gap-0.5">
                      {showLeft ? <Tag label="left" className="border-cyan-400/50 bg-cyan-400/15 text-cyan-200" /> : null}
                      {showRight ? <Tag label="right" className="border-lime-400/50 bg-lime-400/15 text-lime-200" /> : null}
                      {inBest && i === step.bestRange?.[0] ? <Tag label="best" className="border-lime-400/60 bg-lime-400/25 text-lime-200" /> : null}
                    </div>
                    <div
                      aria-label={`index ${i}, character ${ch}${inWindow || inBest ? ', in window' : ''}`}
                      className={cn(
                        'flex h-11 w-10 items-center justify-center rounded-lg border font-mono text-base',
                        !player.reduced && 'transition-all duration-200',
                        inBest
                          ? 'border-lime-400 bg-lime-400/25 text-lime-100 shadow-[0_0_18px_-4px_rgba(182,240,60,0.6)]'
                          : shrinking
                            ? 'border-amber-400/80 bg-amber-400/15 text-amber-100'
                            : inWindow
                              ? incoming
                                ? 'border-amber-400/70 bg-cyan-400/20 text-mist-50 shadow-[0_0_18px_-4px_rgba(251,191,36,0.45)]'
                                : 'border-cyan-400/60 bg-cyan-400/[0.12] text-mist-50'
                              : 'border-white/[0.06] bg-ink-900/40 text-mist-600',
                      )}
                    >
                      {ch}
                    </div>
                    <span className={cn('font-mono text-[10px] tabular-nums', outside ? 'text-mist-600' : 'text-mist-500')}>{i}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
            <div className="mb-1.5 text-[10px] uppercase tracking-wider text-mist-500">Characters in the window</div>
            <div className="flex min-h-7 flex-wrap items-center gap-1">
              {windowChars.length === 0 ? (
                <span className="font-mono text-xs text-mist-600">empty</span>
              ) : (
                windowChars.map((ch, idx) => (
                  <span key={`${ch}-${idx}`} className="flex h-6 w-6 items-center justify-center rounded border border-cyan-400/40 bg-cyan-400/10 font-mono text-xs text-cyan-100">
                    {ch}
                  </span>
                ))
              )}
              {step.action === 'shrink' ? <span className="ml-1 font-mono text-[11px] text-amber-300">next: {chars[step.right]}</span> : null}
            </div>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
            <div className="mb-1 text-[10px] uppercase tracking-wider text-mist-500">Best window so far</div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-sm text-lime-200">{bestText ? `"${bestText}"` : '–'}</span>
              <span className="font-mono text-xs tabular-nums text-mist-400">length {step.bestLen}</span>
            </div>
          </div>
        </div>
      </div>

      <Caption tone={tone}>{step.caption}</Caption>

      <PlayerControls
        playing={player.playing}
        atEnd={player.atEnd}
        index={player.index}
        count={steps.length}
        speed={speed}
        onSpeed={setSpeed}
        onTogglePlay={player.togglePlay}
        onStep={player.stepForward}
        onReset={player.reset}
        accent="violet"
      />

      <div className="grid gap-3 md:grid-cols-2">
        <InsightCard
          title="When to recognise a sliding window"
          items={[
            'The input is a contiguous sequence: a subarray or a substring.',
            'The question asks for the longest, shortest, or count of windows that satisfy a condition.',
            'Adding an element on the right and removing from the left lets you update the window in O(1).',
            'Each index enters and leaves the window at most once → O(n) total.',
          ]}
        />
        <CodeBlock
          label="longest_unique.cpp"
          code={`// Longest substring without repeating characters
int left = 0, best = 0;
std::unordered_map<char, int> count;
for (int right = 0; right < (int)s.size(); ++right) {
    ++count[s[right]];
    while (count[s[right]] > 1) {   // window is invalid: shrink from the left
        --count[s[left]];
        ++left;
    }
    best = std::max(best, right - left + 1); // window is valid now
}
return best;                        // O(n) time, O(alphabet) space`}
        />
      </div>
    </div>
  );
}

/* ================================================================== */
/* Lab shell                                                           */
/* ================================================================== */

type TabId = 'binary' | 'two' | 'window';

const TABS: { id: TabId; label: string; icon: ReactNode; accent: string }[] = [
  { id: 'binary', label: 'Binary search', icon: <Binary className="h-4 w-4" aria-hidden />, accent: 'border-cyan-400/50 bg-cyan-400/15 text-cyan-200' },
  { id: 'two', label: 'Two pointers', icon: <MoveHorizontal className="h-4 w-4" aria-hidden />, accent: 'border-lime-400/50 bg-lime-400/15 text-lime-200' },
  { id: 'window', label: 'Sliding window', icon: <SlidersHorizontal className="h-4 w-4" aria-hidden />, accent: 'border-violet-400/50 bg-violet-400/15 text-violet-200' },
];

export function SearchingLab(): JSX.Element {
  const [tab, setTab] = useState<TabId>('binary');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Searching techniques">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`search-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`search-panel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={cn(
              'inline-flex h-9 items-center gap-2 rounded-lg border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
              tab === t.id ? t.accent : 'border-white/10 bg-white/[0.02] text-mist-300 hover:border-white/20 hover:text-mist-100',
            )}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`search-panel-${tab}`} aria-labelledby={`search-tab-${tab}`}>
        {tab === 'binary' ? <BinarySearchPanel /> : tab === 'two' ? <TwoPointerPanel /> : <SlidingWindowPanel />}
      </div>
    </div>
  );
}
