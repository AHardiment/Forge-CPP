import { useMemo, useState } from 'react';
import { ArrowRight, Braces, Cpu, FileCode2, Link2, Play, RotateCcw, TriangleAlert, Wrench } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

export function RangeField({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  suffix,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  suffix?: string;
}) {
  return (
    <label className="block min-w-[150px] flex-1">
      <span className="flex items-center justify-between gap-2 text-xs text-mist-400">
        <span>{label}</span>
        <span className="font-mono text-cyan-300">
          {value}
          {suffix}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-1.5 w-full accent-cyan-400"
        aria-label={label}
      />
    </label>
  );
}

export function MiniToggle<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}) {
  return (
    <div role="group" aria-label={ariaLabel} className="inline-flex flex-wrap gap-1 rounded-xl border border-white/[0.07] bg-ink-900/70 p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            'rounded-lg px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
            option.value === value ? 'bg-cyan-400/[0.15] text-cyan-200' : 'text-mist-400 hover:bg-white/[0.05] hover:text-mist-100',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function MonoLine({ children, tone = 'default' }: { children: React.ReactNode; tone?: 'default' | 'cyan' | 'lime' | 'amber' | 'rose' | 'muted' }) {
  const tones = {
    default: 'text-mist-100',
    cyan: 'text-cyan-300',
    lime: 'text-lime-300',
    amber: 'text-amber-300',
    rose: 'text-rose-300',
    muted: 'text-mist-500',
  } as const;
  return <span className={cn('font-mono text-[13px]', tones[tone])}>{children}</span>;
}

function CodePanel({ lines, highlight }: { lines: string[]; highlight?: number }) {
  return (
    <pre className="overflow-x-auto rounded-xl border border-white/[0.07] bg-ink-950/80 p-3 font-mono text-[12px] leading-6 text-mist-200">
      {lines.map((line, index) => (
        <div
          key={index}
          className={cn(
            '-mx-2 rounded px-2',
            highlight === index ? 'bg-cyan-400/[0.14] text-cyan-100' : '',
          )}
        >
          <span className="mr-3 inline-block w-4 select-none text-right text-mist-600">{index + 1}</span>
          {line || ' '}
        </div>
      ))}
    </pre>
  );
}

/* ------------------------------------------------------------------ */
/* Compile pipeline                                                    */
/* ------------------------------------------------------------------ */

const PIPELINE = [
  {
    id: 'source',
    name: 'Source file',
    file: 'main.cpp',
    Icon: FileCode2,
    caption: 'You write C++ text. The compiler does not run it directly; it is input to a build pipeline.',
  },
  {
    id: 'preprocessor',
    name: 'Preprocessor',
    file: 'main.ii',
    Icon: Wrench,
    caption: '#include lines are replaced by the contents of those headers, and macros are expanded. Still C++ text.',
  },
  {
    id: 'compiler',
    name: 'Compiler',
    file: 'main.o',
    Icon: Cpu,
    caption: 'Each .cpp becomes an object file: machine code plus a list of symbols it still needs. Syntax and type errors are found here.',
  },
  {
    id: 'linker',
    name: 'Linker',
    file: 'a.out',
    Icon: Link2,
    caption: 'The linker joins object files and libraries, resolving every symbol (like std::cout) into one executable.',
  },
  {
    id: 'run',
    name: 'Run',
    file: './a.out',
    Icon: Play,
    caption: 'The operating system loads the executable and starts at main. Now the CPU executes your instructions.',
  },
] as const;

const PIPELINE_ARTIFACTS: Record<string, string> = {
  source: 'int main() {\n  std::cout << "Hello, FORGE!\\n";\n  return 0;\n}',
  preprocessor: '// #include <iostream> pasted here\n// (thousands of lines of declarations)\nint main() {\n  std::cout << "Hello, FORGE!\\n";\n  return 0;\n}',
  compiler: 'main.o  (object file)\n  main:  machine code\n  needs: std::cout, std::operator<<',
  linker: 'a.out  (executable)\n  main + std::cout + operator<<\n  all symbols resolved ✓',
  run: 'Hello, FORGE!\n\n(process exits with code 0)',
};

export function CompilePipelineDemo() {
  const [stage, setStage] = useState(0);
  const current = PIPELINE[stage] ?? PIPELINE[0];
  const [showError, setShowError] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {PIPELINE.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setStage(index)}
            aria-pressed={index === stage}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
              index === stage
                ? 'border-cyan-400/40 bg-cyan-400/[0.12] text-cyan-100'
                : index < stage
                  ? 'border-lime-400/25 bg-lime-400/[0.06] text-lime-200'
                  : 'border-white/10 bg-white/[0.03] text-mist-400 hover:border-white/20',
            )}
          >
            <item.Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {item.name}
            {index < PIPELINE.length - 1 ? <ArrowRight className="ml-0.5 h-3 w-3 text-mist-600" aria-hidden="true" /> : null}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-white/[0.07] bg-ink-900/60 p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-300">
            Stage {stage + 1}: {current.name}
          </span>
          <MonoLine tone="muted">{current.file}</MonoLine>
        </div>
        <pre className="overflow-x-auto rounded-lg border border-white/[0.06] bg-ink-950/80 p-3 font-mono text-[12px] leading-6 text-mist-100">
          {PIPELINE_ARTIFACTS[current.id]}
        </pre>
        <p className="mt-3 text-sm leading-6 text-mist-300">{current.caption}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="sm" onClick={() => setStage((s) => Math.min(PIPELINE.length - 1, s + 1))} disabled={stage === PIPELINE.length - 1}>
          Next stage <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setStage(0)}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Restart
        </Button>
        <Button variant={showError ? 'outline' : 'ghost'} size="sm" onClick={() => setShowError((v) => !v)}>
          <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
          {showError ? 'Hide the broken example' : 'What does an error look like?'}
        </Button>
      </div>

      {showError ? (
        <div className="rounded-xl border border-rose-400/25 bg-rose-400/[0.04] p-3.5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-300">Compile error · caught by the compiler</p>
          <pre className="mt-2 overflow-x-auto font-mono text-[12px] leading-5 text-rose-200">{`main.cpp:2:8: error: 'cout' is not a member of 'std'
    2 |   cout << "Hello!";
      |   ^~~~
main.cpp:3:1: error: expected ';' before 'return'`}</pre>
          <p className="mt-2 text-xs leading-5 text-mist-400">
            Read the first error first: `main.cpp:2:8` means file, line 2, column 8. The second error is often just a
            consequence of the first.
          </p>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Types explorer                                                      */
/* ------------------------------------------------------------------ */

const TYPE_ROWS = [
  { type: 'bool', size: 1, range: 'true or false', note: '1 byte, values true / false' },
  { type: 'char', size: 1, range: '-128 … 127 (or 0 … 255)', note: 'A single small integer; often used for text' },
  { type: 'short', size: 2, range: '-32,768 … 32,767', note: 'At least 2 bytes' },
  { type: 'int', size: 4, range: '-2,147,483,648 … 2,147,483,647', note: 'At least 2 bytes; 4 on modern desktops' },
  { type: 'long long', size: 8, range: '±9.2 × 10^18', note: 'At least 8 bytes; use it for big integers' },
  { type: 'float', size: 4, range: '≈ 7 decimal digits', note: 'Roughly ±3.4 × 10^38' },
  { type: 'double', size: 8, range: '≈ 15–17 decimal digits', note: 'The default choice for real numbers' },
];

export function TypesDemo() {
  const [longMode, setLongMode] = useState<'lp64' | 'llp64'>('lp64');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-mist-400">Data model (common platforms):</p>
        <MiniToggle
          ariaLabel="Data model"
          value={longMode}
          onChange={setLongMode}
          options={[
            { value: 'lp64', label: 'Linux / macOS 64-bit' },
            { value: 'llp64', label: 'Windows 64-bit' },
          ]}
        />
      </div>
      <div className="overflow-x-auto rounded-xl border border-white/[0.07]">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="bg-white/[0.03] text-[11px] uppercase tracking-[0.12em] text-mist-500">
            <tr>
              <th className="px-3 py-2 font-medium">Type</th>
              <th className="px-3 py-2 font-medium">sizeof</th>
              <th className="px-3 py-2 font-medium">Range</th>
              <th className="px-3 py-2 font-medium">Notes</th>
            </tr>
          </thead>
          <tbody>
            {TYPE_ROWS.map((row) => (
              <tr key={row.type} className="border-t border-white/[0.05]">
                <td className="px-3 py-2 font-mono text-xs text-cyan-300">{row.type}</td>
                <td className="px-3 py-2 font-mono text-xs text-mist-200">{row.size} bytes</td>
                <td className="px-3 py-2 text-xs text-mist-300">{row.range}</td>
                <td className="px-3 py-2 text-xs text-mist-500">{row.note}</td>
              </tr>
            ))}
            <tr className="border-t border-white/[0.05]">
              <td className="px-3 py-2 font-mono text-xs text-cyan-300">long</td>
              <td className="px-3 py-2 font-mono text-xs text-mist-200">{longMode === 'lp64' ? '8 bytes' : '4 bytes'}</td>
              <td className="px-3 py-2 text-xs text-mist-300">depends on the platform</td>
              <td className="px-3 py-2 text-xs text-amber-300/90">Same source can differ between Windows and Linux!</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-xs leading-5 text-mist-500">
        The C++ standard sets <em>minimum</em> sizes, not exact ones. Use fixed-width types from{' '}
        <MonoLine tone="cyan">&lt;cstdint&gt;</MonoLine> (<MonoLine tone="cyan">int32_t</MonoLine>,{' '}
        <MonoLine tone="cyan">uint64_t</MonoLine>) when the exact width matters.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Arithmetic lab                                                      */
/* ------------------------------------------------------------------ */

export function ArithmeticDemo({ a: initialA = 7, b: initialB = 2 }: { a?: number; b?: number }) {
  const [a, setA] = useState(initialA);
  const [b, setB] = useState(initialB);
  const zero = b === 0;

  const rows = [
    { op: 'a + b', intResult: zero ? '–' : String(a + b), note: 'addition' },
    { op: 'a - b', intResult: zero ? '–' : String(a - b), note: 'subtraction' },
    { op: 'a * b', intResult: zero ? '–' : String(a * b), note: 'multiplication' },
    { op: 'a / b', intResult: zero ? 'undefined' : String(Math.trunc(a / b)), note: 'integer division truncates toward zero' },
    { op: 'a % b', intResult: zero ? 'undefined' : String(a % b), note: 'remainder has the sign of a' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        <RangeField label="int a" value={a} min={-20} max={20} onChange={setA} />
        <RangeField label="int b" value={b} min={-10} max={10} onChange={setB} />
      </div>
      <div className="overflow-x-auto rounded-xl border border-white/[0.07]">
        <table className="w-full min-w-[420px] text-left text-sm">
          <thead className="bg-white/[0.03] text-[11px] uppercase tracking-[0.12em] text-mist-500">
            <tr>
              <th className="px-3 py-2 font-medium">Expression</th>
              <th className="px-3 py-2 font-medium">int result</th>
              <th className="px-3 py-2 font-medium">double result</th>
              <th className="px-3 py-2 font-medium">Why</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.op} className="border-t border-white/[0.05]">
                <td className="px-3 py-2 font-mono text-xs text-cyan-300">{row.op}</td>
                <td className="px-3 py-2 font-mono text-xs font-semibold text-lime-300">{row.intResult}</td>
                <td className="px-3 py-2 font-mono text-xs text-mist-300">
                  {zero ? '–' : row.op === 'a % b' ? 'not defined for doubles' : String(row.op === 'a + b' ? a + b : row.op === 'a - b' ? a - b : row.op === 'a * b' ? a * b : a / b)}
                </td>
                <td className="px-3 py-2 text-xs text-mist-500">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {zero ? (
        <p className="rounded-lg border border-rose-400/25 bg-rose-400/[0.06] px-3 py-2 text-xs leading-5 text-rose-200">
          Dividing or taking a remainder by zero is undefined behaviour in C++. Always check the divisor before you
          divide.
        </p>
      ) : a % b !== 0 && a < 0 ? (
        <p className="rounded-lg border border-amber-400/25 bg-amber-400/[0.06] px-3 py-2 text-xs leading-5 text-amber-200">
          With a negative dividend, the remainder keeps the sign of <MonoLine tone="amber">a</MonoLine>: {a} % {b} ={' '}
          {a % b}. (Python would give a non-negative remainder instead.)
        </p>
      ) : (
        <p className="text-xs leading-5 text-mist-500">
          Try <MonoLine tone="cyan">a = -7</MonoLine> to see how integer division and modulo treat negatives.
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Conversion lab                                                      */
/* ------------------------------------------------------------------ */

export function ConversionDemo({ value: initialValue = 7 }: { value?: number }) {
  const [n, setN] = useState(initialValue);
  const [d, setD] = useState(7.75);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-white/[0.07] bg-ink-900/60 p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-300">int → double (widening, safe)</p>
          <RangeField label="int n" value={n} min={-20} max={20} onChange={setN} />
          <div className="mt-3 space-y-1.5 font-mono text-xs">
            <div className="text-mist-400">int n = <span className="text-cyan-300">{n}</span>;</div>
            <div className="text-mist-400">double d = n; <span className="text-mist-600">// implicit</span></div>
            <div className="text-lime-300">d = {Number(n).toFixed(1)} <span className="text-mist-600">// exact for this range</span></div>
            <div className="text-mist-400">static_cast&lt;double&gt;(n) = {Number(n).toFixed(1)}</div>
          </div>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-ink-900/60 p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-300">double → int (narrowing, loses the fraction)</p>
          <RangeField label="double d" value={d} min={-10} max={10} step={0.25} onChange={setD} />
          <div className="mt-3 space-y-1.5 font-mono text-xs">
            <div className="text-mist-400">double d = <span className="text-cyan-300">{d.toFixed(2)}</span>;</div>
            <div className="text-mist-400">int trunc = static_cast&lt;int&gt;(d);</div>
            <div className="text-lime-300">trunc = {Math.trunc(d)}</div>
            <div className="text-amber-300">
              rounded = {d >= 0 ? Math.floor(d + 0.5) : Math.ceil(d - 0.5)}{' '}
              <span className="text-mist-600">// std::lround(d) rounds to nearest</span>
            </div>
          </div>
        </div>
      </div>
      <p className="text-xs leading-5 text-mist-500">
        Narrowing with <MonoLine tone="cyan">static_cast</MonoLine> truncates toward zero:{' '}
        <MonoLine tone="amber">static_cast&lt;int&gt;(-2.9)</MonoLine> is <MonoLine tone="lime">-2</MonoLine>, not -3. It is
        your job to decide whether to truncate or round.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Logic lab                                                           */
/* ------------------------------------------------------------------ */

export function LogicDemo() {
  const [p, setP] = useState(true);
  const [q, setQ] = useState(false);
  const [b, setB] = useState(0);

  const combos = [
    { p: true, q: true },
    { p: true, q: false },
    { p: false, q: true },
    { p: false, q: false },
  ];
  const bool = (value: boolean) => (value ? 'true' : 'false');

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-white/[0.07]">
        <table className="w-full min-w-[420px] text-left text-sm">
          <thead className="bg-white/[0.03] text-[11px] uppercase tracking-[0.12em] text-mist-500">
            <tr>
              <th className="px-3 py-2 font-medium">p</th>
              <th className="px-3 py-2 font-medium">q</th>
              <th className="px-3 py-2 font-medium">!p</th>
              <th className="px-3 py-2 font-medium">p &amp;&amp; q</th>
              <th className="px-3 py-2 font-medium">p || q</th>
            </tr>
          </thead>
          <tbody>
            {combos.map((row) => {
              const active = row.p === p && row.q === q;
              return (
                <tr
                  key={`${row.p}-${row.q}`}
                  onClick={() => {
                    setP(row.p);
                    setQ(row.q);
                  }}
                  className={cn(
                    'cursor-pointer border-t border-white/[0.05] transition-colors',
                    active ? 'bg-cyan-400/[0.1]' : 'hover:bg-white/[0.03]',
                  )}
                >
                  <td className="px-3 py-2 font-mono text-xs text-mist-200">{bool(row.p)}</td>
                  <td className="px-3 py-2 font-mono text-xs text-mist-200">{bool(row.q)}</td>
                  <td className="px-3 py-2 font-mono text-xs text-amber-300">{bool(!row.p)}</td>
                  <td className="px-3 py-2 font-mono text-xs font-semibold text-lime-300">{bool(row.p && row.q)}</td>
                  <td className="px-3 py-2 font-mono text-xs font-semibold text-cyan-300">{bool(row.p || row.q)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-mist-500">Click a row to select that combination. The highlighted row is the current one.</p>

      <div className="rounded-xl border border-white/[0.07] bg-ink-900/60 p-3.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-violet-300">Short-circuit evaluation</p>
        <RangeField label="int b" value={b} min={0} max={8} onChange={setB} />
        <div className="mt-2 space-y-1.5 font-mono text-xs">
          <div className="text-mist-300">if (b != 0 &amp;&amp; 10 / b &gt; 2)</div>
          {b === 0 ? (
            <div className="text-lime-300">
              b != 0 is false → <span className="text-amber-300">10 / b is never evaluated</span> → no division by zero → condition is false
            </div>
          ) : (
            <div className="text-lime-300">
              b != 0 is true → evaluates 10 / b = {Math.trunc(10 / b)} → {10 / b > 2 ? 'true' : 'false'}
            </div>
          )}
        </div>
        <p className="mt-2 text-xs leading-5 text-mist-500">
          &amp;&amp; stops at the first false operand; || stops at the first true operand. Put the cheap safety check on
          the left.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Branch lab                                                          */
/* ------------------------------------------------------------------ */

type BranchKind = 'grade' | 'sign' | 'year';

const BRANCH_PROGRAMS: Record<
  BranchKind,
  { lines: string[]; min: number; max: number; initial: number; evaluate: (v: number) => { branch: number; output: string; condition: string } }
> = {
  grade: {
    lines: [
      'int score;',
      'if (score >= 90)      std::cout << "Grade A";',
      'else if (score >= 80) std::cout << "Grade B";',
      'else if (score >= 70) std::cout << "Grade C";',
      'else if (score >= 60) std::cout << "Grade D";',
      'else                  std::cout << "Grade F";',
    ],
    min: 0,
    max: 100,
    initial: 84,
    evaluate: (v) => {
      if (v >= 90) return { branch: 1, output: 'Grade A', condition: `${v} >= 90 → true` };
      if (v >= 80) return { branch: 2, output: 'Grade B', condition: `${v} >= 90 → false; ${v} >= 80 → true` };
      if (v >= 70) return { branch: 3, output: 'Grade C', condition: `${v} >= 70 → true` };
      if (v >= 60) return { branch: 4, output: 'Grade D', condition: `${v} >= 60 → true` };
      return { branch: 5, output: 'Grade F', condition: 'every test is false → else' };
    },
  },
  sign: {
    lines: [
      'int value;',
      'if (value > 0)       std::cout << "positive";',
      'else if (value < 0)  std::cout << "negative";',
      'else                 std::cout << "zero";',
    ],
    min: -10,
    max: 10,
    initial: 0,
    evaluate: (v) => {
      if (v > 0) return { branch: 1, output: 'positive', condition: `${v} > 0 → true` };
      if (v < 0) return { branch: 2, output: 'negative', condition: `${v} > 0 → false; ${v} < 0 → true` };
      return { branch: 3, output: 'zero', condition: `${v} > 0 → false; ${v} < 0 → false → else` };
    },
  },
  year: {
    lines: [
      'int year;',
      'bool leap = (year % 400 == 0) ||',
      '            (year % 4 == 0 && year % 100 != 0);',
      'std::cout << (leap ? "Leap year" : "Common year");',
    ],
    min: 1600,
    max: 2100,
    initial: 1900,
    evaluate: (v) => {
      const by400 = v % 400 === 0;
      const by4 = v % 4 === 0;
      const by100 = v % 100 === 0;
      const leap = by400 || (by4 && !by100);
      return {
        branch: leap ? 1 : 2,
        output: leap ? 'Leap year' : 'Common year',
        condition: `${v} % 400 == 0 → ${by400}; ${v} % 4 == 0 → ${by4}; ${v} % 100 == 0 → ${by100}`,
      };
    },
  },
};

export function BranchDemo({ kind = 'grade', value: initialValue }: { kind?: BranchKind; value?: number }) {
  const program = BRANCH_PROGRAMS[kind];
  const [value, setValue] = useState(initialValue ?? program.initial);
  const result = useMemo(() => program.evaluate(value), [program, value]);

  return (
    <div className="space-y-4">
      <RangeField label="input value" value={value} min={program.min} max={program.max} onChange={setValue} />
      <div className="grid gap-3 lg:grid-cols-2">
        <CodePanel lines={program.lines} highlight={result.branch} />
        <div className="flex flex-col justify-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.05] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-300">Which line runs?</p>
          <p className="text-xs leading-5 text-mist-300">{result.condition}</p>
          <p className="mt-1 font-mono text-sm text-lime-300">output: {result.output}</p>
          <p className="text-xs leading-5 text-mist-500">
            Only the first matching branch runs; the rest are skipped. Order matters: put the most specific test
            first.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Array index lab                                                     */
/* ------------------------------------------------------------------ */

export function ArrayIndexDemo({ values: initialValues }: { values?: number[] }) {
  const values = initialValues && initialValues.length > 0 ? initialValues : [10, 20, 30, 40, 50];
  const [index, setIndex] = useState(0);
  const base = 0x7ffd0a40;
  const inBounds = index < values.length;
  const onePast = index === values.length;
  const address = `0x${(base + index * 4).toString(16)}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-1.5">
        {values.map((value, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIndex(i)}
            aria-pressed={index === i}
            className={cn(
              'flex w-16 flex-col items-center rounded-xl border px-2 py-2.5 font-mono transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
              index === i
                ? 'border-cyan-400/60 bg-cyan-400/[0.15] text-cyan-100'
                : 'border-white/10 bg-white/[0.03] text-mist-200 hover:border-white/25',
            )}
          >
            <span className="text-[10px] text-mist-500">index {i}</span>
            <span className="text-base font-semibold">{value}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => setIndex(values.length)}
          aria-pressed={index === values.length}
          className={cn(
            'flex w-16 flex-col items-center rounded-xl border border-dashed px-2 py-2.5 font-mono transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
            index === values.length ? 'border-amber-400/60 bg-amber-400/[0.1] text-amber-200' : 'border-white/15 text-mist-500 hover:border-amber-400/40',
          )}
        >
          <span className="text-[10px]">index {values.length}</span>
          <span className="text-base">?</span>
        </button>
        <button
          type="button"
          onClick={() => setIndex(values.length + 2)}
          aria-pressed={index === values.length + 2}
          className={cn(
            'flex w-16 flex-col items-center rounded-xl border border-dashed px-2 py-2.5 font-mono transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
            index === values.length + 2 ? 'border-rose-400/60 bg-rose-400/[0.1] text-rose-200' : 'border-white/15 text-mist-500 hover:border-rose-400/40',
          )}
        >
          <span className="text-[10px]">index {values.length + 2}</span>
          <span className="text-base">?</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <RangeField label="index i" value={index} min={0} max={values.length + 2} onChange={setIndex} />
      </div>

      <div
        className={cn(
          'rounded-xl border p-3.5 font-mono text-xs leading-6',
          inBounds
            ? 'border-lime-400/25 bg-lime-400/[0.05] text-lime-200'
            : onePast
              ? 'border-amber-400/25 bg-amber-400/[0.06] text-amber-200'
              : 'border-rose-400/25 bg-rose-400/[0.06] text-rose-200',
        )}
      >
        <div>
          int a[{values.length}] = {'{'}…{'}'}; <span className="text-mist-500">// base address {`0x${base.toString(16)}`}</span>
        </div>
        <div>
          &amp;a[{index}] = base + {index} × sizeof(int) = {`0x${base.toString(16)}`} + {index * 4} = {address}
        </div>
        {inBounds ? (
          <div>
            a[{index}] = *(&amp;a[0] + {index}) = <span className="font-semibold">{values[index]}</span>{' '}
            <span className="text-lime-300/80">✓ in bounds</span>
          </div>
        ) : onePast ? (
          <div>
            <TriangleAlert className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
            One past the end: you may form this pointer, but <strong>never read or write it</strong>. It is the
            &ldquo;end&rdquo; marker for loops.
          </div>
        ) : (
          <div>
            <TriangleAlert className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
            Out of bounds: there is no int here. Reading it is <strong>undefined behaviour</strong>. The program could
            print garbage, crash, or appear to work.
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Vector operations lab                                               */
/* ------------------------------------------------------------------ */

interface VectorState {
  items: number[];
  capacity: number;
  caption: string;
  lastOp?: 'push' | 'pop' | 'insert' | 'erase';
}

export function VectorOpsDemo({ initial }: { initial?: number[] }) {
  const start = initial && initial.length > 0 ? initial : [3, 1, 4];
  const [state, setState] = useState<VectorState>({
    items: [...start],
    capacity: Math.max(4, start.length),
    caption: 'A std::vector owns a contiguous block on the heap. size() is how many elements it holds; capacity() is how many fit before it must reallocate.',
  });
  const [nextValue, setNextValue] = useState(5);

  const pushBack = () => {
    setState((prev) => {
      const items = [...prev.items, nextValue];
      let capacity = prev.capacity;
      let caption = `push_back(${nextValue}): one element appended. size is now ${items.length}, still within capacity, so no reallocation (amortised O(1)).`;
      if (items.length > capacity) {
        capacity = prev.capacity * 2;
        caption = `push_back(${nextValue}) exceeded capacity ${prev.capacity} → the vector allocates a new block of ${capacity} and moves everything. Growing doubles capacity, so push_back is amortised O(1).`;
      }
      return { items, capacity, caption, lastOp: 'push' };
    });
    setNextValue((v) => v + 2);
  };

  const popBack = () => {
    setState((prev) => {
      if (prev.items.length === 0) return { ...prev, caption: 'pop_back on an empty vector is undefined behaviour. Always check empty() first.' };
      const removed = prev.items[prev.items.length - 1];
      return {
        items: prev.items.slice(0, -1),
        capacity: prev.capacity,
        caption: `pop_back() removed ${removed}. The element is destroyed, but capacity stays ${prev.capacity}; memory is not returned until the vector is destroyed or shrunk.`,
        lastOp: 'pop',
      };
    });
  };

  const insertAt = () => {
    setState((prev) => {
      const at = Math.min(1, prev.items.length);
      const items = [...prev.items.slice(0, at), nextValue, ...prev.items.slice(at)];
      let capacity = prev.capacity;
      if (items.length > capacity) capacity = prev.capacity * 2;
      return {
        items,
        capacity,
        caption: `insert(begin() + ${at}, ${nextValue}): everything from index ${at} onward shifts right (O(n)). Prefer push_back when order does not matter.`,
        lastOp: 'insert',
      };
    });
    setNextValue((v) => v + 2);
  };

  const eraseAt = () => {
    setState((prev) => {
      if (prev.items.length === 0) return { ...prev, caption: 'Nothing to erase: the vector is empty.' };
      const at = Math.min(1, prev.items.length - 1);
      const removed = prev.items[at];
      const items = [...prev.items.slice(0, at), ...prev.items.slice(at + 1)];
      return {
        items,
        capacity: prev.capacity,
        caption: `erase(begin() + ${at}) removed ${removed}; later elements shift left (O(n)). Erasing from the end is O(1).`,
        lastOp: 'erase',
      };
    });
  };

  const reset = () => {
    setState({ items: [...start], capacity: Math.max(4, start.length), caption: 'Reset.' });
    setNextValue(5);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" size="sm" onClick={pushBack}>
          push_back({nextValue})
        </Button>
        <Button variant="secondary" size="sm" onClick={insertAt}>
          insert at 1 ({nextValue})
        </Button>
        <Button variant="secondary" size="sm" onClick={popBack}>
          pop_back()
        </Button>
        <Button variant="secondary" size="sm" onClick={eraseAt}>
          erase at 1
        </Button>
        <Button variant="ghost" size="sm" onClick={reset}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
        </Button>
      </div>

      <div className="rounded-xl border border-white/[0.07] bg-ink-900/60 p-4">
        <div className="mb-3 flex flex-wrap gap-4 font-mono text-xs">
          <span className="text-mist-400">
            size() = <span className="text-cyan-300">{state.items.length}</span>
          </span>
          <span className="text-mist-400">
            capacity() = <span className="text-amber-300">{state.capacity}</span>
          </span>
          <span className="text-mist-500">data() → contiguous on the heap</span>
        </div>
        <div className="flex min-h-[52px] flex-wrap gap-1.5" aria-label={`Vector contents: ${state.items.join(', ') || 'empty'}`}>
          {state.items.map((item, i) => (
            <span
              key={`${i}-${item}`}
              className={cn(
                'flex h-12 w-12 flex-col items-center justify-center rounded-lg border font-mono text-sm font-semibold',
                i === state.items.length - 1 && state.lastOp === 'push'
                  ? 'border-cyan-400/60 bg-cyan-400/[0.15] text-cyan-100'
                  : 'border-white/10 bg-white/[0.04] text-mist-100',
              )}
            >
              {item}
              <span className="text-[9px] font-normal text-mist-500">[{i}]</span>
            </span>
          ))}
          {Array.from({ length: Math.max(0, state.capacity - state.items.length) }, (_, i) => (
            <span
              key={`empty-${i}`}
              className="flex h-12 w-12 items-center justify-center rounded-lg border border-dashed border-white/10 font-mono text-[10px] text-mist-600"
            >
              spare
            </span>
          ))}
        </div>
      </div>
      <p className="flex items-start gap-2 text-xs leading-5 text-mist-300">
        <Braces className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
        {state.caption}
      </p>
    </div>
  );
}
