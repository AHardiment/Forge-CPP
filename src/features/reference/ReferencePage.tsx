import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookMarked, Check, CheckCircle2, Search, TriangleAlert, X } from 'lucide-react';
import type { ReferenceCategory, ReferenceEntry } from '@/types';
import { referenceEntries } from '@/data/reference';
import { Badge, Button, Input, Kbd, PageHeader, Segmented } from '@/components/ui';
import { CodeBlock } from '@/components/content/code-block';
import { Markdown } from '@/components/content/markdown';
import { EmptyState } from '@/components/feedback/EmptyState';
import { type Tone } from '@/lib/content';
import { cn } from '@/lib/utils';

const CATEGORY_ORDER: ReferenceCategory[] = [
  'Syntax & Basics',
  'Control Flow',
  'Functions',
  'Memory',
  'Object-Oriented',
  'Modern C++',
  'STL Containers',
  'STL Algorithms',
  'Complexity',
  'Patterns',
];

const CATEGORY_TONE: Record<ReferenceCategory, Tone> = {
  'Syntax & Basics': 'cyan',
  'Control Flow': 'amber',
  Functions: 'lime',
  Memory: 'violet',
  'Object-Oriented': 'rose',
  'Modern C++': 'cyan',
  'STL Containers': 'lime',
  'STL Algorithms': 'sky',
  Complexity: 'violet',
  Patterns: 'amber',
};

const CATEGORY_BLURB: Record<ReferenceCategory, string> = {
  'Syntax & Basics': 'Program shape, types, operators and casts',
  'Control Flow': 'Branches and loops',
  Functions: 'Declarations, overloading, scope and recursion',
  Memory: 'Pointers, ownership, RAII and undefined behaviour',
  'Object-Oriented': 'Classes, inheritance, virtual dispatch, special members',
  'Modern C++': 'auto, lambdas, moves, optional, variant, string_view',
  'STL Containers': 'Which container to reach for, and why',
  'STL Algorithms': 'sort, find, transform, accumulate and friends',
  Complexity: 'Big-O, container costs, algorithm costs',
  Patterns: 'Two pointers, sliding window, prefix sums, BFS/DFS, DP',
};

type CategoryFilter = 'all' | ReferenceCategory;

