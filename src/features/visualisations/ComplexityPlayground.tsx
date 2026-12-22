import { useMemo, useState } from 'react';
import type { JSX, ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Gauge, Info, Search } from 'lucide-react';
import { cn } from '../../lib/utils';

/* ================================================================== */
/* Complexity model (pure, testable)                                   */
/* ================================================================== */

export type CurveId = 'constant' | 'log' | 'linear' | 'linearithmic' | 'quadratic' | 'exponential';

export interface CurveDef {
  id: CurveId;
  label: string;
  name: string;
  color: string;
  fn: (n: number) => number;
  /** Curves with a maxN are only plotted on [1, maxN]. */
  maxN?: number;
  hint: string;
}

const log2 = (n: number): number => Math.log2(Math.max(1, n));

export const COMPLEXITY_CURVES: CurveDef[] = [
  {
    id: 'constant',
    label: 'O(1)',
    name: 'Constant',
    color: '#a3e635',
    fn: () => 1,
    hint: 'Array index, hash map lookup (average).',
  },
  {
    id: 'log',
    label: 'O(log n)',
    name: 'Logarithmic',
    color: '#22d3ee',
    fn: (n) => Math.max(1, log2(n)),
    hint: 'Binary search, balanced tree lookup.',
  },
  {
    id: 'linear',
    label: 'O(n)',
    name: 'Linear',
    color: '#38bdf8',
    fn: (n) => n,
    hint: 'One pass over the input.',
  },
  {
    id: 'linearithmic',
    label: 'O(n log n)',
    name: 'Linearithmic',
    color: '#a78bfa',
    fn: (n) => (n <= 1 ? 1 : n * log2(n)),
    hint: 'std::sort, merge sort, heap sort.',
  },
  {
    id: 'quadratic',
    label: 'O(n²)',
    name: 'Quadratic',
    color: '#fbbf24',
    fn: (n) => n * n,
    hint: 'A loop inside a loop over the same input.',
  },
  {
    id: 'exponential',
    label: 'O(2ⁿ)',
    name: 'Exponential',
    color: '#fb7185',
    fn: (n) => Math.pow(2, n),
    maxN: 20,
    hint: 'Trying every subset of n items (brute force).',
  },
];

const CURVE_MAP: Record<CurveId, CurveDef> = Object.fromEntries(COMPLEXITY_CURVES.map((c) => [c.id, c])) as Record<CurveId, CurveDef>;

export const MAX_N = 10_000;
const N_SAMPLES = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 30, 40, 50, 75, 100, 150, 200, 300, 400, 500, 750, 1000, 1500, 2000, 3000, 4000, 5000, 7500, 10_000];

const COUNT_FORMAT = new Intl.NumberFormat('en-US');

/** Format an operation count for the table. `null` means "off the chart". */
export function formatOperations(value: number | null): string {
  if (value === null || !Number.isFinite(value) || value >= 1e18) return 'astronomical';
  return COUNT_FORMAT.format(Math.round(value));
}

/** Rough runtime for `ops` operations at 10^9 simple operations per second. */
export function describeRuntime(ops: number): string {
  if (!Number.isFinite(ops)) return 'longer than the age of the universe';
  const seconds = ops / 1e9;
  if (seconds < 1e-6) return 'under a microsecond';
  if (seconds < 1e-3) return `${(seconds * 1e6).toFixed(2)} µs`;
  if (seconds < 1) return `${(seconds * 1e3).toFixed(2)} ms`;
  if (seconds < 60) return `${seconds.toFixed(2)} s`;
  if (seconds < 3600) return `${(seconds / 60).toFixed(1)} min`;
  if (seconds < 86_400) return `${(seconds / 3600).toFixed(1)} hours`;
  if (seconds < 86_400 * 365.25) return `${(seconds / 86_400).toFixed(1)} days`;
  const years = seconds / (86_400 * 365.25);
  if (years > 1.38e10) return 'longer than the age of the universe';
  return `${years.toExponential(1)} years`;
}

export function linearComparisons(n: number): number {
  return n;
}

