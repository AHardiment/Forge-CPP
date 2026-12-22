import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  Code2,
  FlaskConical,
  Gauge,
  Layers,
  Lightbulb,
  Network,
  Sigma,
  Timer,
  TriangleAlert,
  X,
  XCircle,
} from 'lucide-react';
import {
  DSA_ALGORITHMS,
  DSA_COMPLEXITY_TABLE,
  DSA_STRUCTURES,
  type DsaAlgorithm,
  type DsaStructure,
} from '@/data/dsa';
import { LIBRARY_PROBLEMS, PROBLEM_MAP } from '@/data/curriculum/problems';
import { DIFFICULTY_META, type Tone } from '@/lib/content';
import { Badge, PageHeader, Segmented } from '@/components/ui';
import { cn } from '@/lib/utils';

type DsaTab = 'structures' | 'algorithms' | 'complexity';
type Accent = 'cyan' | 'lime' | 'amber' | 'rose' | 'violet' | 'sky';
type IconComponent = typeof Network;

/* ------------------------------------------------------------------ */
/* Shared styling helpers                                              */
/* ------------------------------------------------------------------ */

/**
 * Colour a Big-O string by its leading growth rate (the first O(...) token):
 * O(1) lime, O(log n) cyan, O(n log n) sky, O(n) amber, worse rose.
 */
function complexityTone(value: string): string {
  const first = value.match(/O\([^)]*\)/i);
  const v = (first ? first[0] : value).toLowerCase();
  if (v.includes('n log') || v.includes('log range')) {
    return 'border-sky-400/25 bg-sky-400/[0.08] text-sky-400';
  }
  if (v.includes('log')) {
    return 'border-cyan-400/25 bg-cyan-400/[0.08] text-cyan-300';
  }
  if (v.includes('o(1)') || v.includes('o(l)') || v.includes('o(|p|')) {
    return 'border-lime-400/25 bg-lime-400/[0.08] text-lime-300';
  }
  if (v.includes('2^') || v.includes('n!') || v.includes('n²') || v.includes('n^2') || v.includes('b^d')) {
    return 'border-rose-400/25 bg-rose-400/[0.08] text-rose-300';
  }
  if (v.includes('o(n') || v.includes('v + e') || v.includes('depth') || v.includes('states') || v.includes('o(k')) {
    return 'border-amber-400/25 bg-amber-400/[0.08] text-amber-300';
  }
  return 'border-white/10 bg-white/[0.04] text-mist-300';
}

const DOT: Record<Tone, string> = {
  neutral: 'bg-mist-400',
  cyan: 'bg-cyan-400',
  lime: 'bg-lime-400',
  amber: 'bg-amber-400',
  rose: 'bg-rose-400',
  violet: 'bg-violet-400',
  sky: 'bg-sky-400',
};

const LINK_ACTION =
  'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-mist-300 transition-colors hover:bg-white/[0.05] hover:text-mist-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70';
const LINK_SUBTLE =
  'inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-mist-300 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70';

function ComplexityChip({ label, value }: { label: string; value: string }) {
  return (
    <span
      className={cn(
        'inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 rounded-lg border px-2 py-1 text-left',
        complexityTone(value),
      )}
    >
      <span className="text-[10px] font-semibold uppercase tracking-[0.12em] opacity-70">{label}</span>
      <span className="font-mono text-[11px] font-medium leading-5">{value}</span>
    </span>
  );
}

function ProblemChip({ id }: { id: string }) {
  const problem = PROBLEM_MAP[id];
  if (!problem) return null;
  const meta = DIFFICULTY_META[problem.difficulty];
  return (
    <Link
      to={`/challenges/${problem.id}?source=dsa`}
      title={`${meta.label} · about ${problem.estimatedMinutes} min · ${problem.xp} XP`}
      className="group inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] py-1 pl-2 pr-2.5 text-xs text-mist-200 transition-colors hover:border-cyan-400/40 hover:bg-cyan-400/[0.07] hover:text-mist-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
    >
      <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', DOT[meta.tone])} aria-hidden="true" />
      <span className="min-w-0">{problem.title}</span>
      <ArrowRight
        className="h-3 w-3 shrink-0 text-mist-600 transition-transform group-hover:translate-x-0.5 group-hover:text-cyan-300"
        aria-hidden="true"
      />
    </Link>
  );
}

