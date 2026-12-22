import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { MiniToggle, RangeField } from './basicWidgets';

/* ------------------------------------------------------------------ */
/* Loop tracer                                                         */
/* ------------------------------------------------------------------ */

export type LoopMode = 'count' | 'sum' | 'product' | 'fizzbuzz' | 'digits';

interface LoopRow {
  iteration: number;
  vars: [string, string | number][];
  output?: string;
}

function fizzbuzzValue(i: number): string {
  if (i % 15 === 0) return 'FizzBuzz';
  if (i % 3 === 0) return 'Fizz';
  if (i % 5 === 0) return 'Buzz';
  return String(i);
}

function buildLoopTrace(
  mode: LoopMode,
  config: { from: number; to: number; step: number; n: number },
): { rows: LoopRow[]; code: string; result: string } {
  const { from, to, step, n } = config;
  const rows: LoopRow[] = [];

  switch (mode) {
    case 'count': {
      const safeStep = Math.max(1, step);
      const start = Math.min(from, to);
      for (let i = start, k = 1; i <= to && k <= 40; i += safeStep, k++) {
        rows.push({ iteration: k, vars: [['i', i]] });
      }
      return {
        rows,
        code: `for (int i = ${start}; i <= ${to}; i += ${safeStep}) {\n  std::cout << i << " ";\n}`,
        result: rows.length === 0 ? '0 iterations: the condition is false before the first pass' : `${rows.length} iterations, printing ${rows.map((r) => r.vars[0]?.[1]).join(' ')}`,
      };
    }
    case 'sum': {
      let sum = 0;
      for (let i = 1; i <= to; i++) {
        sum += i;
        rows.push({ iteration: i, vars: [['i', i], ['sum', sum]] });
      }
      return {
        rows,
        code: `int sum = 0;\nfor (int i = 1; i <= ${to}; ++i) {\n  sum += i;\n}\nstd::cout << sum;`,
        result: `sum = ${sum}`,
      };
    }
    case 'product': {
      let product = 1;
      for (let i = 1; i <= to; i++) {
        product *= i;
        rows.push({ iteration: i, vars: [['i', i], ['product', product]] });
      }
      return {
        rows,
        code: `long long product = 1;\nfor (int i = 1; i <= ${to}; ++i) {\n  product *= i; // 1 * 2 * ... * ${to} = ${to}!\n}`,
        result: `product = ${product} (${to}!)`,
      };
    }
    case 'fizzbuzz': {
      const start = Math.min(from, to);
      const out: string[] = [];
      for (let i = start; i <= to && rows.length < 30; i++) {
        const text = fizzbuzzValue(i);
        out.push(text);
        rows.push({ iteration: i - start + 1, vars: [['i', i]], output: text });
      }
      return {
        rows,
        code: `for (int i = ${start}; i <= ${to}; ++i) {\n  if (i % 15 == 0)      std::cout << "FizzBuzz";\n  else if (i % 3 == 0)  std::cout << "Fizz";\n  else if (i % 5 == 0)  std::cout << "Buzz";\n  else                  std::cout << i;\n}`,
        result: out.join(' '),
      };
    }
    case 'digits': {
      let remaining = Math.max(0, Math.trunc(n));
      let sum = 0;
      if (remaining === 0) {
        rows.push({ iteration: 1, vars: [['n', 0], ['n % 10', 0], ['sum', 0], ['n / 10', 0]], output: '0' });
      }
      let k = 1;
      while (remaining > 0 && k <= 12) {
        const digit = remaining % 10;
        const next = Math.trunc(remaining / 10);
        sum += digit;
        rows.push({ iteration: k, vars: [['n', remaining], ['n % 10', digit], ['sum', sum], ['n / 10', next]], output: String(digit) });
        remaining = next;
        k++;
      }
      return {
        rows,
        code: `int sum = 0;\nwhile (n > 0) {\n  int digit = n % 10; // last digit\n  sum += digit;\n  n /= 10;            // remove it\n}\nstd::cout << sum;`,
        result: `digits printed in reverse: ${rows.map((r) => r.output).join(' ') || '–'} · digit sum = ${sum}`,
      };
    }
  }
}