export function binaryComparisons(n: number): number {
  return Math.floor(Math.log2(Math.max(1, n))) + 1;
}

type ChartRow = { n: number } & Partial<Record<CurveId, number | null>>;

const CHART_DATA: ChartRow[] = N_SAMPLES.map((n) => {
  const row: ChartRow = { n };
  for (const curve of COMPLEXITY_CURVES) {
    if (curve.maxN !== undefined && n > curve.maxN) {
      row[curve.id] = null;
    } else {
      const value = curve.fn(n);
      row[curve.id] = Number.isFinite(value) ? value : null;
    }
  }
  return row;
});

function formatAxis(value: number): string {
  if (value >= 1e9) return `${(value / 1e9).toFixed(value >= 1e10 ? 0 : 1)}B`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(value >= 1e7 ? 0 : 1)}M`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(value >= 1e4 ? 0 : 1)}K`;
  return String(Math.round(value * 100) / 100);
}

const DEFAULT_SELECTED: CurveId[] = ['log', 'linear', 'linearithmic', 'quadratic'];

/* ================================================================== */
/* Small UI pieces                                                     */
/* ================================================================== */

function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn('rounded-2xl border border-white/10 bg-ink-900/50 p-4 sm:p-5', className)}>{children}</section>;
}

function SectionTitle({ icon, title, subtitle }: { icon: ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="mb-4 flex items-start gap-2.5">
      <span className="mt-0.5 text-cyan-300">{icon}</span>
      <div>
        <h3 className="font-display text-base font-semibold text-mist-50">{title}</h3>
        {subtitle ? <p className="mt-0.5 text-sm text-mist-400">{subtitle}</p> : null}
      </div>
    </div>
  );
}

/* ================================================================== */
/* Component                                                           */
/* ================================================================== */