function RelatedProblems({ ids, fallback }: { ids: string[]; fallback: string }) {
  if (ids.length === 0) {
    return <p className="text-xs leading-5 text-mist-500">{fallback}</p>;
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {ids.map((id) => (
        <ProblemChip key={id} id={id} />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tabs                                                                */
/* ------------------------------------------------------------------ */

const TABS: { value: DsaTab; label: string; icon: IconComponent }[] = [
  { value: 'structures', label: 'Data structures', icon: Boxes },
  { value: 'algorithms', label: 'Algorithms', icon: Sigma },
  { value: 'complexity', label: 'Complexity', icon: Gauge },
];

const QUICK_LINKS: { to: string; title: string; blurb: string; icon: IconComponent; accent: Accent }[] = [
  {
    to: '/lab/complexity',
    title: 'Complexity Playground',
    blurb: 'Slide n and watch O(n log n) pull away from O(n²).',
    icon: Gauge,
    accent: 'cyan',
  },
  {
    to: '/lab/sorting',
    title: 'Sorting Lab',
    blurb: 'Step through six sorting algorithms swap by swap.',
    icon: Layers,
    accent: 'lime',
  },
  {
    to: '/lab/structures',
    title: 'Structure Explorer',
    blurb: 'Insert, delete, search and traverse live structures.',
    icon: Boxes,
    accent: 'violet',
  },
  {
    to: '/challenges',
    title: 'Practise problems',
    blurb: `Apply each idea on ${LIBRARY_PROBLEMS.length} graded challenges.`,
    icon: Code2,
    accent: 'amber',
  },
];

const ACCENT_STYLE: Record<Accent, string> = {
  cyan: 'text-mist-500',
  lime: 'text-mist-500',
  amber: 'text-mist-500',
  violet: 'text-mist-500',
  rose: 'text-mist-500',
  sky: 'text-mist-500',
};

/* ------------------------------------------------------------------ */
/* Structures tab                                                      */
/* ------------------------------------------------------------------ */

function OperationTable({ structure }: { structure: DsaStructure }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-white/[0.07]">
      <table className="w-full min-w-[470px] text-left text-xs">
        <thead className="bg-white/[0.03] text-[10px] uppercase tracking-[0.12em] text-mist-500">
          <tr>
            <th scope="col" className="px-3 py-2 font-medium">
              Operation
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              Average
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              Worst
            </th>
          </tr>
        </thead>
        <tbody>
          {structure.operations.map((op) => (
            <tr key={op.name} className="border-t border-white/[0.05] align-top">
              <td className="px-3 py-2">
                <span className="font-medium text-mist-100">{op.name}</span>
                {op.note ? <span className="mt-0.5 block text-[11px] leading-4 text-mist-500">{op.note}</span> : null}
              </td>
              <td className="whitespace-nowrap px-3 py-2">
                <span className={cn('inline-block rounded-md border px-1.5 py-0.5 font-mono text-[11px]', complexityTone(op.average))}>
                  {op.average}
                </span>
              </td>
              <td className="whitespace-nowrap px-3 py-2">
                <span className={cn('inline-block rounded-md border px-1.5 py-0.5 font-mono text-[11px]', complexityTone(op.worst))}>
                  {op.worst}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StructureCard({ structure }: { structure: DsaStructure }) {
  return (
    <article className="forge-panel flex flex-col overflow-hidden">
      <div className="flex-1 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold leading-snug text-mist-50">{structure.name}</h2>
            <p className="mt-0.5 text-xs font-medium text-cyan-300/90">{structure.tagline}</p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/[0.07] text-cyan-300">
            <Network className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>

        <p className="mt-3 text-sm leading-6 text-mist-300">{structure.description}</p>

        <OperationTable structure={structure} />

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <section className="rounded-xl border border-lime-400/15 bg-lime-400/[0.03] p-3.5">
            <h3 className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-lime-300">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Use it when
            </h3>
            <ul className="mt-2 space-y-1.5">
              {structure.useWhen.map((item) => (
                <li key={item} className="flex gap-2 text-xs leading-5 text-mist-300">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lime-400/80" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-xl border border-rose-400/15 bg-rose-400/[0.03] p-3.5">
            <h3 className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-rose-300">
              <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" /> Avoid when
            </h3>
            <ul className="mt-2 space-y-1.5">
              {structure.avoidWhen.map((item) => (
                <li key={item} className="flex gap-2 text-xs leading-5 text-mist-300">
                  <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400/80" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="mt-4">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">Practice it</h3>
          <div className="mt-2">
            <RelatedProblems
              ids={structure.problemIds}
              fallback="No dedicated challenge in the library yet. Explore the visualiser and come back to this structure later."
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] bg-ink-900/40 px-5 py-3">
        {structure.visualisation ? (
          <Link to={`/lab/${structure.visualisation}`} className={LINK_ACTION}>
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" /> Open visualiser
          </Link>
        ) : null}
        {structure.topicId ? (
          <Link to={`/flashcards/review?topic=${structure.topicId}`} className={LINK_SUBTLE}>
            <Layers className="h-3.5 w-3.5" aria-hidden="true" /> Revise with flashcards
          </Link>
        ) : null}
      </div>
    </article>
  );
}

function StructuresTab() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-white/[0.07] bg-ink-900/50 px-4 py-3 text-xs text-mist-400">
        <span className="font-medium text-mist-300">Complexity key</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-lime-400" aria-hidden="true" /> O(1) constant
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-cyan-400" aria-hidden="true" /> O(log n) logarithmic
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" /> O(n) linear
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-400" aria-hidden="true" /> O(n²) or worse
        </span>
        <span className="ml-auto hidden items-center gap-1.5 sm:inline-flex">
          <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" /> problem dot = difficulty
        </span>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {DSA_STRUCTURES.map((structure) => (
          <StructureCard key={structure.id} structure={structure} />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Algorithms tab                                                      */
/* ------------------------------------------------------------------ */

const ALGORITHM_CATEGORIES: DsaAlgorithm['category'][] = [
  'Complexity',
  'Searching',
  'Sorting',
  'Patterns',
  'Graphs',
  'Dynamic Programming',
];

function categoryTone(category: DsaAlgorithm['category']): Tone {
  switch (category) {
    case 'Complexity':
      return 'violet';
    case 'Searching':
      return 'cyan';
    case 'Sorting':
      return 'lime';
    case 'Patterns':
      return 'amber';
    case 'Graphs':
      return 'sky';
    default:
      return 'rose';
  }
}

function AlgorithmCard({ algorithm }: { algorithm: DsaAlgorithm }) {
  return (
    <article className="forge-panel flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-lg font-semibold leading-snug text-mist-50">{algorithm.name}</h2>
        <Badge tone={categoryTone(algorithm.category)} className="shrink-0">
          {algorithm.category}
        </Badge>
      </div>

      <p className="mt-2.5 text-sm leading-6 text-mist-300">{algorithm.idea}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <ComplexityChip label="Time" value={algorithm.time} />
        <ComplexityChip label="Space" value={algorithm.space} />
      </div>

      <div className="mt-4">
        <h3 className="flex items-center gap-1.5 text-xs font-medium text-mist-500">
          <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" /> Recognise it when…
        </h3>
        <ul className="mt-2 space-y-1.5">
          {algorithm.recognise.map((cue) => (
            <li key={cue} className="flex gap-2 text-sm leading-6 text-mist-300">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-mist-500" aria-hidden="true" />
              <span>{cue}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4">
        <h3 className="text-xs font-medium text-mist-500">Practise it</h3>
        <div className="mt-2">
          <RelatedProblems
            ids={algorithm.problemIds}
            fallback="No dedicated challenge yet. Use the visualiser, then explain the pattern out loud from memory."
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
        {algorithm.visualisation ? (
          <Link to={`/lab/${algorithm.visualisation}`} className={LINK_ACTION}>
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" /> Open visualiser
          </Link>
        ) : null}
        {algorithm.topicId ? (
          <Link to={`/flashcards/review?topic=${algorithm.topicId}`} className={LINK_SUBTLE}>
            <Layers className="h-3.5 w-3.5" aria-hidden="true" /> Revise with flashcards
          </Link>
        ) : null}
      </div>
    </article>
  );
}

function AlgorithmsTab() {
  return (
    <div className="space-y-8">
      {ALGORITHM_CATEGORIES.map((category) => {
        const items = DSA_ALGORITHMS.filter((algorithm) => algorithm.category === category);
        if (items.length === 0) return null;
        return (
          <section key={category} aria-labelledby={`algo-${category}`}>
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              <span className={cn('h-2 w-2 rounded-full', DOT[categoryTone(category)])} aria-hidden="true" />
              <h2 id={`algo-${category}`} className="font-display text-xl font-semibold text-mist-50">
                {category}
              </h2>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-mist-400">
                {items.length} {items.length === 1 ? 'technique' : 'techniques'}
              </span>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {items.map((algorithm) => (
                <AlgorithmCard key={algorithm.id} algorithm={algorithm} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Complexity tab                                                      */
/* ------------------------------------------------------------------ */

function ComplexityTab() {
  return (
    <div className="space-y-5">
      <section className="forge-panel-glow overflow-hidden p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-300">
              <Timer className="h-4 w-4" aria-hidden="true" /> Complexity cheat sheet
            </div>
            <h2 className="mt-2 font-display text-2xl font-semibold text-mist-50">
              Big-O is a growth rate, not a stopwatch
            </h2>
            <p className="mt-2 text-sm leading-6 text-mist-400">
              Big-O tells you how the work grows as the input grows. Read the constraints first: n up to 10⁵ usually
              asks for O(n log n) or better, while n up to 20 is a hint that exponential search is allowed. Then pick
              the simplest algorithm whose growth fits.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link to="/lab/complexity" className={LINK_ACTION}>
              <Gauge className="h-3.5 w-3.5" aria-hidden="true" /> Open the playground
            </Link>
            <Link to="/flashcards/review?topic=big-o" className={LINK_SUBTLE}>
              <Layers className="h-3.5 w-3.5" aria-hidden="true" /> Revise Big-O cards
            </Link>
          </div>
        </div>
      </section>

      <div className="overflow-x-auto rounded-2xl border border-white/[0.07] bg-ink-850/80 shadow-panel">
        <table className="w-full min-w-[680px] text-left text-sm">
          <caption className="sr-only">Common Big-O growth rates with plain-language meaning and examples</caption>
          <thead className="bg-white/[0.03] text-[10px] uppercase tracking-[0.14em] text-mist-500">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">
                Complexity
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                What it means
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Where you meet it
              </th>
            </tr>
          </thead>
          <tbody>
            {DSA_COMPLEXITY_TABLE.map((row) => (
              <tr key={row.name} className="border-t border-white/[0.06] align-top transition-colors hover:bg-white/[0.02]">
                <td className="whitespace-nowrap px-4 py-3.5">
                  <span
                    className={cn(
                      'inline-block rounded-lg border px-2.5 py-1 font-mono text-sm font-semibold',
                      complexityTone(row.name),
                    )}
                  >
                    {row.name}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-sm leading-6 text-mist-200">{row.growth}</td>
                <td className="px-4 py-3.5 text-sm leading-6 text-mist-400">{row.example}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <section className="forge-panel p-5">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-mist-50">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-violet-400/25 bg-violet-400/10 text-violet-300">
              <Sigma className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            Drop constants and lower terms
          </h3>
          <p className="mt-2.5 text-sm leading-6 text-mist-400">
            <span className="font-mono text-xs text-mist-200">3n² + 5n + 100</span> becomes{' '}
            <span className="font-mono text-xs text-lime-300">O(n²)</span>: for large n the n² term dominates. Likewise{' '}
            <span className="font-mono text-xs text-mist-200">2n</span> and{' '}
            <span className="font-mono text-xs text-mist-200">n + 7</span> are both O(n).
          </p>
        </section>

        <section className="forge-panel p-5">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-mist-50">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-amber-400/25 bg-amber-400/10 text-amber-300">
              <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            Big-O hides real costs
          </h3>
          <p className="mt-2.5 text-sm leading-6 text-mist-400">
            Constants, cache locality, allocations and input distribution still matter. A vector scan can beat a linked
            list walk at the same O(n). Big-O is the first filter, not the only one.
          </p>
        </section>

        <section className="forge-panel p-5">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-mist-50">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-cyan-400/25 bg-cyan-400/10 text-cyan-300">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            Analyse time and space
          </h3>
          <p className="mt-2.5 text-sm leading-6 text-mist-400">
            Space counts extra memory: new arrays, hash maps and the recursion stack. An O(n) algorithm that allocates
            two arrays uses O(n) space; a recursive DFS on a chain of n nodes uses O(n) stack space. State both in an
            interview.
          </p>
        </section>
      </div>

      <p className="flex items-start gap-2 rounded-xl border border-white/[0.07] bg-ink-900/50 px-4 py-3 text-xs leading-5 text-mist-500">
        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mist-500" aria-hidden="true" />
        Wrong complexity is a common interview miss: check nested loops, calls to library functions inside loops
        (sorting inside a loop is O(n² log n)) and string concatenation in a loop. When in doubt, count how many times
        the innermost statement runs.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function DsaHubPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const tab: DsaTab = tabParam === 'algorithms' || tabParam === 'complexity' ? tabParam : 'structures';

  const setTab = (next: DsaTab) => {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        if (next === 'structures') params.delete('tab');
        else params.set('tab', next);
        return params;
      },
      { replace: true },
    );
  };

  return (
    <div>
      <PageHeader
        eyebrow="Data structures & algorithms"
        title="DSA Hub"
        description="Know which structure answers the question. Every structure and technique below lists its complexity, the signals that tell you to reach for it, and where to visualise and practise it."
        actions={
          <Badge tone="violet" className="px-2.5 py-1 text-xs">
            {DSA_STRUCTURES.length} structures · {DSA_ALGORITHMS.length} techniques
          </Badge>
        }
      />

      {/* Quick links */}
      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {QUICK_LINKS.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="group forge-panel flex items-start gap-3 p-4 transition-colors hover:border-cyan-400/30 hover:bg-ink-800/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
          >
            <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border', ACCENT_STYLE[link.accent])}>
              <link.icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2 font-display text-sm font-semibold text-mist-50">
                {link.title}
                <ArrowRight
                  className="h-3.5 w-3.5 shrink-0 text-mist-600 transition-transform group-hover:translate-x-0.5 group-hover:text-cyan-300"
                  aria-hidden="true"
                />
              </span>
              <span className="mt-0.5 block text-xs leading-5 text-mist-400">{link.blurb}</span>
            </span>
          </Link>
        ))}
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Segmented<DsaTab>
          ariaLabel="DSA sections"
          value={tab}
          onChange={setTab}
          options={TABS.map((item) => ({
            value: item.value,
            label: item.label,
            icon: <item.icon aria-hidden="true" />,
            count:
              item.value === 'structures'
                ? DSA_STRUCTURES.length
                : item.value === 'algorithms'
                  ? DSA_ALGORITHMS.length
                  : DSA_COMPLEXITY_TABLE.length,
          }))}
        />
        <p className="text-xs text-mist-500">
          Problem dots: <span className="text-lime-300">beginner</span> · <span className="text-cyan-300">easy</span> ·{' '}
          <span className="text-amber-300">intermediate</span> · <span className="text-rose-300">advanced</span>
        </p>
      </div>

      {tab === 'structures' ? <StructuresTab /> : null}
      {tab === 'algorithms' ? <AlgorithmsTab /> : null}
      {tab === 'complexity' ? <ComplexityTab /> : null}
    </div>
  );
}