export function LoopDemo({ mode = 'sum', from: initFrom, to: initTo, step: initStep, n: initN }: { mode?: LoopMode; from?: number; to?: number; step?: number; n?: number }) {
  const defaultTo = mode === 'product' ? 6 : mode === 'fizzbuzz' ? 15 : mode === 'count' ? 6 : 6;
  const [from, setFrom] = useState(initFrom ?? 1);
  const [to, setTo] = useState(Math.max(initTo ?? defaultTo, initFrom ?? 1));
  const [step, setStep] = useState(Math.max(1, initStep ?? 1));
  const [n, setN] = useState(initN ?? 4729);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  const trace = useMemo(
    () => buildLoopTrace(mode, { from: Math.min(from, to), to, step, n }),
    [mode, from, to, step, n],
  );
  const maxStep = trace.rows.length;
  const currentIndex = Math.min(stepIndex, maxStep);
  const current = trace.rows[Math.max(0, currentIndex - 1)];

  useEffect(() => {
    setStepIndex(0);
    setPlaying(false);
  }, [mode, from, to, step, n]);

  useEffect(() => {
    if (!playing) return;
    if (stepIndex >= maxStep) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setStepIndex((s) => Math.min(maxStep, s + 1)), 650);
    return () => clearTimeout(timer);
  }, [playing, stepIndex, maxStep]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        {mode === 'count' || mode === 'fizzbuzz' ? (
          <RangeField label="from" value={from} min={mode === 'fizzbuzz' ? 1 : -5} max={10} onChange={(v) => { setFrom(v); if (v > to) setTo(v); }} />
        ) : null}
        {mode !== 'digits' ? (
          <RangeField label="to (n)" value={to} min={mode === 'count' || mode === 'fizzbuzz' ? 1 : 1} max={mode === 'product' ? 12 : mode === 'fizzbuzz' ? 30 : 20} onChange={setTo} />
        ) : null}
        {mode === 'count' ? <RangeField label="step" value={step} min={1} max={4} onChange={setStep} /> : null}
        {mode === 'digits' ? <RangeField label="int n" value={n} min={0} max={9999} onChange={setN} /> : null}
      </div>

      <pre className="overflow-x-auto rounded-xl border border-white/[0.07] bg-ink-950/80 p-3 font-mono text-[12px] leading-5 text-mist-200">{trace.code}</pre>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" size="sm" onClick={() => { if (stepIndex >= maxStep) setStepIndex(0); setPlaying((p) => !p); }} disabled={maxStep === 0}>
          {playing ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
          {playing ? 'Pause' : 'Play trace'}
        </Button>
        <Button variant="secondary" size="sm" onClick={() => { setPlaying(false); setStepIndex((s) => Math.max(0, Math.min(s, maxStep) - 1)); }}>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back
        </Button>
        <Button variant="secondary" size="sm" onClick={() => { setPlaying(false); setStepIndex((s) => Math.min(maxStep, s + 1)); }}>
          Next <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => { setPlaying(false); setStepIndex(0); }}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
        </Button>
        <span className="ml-auto text-xs font-medium tabular-nums text-mist-400">
          Iteration {currentIndex} of {maxStep}
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/[0.07]">
        <table className="w-full min-w-[380px] text-left text-xs">
          <thead className="bg-white/[0.03] text-[10px] uppercase tracking-[0.12em] text-mist-500">
            <tr>
              <th className="px-3 py-2 font-medium">#</th>
              {current ? current.vars.map(([name]) => <th key={name} className="px-3 py-2 font-mono font-medium normal-case text-mist-400">{name}</th>) : null}
              {current?.output !== undefined ? <th className="px-3 py-2 font-medium">output</th> : null}
            </tr>
          </thead>
          <tbody>
            {trace.rows.slice(0, currentIndex).map((row, index) => {
              const isLast = index === currentIndex - 1;
              return (
                <tr key={row.iteration} className={cn('border-t border-white/[0.05]', isLast ? 'bg-cyan-400/[0.09]' : '')}>
                  <td className="px-3 py-1.5 font-mono text-mist-500">{row.iteration}</td>
                  {row.vars.map(([name, value]) => (
                    <td key={name} className={cn('px-3 py-1.5 font-mono', isLast ? 'text-cyan-100' : 'text-mist-200')}>
                      {value}
                    </td>
                  ))}
                  {row.output !== undefined ? (
                    <td className={cn('px-3 py-1.5 font-mono', isLast ? 'text-lime-200' : 'text-mist-300')}>{row.output}</td>
                  ) : null}
                </tr>
              );
            })}
            {trace.rows.length === 0 ? (
              <tr>
                <td className="px-3 py-4 text-mist-500">The loop condition is false before the first iteration, so the body never runs.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <p className="rounded-xl border border-lime-400/20 bg-lime-400/[0.05] px-3.5 py-2.5 font-mono text-xs text-lime-200">
        {currentIndex >= maxStep ? trace.result : currentIndex === 0 ? 'Press "Play trace" or "Next" to run the loop one iteration at a time.' : 'Running…'}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Call stack tracer                                                   */
/* ------------------------------------------------------------------ */

export type RecursionFn = 'factorial' | 'fibonacci' | 'sumTo';

interface StackFrame {
  id: number;
  label: string;
  returned?: boolean;
  value?: number;
}

interface StackStep {
  stack: StackFrame[];
  note: string;
}

function simulateRecursion(fn: RecursionFn, n: number): { steps: StackStep[]; result: number; calls: number } {
  const steps: StackStep[] = [];
  const stack: StackFrame[] = [];
  let nextId = 1;
  let calls = 0;

  const snapshot = (): StackFrame[] => stack.map((frame) => ({ ...frame }));

  const rec = (k: number): number => {
    calls += 1;
    const id = nextId++;
    const name = fn === 'factorial' ? 'factorial' : fn === 'fibonacci' ? 'fib' : 'sumTo';
    stack.push({ id, label: `${name}(${k})` });
    const base = fn === 'sumTo' ? k <= 0 : k <= 1;
    const baseNote =
      fn === 'fibonacci'
        ? `Base case: fib(${k}) = ${k}, return immediately`
        : fn === 'factorial'
          ? `Base case: factorial(${k}) = 1, return immediately`
          : `Base case: sumTo(${k}) = 0, return immediately`;
    const callNote =
      fn === 'fibonacci'
        ? `fib(${k}) is not a base case. It needs fib(${k - 1}) and fib(${k - 2}). Call fib(${k - 1}) first and wait.`
        : fn === 'factorial'
          ? `factorial(${k}) is not a base case. It needs factorial(${k - 1}). Call it and wait for the result.`
          : `sumTo(${k}) is not a base case. It needs sumTo(${k - 1}). Call it and wait.`;
    steps.push({ stack: snapshot(), note: base ? baseNote : callNote });

    let value: number;
    if (base) {
      value = fn === 'fibonacci' ? k : fn === 'factorial' ? 1 : 0;
    } else if (fn === 'fibonacci') {
      const left = rec(k - 1);
      const right = rec(k - 2);
      value = left + right;
    } else if (fn === 'factorial') {
      value = k * rec(k - 1);
    } else {
      value = k + rec(k - 1);
    }

    stack.pop();
    stack.push({ id, label: `${name}(${k})`, returned: true, value });
    const returnNote =
      fn === 'fibonacci' && !base
        ? `fib(${k}) returns ${value}. Both recursive calls are finished. Hand the result to the caller.`
        : fn === 'factorial' && !base
          ? `factorial(${k}) returns ${k} × ${Math.trunc(value / k)} = ${value}.`
          : !base
            ? `sumTo(${k}) returns ${k} + ${value - k} = ${value}.`
            : `${name}(${k}) returns ${value}.`;
    steps.push({ stack: snapshot(), note: returnNote });
    stack.pop();
    return value;
  };

  const result = rec(n);
  return { steps, result, calls };
}

export function CallStackDemo({ fn = 'factorial', n: initialN }: { fn?: RecursionFn; n?: number }) {
  const maxN = fn === 'fibonacci' ? 7 : fn === 'factorial' ? 8 : 10;
  const [n, setN] = useState(Math.min(maxN, Math.max(1, initialN ?? (fn === 'fibonacci' ? 5 : 4))));
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const { steps, result, calls } = useMemo(() => simulateRecursion(fn, n), [fn, n]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clamped = Math.min(index, steps.length - 1);
  const step = steps[clamped];

  useEffect(() => {
    setIndex(0);
    setPlaying(false);
  }, [fn, n]);

  useEffect(() => {
    if (!playing) return;
    if (clamped >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    timer.current = setTimeout(() => setIndex((i) => Math.min(steps.length - 1, i + 1)), 700);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [playing, clamped, steps.length]);

  return (
    <div className="space-y-4">
      <RangeField label={`${fn === 'fibonacci' ? 'fib' : fn === 'factorial' ? 'factorial' : 'sumTo'}(n)`} value={n} min={1} max={maxN} onChange={setN} />

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" size="sm" onClick={() => { if (clamped >= steps.length - 1) setIndex(0); setPlaying((p) => !p); }}>
          {playing ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
          {playing ? 'Pause' : 'Play'}
        </Button>
        <Button variant="secondary" size="sm" onClick={() => { setPlaying(false); setIndex((i) => Math.max(0, i - 1)); }}>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back
        </Button>
        <Button variant="secondary" size="sm" onClick={() => { setPlaying(false); setIndex((i) => Math.min(steps.length - 1, i + 1)); }}>
          Next <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => { setPlaying(false); setIndex(0); }}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
        </Button>
        <span className="ml-auto text-xs tabular-nums text-mist-400">
          Step {clamped + 1} / {steps.length}
        </span>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_220px]">
        <div className="rounded-xl border border-white/[0.07] bg-ink-900/60 p-4">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">
            Call stack (newest call at the bottom)
          </p>
          <div className="space-y-1.5">
            {step?.stack.map((frame, i) => {
              const isTop = i === step.stack.length - 1;
              return (
                <div
                  key={frame.id}
                  className={cn(
                    'flex items-center justify-between rounded-lg border px-3 py-2 font-mono text-xs transition-colors',
                    frame.returned
                      ? 'border-lime-400/30 bg-lime-400/[0.08] text-lime-200'
                      : isTop
                        ? 'border-cyan-400/45 bg-cyan-400/[0.12] text-cyan-100'
                        : 'border-white/10 bg-white/[0.03] text-mist-300',
                  )}
                >
                  <span>{frame.label}</span>
                  <span className="text-[11px]">
                    {frame.returned ? `returns ${frame.value}` : isTop ? 'running…' : 'waiting for result'}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 min-h-[40px] rounded-lg border border-white/[0.06] bg-ink-950/60 px-3 py-2 text-xs leading-5 text-mist-300" aria-live="polite">
            {step?.note}
          </p>
        </div>
        <div className="space-y-2.5">
          <div className="rounded-xl border border-white/[0.07] bg-ink-900/60 p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">Function calls so far</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-cyan-300">{calls}</p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-ink-900/60 p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">Stack depth now</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-violet-300">{step?.stack.length ?? 0}</p>
          </div>
          <div className={cn('rounded-xl border p-3.5', clamped === steps.length - 1 ? 'border-lime-400/30 bg-lime-400/[0.06]' : 'border-white/[0.07] bg-ink-900/60')}>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">Final result</p>
            <p className={cn('mt-1 font-mono text-sm', clamped === steps.length - 1 ? 'text-lime-200' : 'text-mist-500')}>
              {clamped === steps.length - 1 ? result : 'finish the trace…'}
            </p>
          </div>
        </div>
      </div>

      {fn === 'fibonacci' && n >= 6 ? (
        <p className="rounded-lg border border-amber-400/25 bg-amber-400/[0.06] px-3 py-2 text-xs leading-5 text-amber-200">
          Notice how many calls fib({n}) makes: {calls}. Each fib(k) recomputes fib(k-1) and fib(k-2) from scratch, so the
          number of calls grows exponentially (~1.6^n). Memoisation or a loop fixes that; you will meet it in Dynamic
          Programming.
        </p>
      ) : (
        <p className="text-xs leading-5 text-mist-500">
          Every call gets its own stack frame. Without a base case, the stack would grow until memory runs out, which causes
          a stack overflow.
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pass-by lab                                                         */
/* ------------------------------------------------------------------ */

type PassMode = 'value' | 'reference' | 'const-ref';

interface PassCase {
  mainBefore: string;
  call: string;
  calleeBefore: string;
  calleeAfter: string;
  caller: { name: string; before: string; after: string }[];
  param: { before: string; after: string };
  outputs: Record<PassMode, string>;
  signatures: Record<PassMode, string>;
  body: string;
  notes: Record<PassMode, string>;
  error?: string;
}

const PASS_CASES: Record<'increment' | 'swap' | 'append', PassCase> = {
  increment: {
    mainBefore: 'int x = 5;',
    call: 'addOne(x);',
    calleeBefore: 'n = 5',
    calleeAfter: 'n = 6',
    caller: [{ name: 'x', before: '5', after: '5' }],
    param: { before: '5', after: '6' },
    outputs: { value: 'x = 5', reference: 'x = 6', 'const-ref': 'does not compile' },
    signatures: { value: 'void addOne(int n)', reference: 'void addOne(int& n)', 'const-ref': 'void addOne(const int& n)' },
    body: '{\n  n = n + 1;\n}',
    notes: {
      value: 'n is a copy. addOne changes the copy; the caller’s x is untouched.',
      reference: 'n is another name for x. Changing n changes x: same object, no copy.',
      'const-ref': 'A const reference refuses modification. The compiler rejects n = n + 1: you promised not to change it.',
    },
    error: "error: assignment of read-only reference 'n'",
  },
  swap: {
    mainBefore: 'int a = 3, b = 8;',
    call: 'swapVals(a, b);',
    calleeBefore: 'x = 3, y = 8',
    calleeAfter: 'x = 8, y = 3',
    caller: [
      { name: 'a', before: '3', after: '3' },
      { name: 'b', before: '8', after: '8' },
    ],
    param: { before: 'x = 3, y = 8', after: 'x = 8, y = 3' },
    outputs: { value: 'a = 3, b = 8', reference: 'a = 8, b = 3', 'const-ref': 'does not compile' },
    signatures: { value: 'void swapVals(int x, int y)', reference: 'void swapVals(int& x, int& y)', 'const-ref': 'void swapVals(const int& x, const int& y)' },
    body: '{\n  int t = x;\n  x = y;\n  y = t;\n}',
    notes: {
      value: 'The function swaps its copies x and y. The caller’s a and b never change. That is a classic bug.',
      reference: 'x and y alias a and b, so the swaps are visible in the caller.',
      'const-ref': 'Swapping modifies the arguments, so const references cannot work here. The compiler rejects x = y.',
    },
    error: "error: assignment of read-only reference 'x'",
  },
  append: {
    mainBefore: 'std::string s = "forge";',
    call: 'addBang(s);',
    calleeBefore: 'text = "forge"',
    calleeAfter: 'text = "forge!"',
    caller: [{ name: 's', before: '"forge"', after: '"forge"' }],
    param: { before: '"forge"', after: '"forge!"' },
    outputs: { value: 's = "forge"', reference: 's = "forge!"', 'const-ref': 'does not compile' },
    signatures: { value: 'void addBang(std::string text)', reference: 'void addBang(std::string& text)', 'const-ref': 'void addBang(const std::string& text)' },
    body: '{\n  text += \'!\';\n}',
    notes: {
      value: 'Passing a std::string by value copies the whole string. The copy grows to "forge!"; s stays "forge".',
      reference: 'No copy: text is s. += modifies the caller’s string directly.',
      'const-ref': 'const-ref avoids the copy for reading, but rejects modification. For append you need a non-const reference.',
    },
    error: "error: passing 'const std::string' as 'this' argument discards qualifiers",
  },
};

export function PassByDemo({ fn = 'increment' }: { fn?: 'increment' | 'swap' | 'append' }) {
  const [mode, setMode] = useState<PassMode>('value');
  const data = PASS_CASES[fn];
  const isError = mode === 'const-ref';
  const changed = mode === 'reference';

  // For the caller values after the call.
  const callerAfter = (index: number): string => {
    if (!changed) return data.caller[index]?.before ?? '';
    if (fn === 'increment') return '6';
    if (fn === 'swap') return index === 0 ? '8' : '3';
    return '"forge!"';
  };

  const codeLines = [
    data.mainBefore,
    data.call,
    `// after the call, ${data.outputs[mode].startsWith('does not') ? 'this program would not compile' : 'the caller sees:'} ${data.outputs[mode]}`,
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-mist-400">How is the parameter passed?</span>
        <MiniToggle<PassMode>
          ariaLabel="Passing mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'value', label: 'by value  T' },
            { value: 'reference', label: 'by reference  T&' },
            { value: 'const-ref', label: 'const ref  const T&' },
          ]}
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="space-y-2.5">
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">main()</p>
            <pre className="rounded-xl border border-white/[0.07] bg-ink-950/80 p-3 font-mono text-[12px] leading-5 text-mist-200">{codeLines.join('\n')}</pre>
          </div>
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">Function</p>
            <pre className="overflow-x-auto rounded-xl border border-white/[0.07] bg-ink-950/80 p-3 font-mono text-[12px] leading-5 text-mist-200">
              {`${data.signatures[mode]} ${data.body}`}
            </pre>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-white/[0.07] bg-ink-900/60 p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan-300">Caller’s variables</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {data.caller.map((variable, index) => (
                <div key={variable.name} className="min-w-[96px] rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-xs">
                  <div className="text-mist-500">{variable.name}</div>
                  <div className="mt-0.5 text-base font-semibold text-mist-50">{variable.before}</div>
                  {changed ? (
                    <div className="mt-0.5 text-lime-300">→ {callerAfter(index)}</div>
                  ) : (
                    <div className="mt-0.5 text-mist-500">unchanged</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-ink-900/60 p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-violet-300">
              Inside the function {changed ? '(alias of the caller, no copy)' : mode === 'value' ? '(a fresh copy)' : '(read-only alias)'}
            </p>
            <p className="mt-2 font-mono text-xs text-mist-300">
              before: <span className="text-mist-100">{data.param.before}</span>
            </p>
            <p className="mt-1 font-mono text-xs text-mist-300">
              after: <span className={isError ? 'text-mist-500' : 'text-lime-300'}>{isError ? 'never runs' : data.param.after}</span>
            </p>
          </div>

          {isError ? (
            <div className="rounded-xl border border-rose-400/25 bg-rose-400/[0.06] p-3.5">
              <p className="flex items-center gap-1.5 font-mono text-xs text-rose-200">
                <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
                {data.error}
              </p>
              <p className="mt-1.5 text-xs leading-5 text-mist-300">{data.notes[mode]}</p>
            </div>
          ) : (
            <div className={cn('rounded-xl border p-3.5', changed ? 'border-lime-400/25 bg-lime-400/[0.05]' : 'border-amber-400/25 bg-amber-400/[0.05]')}>
              <p className="font-mono text-xs font-semibold text-mist-100">After the call: {data.outputs[mode]}</p>
              <p className="mt-1.5 text-xs leading-5 text-mist-300">{data.notes[mode]}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