export function ComplexityPlayground(): JSX.Element {
  const reduced = Boolean(useReducedMotion());

  const [selected, setSelected] = useState<CurveId[]>([...DEFAULT_SELECTED]);
  const [nIndex, setNIndex] = useState(150); // 150 → n = 1000
  const [logScaleY, setLogScaleY] = useState(true);

  const n = Math.max(1, Math.round(Math.pow(10, (nIndex / 200) * 4)));
  const nIndexFor = (target: number): number => Math.round((Math.log10(target) / 4) * 200);

  const toggleCurve = (id: CurveId): void => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
  };

  const selectedCurves = useMemo(() => COMPLEXITY_CURVES.filter((c) => selected.includes(c.id)), [selected]);

  const tableRows = useMemo(
    () =>
      selectedCurves.map((curve) => {
        const withinRange = curve.maxN === undefined || n <= curve.maxN;
        const raw = curve.fn(n);
        return {
          curve,
          opsLabel: withinRange ? formatOperations(raw) : 'astronomical',
          timeLabel: describeRuntime(raw),
          beyondFlag: !withinRange,
        };
      }),
    [selectedCurves, n],
  );

  const exponentialSelected = selected.includes('exponential');

  // Hands-on: linear vs binary search comparisons.
  const [searchN, setSearchN] = useState(512);
  const searchIndexFor = (target: number): number => Math.round((Math.log(target / 8) / Math.log(512)) * 100);
  const searchIdx = Math.min(100, Math.max(0, searchIndexFor(searchN)));
  const linear = linearComparisons(searchN);
  const binary = binaryComparisons(searchN);
  const ratio = linear / binary;
  const presetSearchNs = [16, 64, 256, 1024, 4096];

  return (
    <div className="space-y-5">
      {/* Curves + slider + chart */}
      <Card>
        <SectionTitle
          icon={<Gauge className="h-5 w-5" aria-hidden />}
          title="How fast does the work grow?"
          subtitle="Pick the curves to compare, then move the input size. Notice how the gap widens as n grows."
        />

        <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Complexity curves to show">
          {COMPLEXITY_CURVES.map((curve) => {
            const on = selected.includes(curve.id);
            return (
              <button
                key={curve.id}
                type="button"
                aria-pressed={on}
                title={curve.hint}
                onClick={() => toggleCurve(curve.id)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                  on ? 'border-white/20 bg-white/[0.07] text-mist-50' : 'border-white/[0.07] bg-white/[0.02] text-mist-500 hover:border-white/15 hover:text-mist-200',
                )}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: curve.color, opacity: on ? 1 : 0.35, boxShadow: on ? `0 0 10px ${curve.color}80` : 'none' }}
                  aria-hidden
                />
                {curve.label}
                {curve.maxN !== undefined ? <span className="text-[10px] text-mist-500">n ≤ {curve.maxN}</span> : null}
              </button>
            );
          })}
        </div>

        <div className="mb-4 flex flex-col gap-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <label htmlFor="complexity-n" className="text-xs font-medium uppercase tracking-wider text-mist-400">
                Input size n
              </label>
              <span className="font-mono text-lg font-semibold tabular-nums text-cyan-200" aria-live="polite">
                {COUNT_FORMAT.format(n)}
              </span>
            </div>
            <input
              id="complexity-n"
              type="range"
              min={0}
              max={200}
              step={1}
              value={nIndex}
              aria-valuetext={`n equals ${n}`}
              onChange={(e) => setNIndex(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-cyan-400"
            />
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {[10, 20, 100, 1000, 10_000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setNIndex(nIndexFor(preset))}
                  aria-pressed={n === preset}
                  className={cn(
                    'rounded-md border px-2 py-1 font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                    n === preset
                      ? 'border-cyan-400/50 bg-cyan-400/15 text-cyan-200'
                      : 'border-white/10 bg-white/[0.03] text-mist-300 hover:border-white/20 hover:text-mist-100',
                  )}
                >
                  n = {COUNT_FORMAT.format(preset)}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLogScaleY((v) => !v)}
            aria-pressed={logScaleY}
            className={cn(
              'inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
              logScaleY
                ? 'border-cyan-400/50 bg-cyan-400/15 text-cyan-200'
                : 'border-white/10 bg-white/[0.03] text-mist-300 hover:border-white/20 hover:text-mist-100',
            )}
          >
            <span className="font-mono text-xs">{logScaleY ? 'Log' : 'Linear'} y-axis</span>
          </button>
        </div>

        <div className="h-72 w-full sm:h-80" role="img" aria-label={`Chart of operations against input size n, currently n = ${n}`}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={CHART_DATA} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
              <CartesianGrid stroke="rgb(var(--mist-500) / 0.22)" strokeDasharray="3 3" />
              <XAxis
                dataKey="n"
                type="number"
                scale="log"
                domain={[1, MAX_N]}
                ticks={[1, 10, 100, 1000, 10_000]}
                tickFormatter={(value) => formatAxis(Number(value))}
                tick={{ fill: 'rgb(var(--mist-400))', fontSize: 11, fontFamily: 'JetBrains Mono Variable, monospace' }}
                stroke="rgb(var(--mist-500) / 0.3)"
                tickLine={false}
                label={{ value: 'input size n (log scale)', position: 'insideBottomRight', offset: -2, fill: 'rgb(var(--mist-500))', fontSize: 11 }}
              />
              <YAxis
                scale={logScaleY ? 'log' : 'linear'}
                domain={logScaleY ? [1, 'auto'] : [0, 'auto']}
                tickFormatter={(value) => formatAxis(Number(value))}
                tick={{ fill: 'rgb(var(--mist-400))', fontSize: 11, fontFamily: 'JetBrains Mono Variable, monospace' }}
                stroke="rgb(var(--mist-500) / 0.3)"
                tickLine={false}
                width={54}
                label={{ value: 'operations', angle: -90, position: 'insideLeft', fill: 'rgb(var(--mist-500))', fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  background: '#0d111a',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: 12,
                  fontSize: 12,
                  fontFamily: 'Inter Variable, sans-serif',
                }}
                labelStyle={{ color: '#e8ecf4', fontFamily: 'JetBrains Mono Variable, monospace', marginBottom: 4 }}
                labelFormatter={(label) => `n = ${COUNT_FORMAT.format(Number(label))}`}
                formatter={(value, name) => {
                  const numeric = typeof value === 'number' ? value : Number(value);
                  if (numeric === null || !Number.isFinite(numeric)) return ['–', String(name)];
                  return [formatOperations(numeric), String(name)];
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} iconType="plainline" />
              {selectedCurves.map((curve) => (
                <Line
                  key={curve.id}
                  type="monotone"
                  dataKey={curve.id}
                  name={curve.label}
                  stroke={curve.color}
                  strokeWidth={2.25}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                  connectNulls={false}
                  isAnimationActive={!reduced}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {exponentialSelected ? (
          <p className="mt-3 flex items-start gap-2 rounded-lg border border-rose-400/25 bg-rose-400/[0.06] px-3 py-2 text-xs leading-relaxed text-rose-100">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-300" aria-hidden />
            <span>
              O(2ⁿ) is plotted only up to n = 20. At n = 20 it already needs about 1 million operations; every extra element doubles the work.
            </span>
          </p>
        ) : null}
      </Card>

      {/* Live table */}
      <Card>
        <SectionTitle
          icon={<Info className="h-5 w-5" aria-hidden />}
          title="At a glance"
          subtitle={`Operations for n = ${COUNT_FORMAT.format(n)}, and a rough runtime if a computer did 10⁹ simple operations per second.`}
        />
        {tableRows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-sm text-mist-500">
            Select at least one complexity curve above to compare them.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-[11px] uppercase tracking-wider text-mist-500">
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Complexity
                  </th>
                  <th scope="col" className="py-2 pr-4 text-right font-medium">
                    Operations at n = {COUNT_FORMAT.format(n)}
                  </th>
                  <th scope="col" className="py-2 text-right font-medium">
                    Estimated time
                  </th>
                </tr>
              </thead>
              <tbody>
                {tableRows.map(({ curve, opsLabel, timeLabel, beyondFlag }) => (
                  <tr key={curve.id} className="border-b border-white/[0.05] last:border-b-0">
                    <th scope="row" className="py-2.5 pr-4 font-normal">
                      <span className="inline-flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: curve.color }} aria-hidden />
                        <span className="font-mono text-xs text-mist-100">{curve.label}</span>
                        <span className="hidden text-xs text-mist-500 sm:inline">{curve.name}</span>
                      </span>
                    </th>
                    <td className="py-2.5 pr-4 text-right font-mono text-xs tabular-nums text-mist-100">
                      {opsLabel}
                      {beyondFlag ? <span className="ml-1.5 text-[10px] text-rose-300">(n &gt; {curve.maxN})</span> : null}
                    </td>
                    <td className={cn('py-2.5 text-right font-mono text-xs tabular-nums', timeLabel.includes('universe') ? 'text-rose-300' : 'text-mist-300')}>{timeLabel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-xs text-mist-500">
          Estimated time = operations ÷ 10⁹ per second. It is a rough model, not a benchmark.
        </p>
      </Card>

      {/* Hands-on: linear vs binary search */}
      <Card>
        <SectionTitle
          icon={<Search className="h-5 w-5" aria-hidden />}
          title="Feel the difference: linear vs binary search"
          subtitle="Both search a sorted array of n numbers. This compares their worst-case number of comparisons."
        />

        <div className="mb-4">
          <div className="mb-1.5 flex items-baseline justify-between gap-3">
            <label htmlFor="search-n" className="text-xs font-medium uppercase tracking-wider text-mist-400">
              Array size n
            </label>
            <span className="font-mono text-sm tabular-nums text-cyan-200" aria-live="polite">
              n = {COUNT_FORMAT.format(searchN)}
            </span>
          </div>
          <input
            id="search-n"
            type="range"
            min={0}
            max={100}
            step={1}
            value={searchIdx}
            aria-valuetext={`array size ${searchN}`}
            onChange={(e) => setSearchN(Math.max(8, Math.min(4096, Math.round(8 * Math.pow(512, Number(e.target.value) / 100)))))}
            className="h-1.5 w-full cursor-pointer accent-cyan-400"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {presetSearchNs.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setSearchN(preset)}
                aria-pressed={searchN === preset}
                className={cn(
                  'rounded-md border px-2 py-1 font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                  searchN === preset
                    ? 'border-cyan-400/50 bg-cyan-400/15 text-cyan-200'
                    : 'border-white/10 bg-white/[0.03] text-mist-300 hover:border-white/20 hover:text-mist-100',
                )}
              >
                {COUNT_FORMAT.format(preset)}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <div>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-xs">
              <span className="font-medium text-amber-300">Linear search · worst case</span>
              <span className="font-mono tabular-nums text-mist-200">{COUNT_FORMAT.format(linear)} comparisons</span>
            </div>
            <div className="h-4 w-full overflow-hidden rounded-md bg-white/[0.04]">
              <div
                className={cn('h-full rounded-md bg-amber-400', !reduced && 'transition-all duration-300')}
                style={{ width: '100%' }}
                aria-hidden
              />
            </div>
            <p className="mt-1.5 text-xs text-mist-500">Check every element from the start until you find the target or reach the end.</p>
          </div>

          <div>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-xs">
              <span className="font-medium text-cyan-300">Binary search · worst case</span>
              <span className="font-mono tabular-nums text-mist-200">
                {binary} comparison{binary === 1 ? '' : 's'}
              </span>
            </div>
            <div className="h-4 w-full overflow-hidden rounded-md bg-white/[0.04]">
              <div
                className={cn('h-full rounded-md bg-cyan-400', !reduced && 'transition-all duration-300')}
                style={{ width: `${Math.max(1.2, (binary / linear) * 100)}%`, minWidth: 6 }}
                aria-hidden
              />
            </div>
            <p className="mt-1.5 text-xs text-mist-500">Each probe throws away half of what is left, so the range shrinks 2 → 4 → 8 → 16 … times faster.</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-cyan-400/20 bg-cyan-400/[0.05] px-3.5 py-3">
            <div className="flex flex-wrap items-center gap-1" aria-hidden>
              {Array.from({ length: binary }).map((_, i) => (
                <span key={i} className="flex h-5 w-5 items-center justify-center rounded border border-cyan-400/40 bg-cyan-400/10 font-mono text-[9px] text-cyan-200">
                  {i + 1}
                </span>
              ))}
            </div>
            <div className="font-mono text-sm text-cyan-100">
              ≈ {COUNT_FORMAT.format(Math.round(ratio))}× fewer comparisons
            </div>
          </div>
        </div>
      </Card>

      {/* What Big-O hides */}
      <div className="rounded-2xl border border-violet-400/20 bg-violet-400/[0.04] p-4 sm:p-5">
        <div className="mb-2 flex items-center gap-2 font-display text-sm font-semibold text-violet-100">
          <Info className="h-4 w-4 text-violet-300" aria-hidden />
          What Big-O hides
        </div>
        <ul className="grid gap-2 text-sm text-mist-300 sm:grid-cols-2">
          <li className="flex gap-2">
            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-violet-400" aria-hidden />
            <span>
              <strong className="font-medium text-mist-100">Constants.</strong> An O(n) loop that does heavy work per element can lose to an O(n log n) sort on small inputs. Big-O ignores constant factors.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-violet-400" aria-hidden />
            <span>
              <strong className="font-medium text-mist-100">Memory access patterns.</strong> std::vector is contiguous and cache-friendly; std::list has the same O(n) scan but is usually far slower in practice.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-violet-400" aria-hidden />
            <span>
              <strong className="font-medium text-mist-100">Input distribution.</strong> Hash maps are average O(1) but O(n) in the worst case. Bubble sort on an almost-sorted array is O(n), not O(n²).
            </span>
          </li>
          <li className="flex gap-2">
            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-violet-400" aria-hidden />
            <span>
              <strong className="font-medium text-mist-100">What n is.</strong> n is the size of the input: the number of elements, characters or rows, not the number of loops in the code.
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}

/** Exposed for tests and other labs that need a curve definition. */
export function getCurve(id: CurveId): CurveDef {
  return CURVE_MAP[id];
}