function EntryDetail({ entry, onBack }: { entry: ReferenceEntry; onBack: () => void }) {
  return (
    <article className="forge-panel p-5 sm:p-7">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-mist-300 transition-colors hover:bg-white/[0.06] hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 lg:hidden"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> All entries
      </button>

      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={CATEGORY_TONE[entry.category]}>{entry.category}</Badge>
        {entry.since ? <Badge tone="violet">Since {entry.since}</Badge> : null}
      </div>

      <h2 className="mt-3 font-display text-2xl font-semibold leading-tight text-mist-50 sm:text-[28px]">
        {entry.title}
      </h2>
      <Markdown compact className="mt-3 text-[15px]">
        {entry.summary}
      </Markdown>

      {entry.syntax ? (
        <section className="mt-5">
          <h3 className="mb-1.5 text-xs font-medium text-mist-500">Syntax</h3>
          <pre className="overflow-x-auto rounded-xl border border-white/[0.07] bg-ink-950/80 p-3.5 font-mono text-xs leading-6 text-mist-100">
            <code>{entry.syntax}</code>
          </pre>
        </section>
      ) : null}

      <section className="mt-5">
        <h3 className="mb-1.5 text-xs font-medium text-mist-500">Example</h3>
        <CodeBlock code={entry.code} title="C++20 example" />
      </section>

      {entry.useCases?.length || entry.mistakes?.length ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {entry.useCases?.length ? (
            <section className="rounded-xl border border-lime-400/15 bg-lime-400/[0.03] p-4">
              <h3 className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-lime-300">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Use it when
              </h3>
              <ul className="mt-2.5 space-y-1.5">
                {entry.useCases.map((item) => (
                  <li key={item} className="flex gap-2 text-sm leading-6 text-mist-300">
                    <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-lime-400" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {entry.mistakes?.length ? (
            <section className="rounded-xl border border-rose-400/15 bg-rose-400/[0.03] p-4">
              <h3 className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-rose-300">
                <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" /> Common mistakes
              </h3>
              <ul className="mt-2.5 space-y-1.5">
                {entry.mistakes.map((item) => (
                  <li key={item} className="flex gap-2 text-sm leading-6 text-mist-300">
                    <X className="mt-1 h-3.5 w-3.5 shrink-0 text-rose-400" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}

      {entry.tags.length > 0 ? (
        <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-4">
          <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">Tags</span>
          {entry.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[11px] text-mist-400"
            >
              #{tag}
            </span>
          ))}
        </div>
      ) : null}
    </article>
  );
}

export default function ReferencePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const entryParam = searchParams.get('entry');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [mobileDetail, setMobileDetail] = useState(Boolean(entryParam));
  const searchRef = useRef<HTMLInputElement>(null);

  // Press "/" anywhere outside a field to jump to search.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const counts = useMemo(() => {
    const map: Partial<Record<ReferenceCategory, number>> = {};
    for (const entry of referenceEntries) {
      map[entry.category] = (map[entry.category] ?? 0) + 1;
    }
    return map;
  }, []);

  const categories = useMemo(
    () => CATEGORY_ORDER.filter((cat) => (counts[cat] ?? 0) > 0),
    [counts],
  );

  const filtered = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return referenceEntries.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (tokens.length === 0) return true;
      const haystack = [
        entry.title,
        entry.summary,
        entry.syntax ?? '',
        entry.code,
        entry.tags.join(' '),
        ...(entry.mistakes ?? []),
        ...(entry.useCases ?? []),
        entry.category,
      ]
        .join('\n')
        .toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }, [query, category]);

  const groups = useMemo(
    () =>
      CATEGORY_ORDER.map((cat) => ({
        category: cat,
        items: filtered.filter((entry) => entry.category === cat),
      })).filter((group) => group.items.length > 0),
    [filtered],
  );

  const selected = filtered.find((entry) => entry.id === entryParam) ?? filtered[0] ?? null;

  const selectEntry = (id: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('entry', id);
        return next;
      },
      { replace: true },
    );
    setMobileDetail(true);
  };

  const clearFilters = () => {
    setQuery('');
    setCategory('all');
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('entry');
        return next;
      },
      { replace: true },
    );
    setMobileDetail(false);
    searchRef.current?.focus();
  };

  return (
    <div>
      <PageHeader
        eyebrow="Look it up"
        title="Reference Library"
        description="A fast, searchable C++ cheat sheet: syntax, working examples, common mistakes and when each feature is the right tool. Press / to search while you code."
        actions={
          <Badge tone="cyan" className="px-2.5 py-1 text-xs">
            {referenceEntries.length} entries · {categories.length} sections
          </Badge>
        }
      />

      {/* Search and filters */}
      <div className="mb-5 space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-500"
            aria-hidden="true"
          />
          <Input
            ref={searchRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search the reference, e.g. vector, unique_ptr, sort comparator, getline…"
            className="h-11 pl-10 pr-24 text-[15px]"
            aria-label="Search the reference library"
            type="search"
          />
          <span className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center">
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  searchRef.current?.focus();
                }}
                className="rounded-lg p-1.5 text-mist-400 transition-colors hover:bg-white/[0.07] hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <span className="hidden items-center gap-1.5 text-[11px] text-mist-500 sm:inline-flex">
                <Kbd>/</Kbd> to search
              </span>
            )}
          </span>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Segmented<CategoryFilter>
            ariaLabel="Filter by category"
            size="sm"
            value={category}
            onChange={(next) => {
              setCategory(next);
              setMobileDetail(false);
            }}
            options={[
              { value: 'all', label: 'All', count: referenceEntries.length },
              ...categories.map((cat) => ({ value: cat as CategoryFilter, label: cat, count: counts[cat] ?? 0 })),
            ]}
          />
          <p className="shrink-0 text-xs text-mist-500" aria-live="polite">
            {filtered.length} of {referenceEntries.length} entries
            {category !== 'all' ? ` in ${category}` : ''}
            {query.trim() ? ` matching “${query.trim()}”` : ''}
          </p>
        </div>
      </div>

      {filtered.length === 0 || !selected ? (
        <EmptyState
          icon={<BookMarked aria-hidden="true" />}
          title="No entries match that search"
          description="Try a shorter term, a different spelling (for example “vector” instead of “std::vector”), or clear the filters to browse every section."
          action={
            <Button variant="primary" onClick={clearFilters}>
              Clear search and filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[310px_minmax(0,1fr)] lg:items-start">
          {/* Entry list */}
          <aside
            aria-label="Reference entries"
            className={cn(
              'lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1',
              mobileDetail && 'hidden lg:block',
            )}
          >
            {category === 'all' && query.trim() === '' ? (
              <p className="mb-3 px-1 text-xs leading-5 text-mist-500">
                Pick a section or an entry. Every entry includes a compilable example and the mistakes to avoid.
              </p>
            ) : null}
            {groups.map((group) => (
              <section key={group.category} className="mb-4">
                <div className="flex items-baseline justify-between gap-2 px-1 pb-1.5 pt-1">
                  <h2 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">
                    {group.category}
                  </h2>
                  <span className="font-mono text-[10px] text-mist-600">{group.items.length}</span>
                </div>
                {category === 'all' && query.trim() === '' ? (
                  <p className="mb-2 px-1 text-[11px] leading-4 text-mist-600">{CATEGORY_BLURB[group.category]}</p>
                ) : null}
                <ul className="space-y-1">
                  {group.items.map((entry) => {
                    const active = selected.id === entry.id;
                    return (
                      <li key={entry.id}>
                        <button
                          type="button"
                          onClick={() => selectEntry(entry.id)}
                          aria-current={active ? 'true' : undefined}
                          className={cn(
                            'w-full rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                            active
                              ? 'border-white/[0.14] bg-white/[0.07]'
                              : 'border-transparent hover:border-white/10 hover:bg-white/[0.04]',
                          )}
                        >
                          <span
                            className={cn(
                              'flex items-center justify-between gap-2 text-sm font-medium leading-snug',
                              active ? 'text-cyan-100' : 'text-mist-100',
                            )}
                          >
                            {entry.title}
                            {active ? <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-mist-400" aria-hidden="true" /> : null}
                          </span>
                          <span className="mt-0.5 line-clamp-1 block text-xs text-mist-500">
                            {entry.summary.replace(/`/g, '')}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </aside>

          {/* Detail */}
          <div className={cn(!mobileDetail && 'hidden lg:block')}>
            <EntryDetail key={selected.id} entry={selected} onBack={() => setMobileDetail(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
