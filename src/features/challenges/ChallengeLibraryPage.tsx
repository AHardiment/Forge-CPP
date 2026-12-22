import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle, CircleDashed, Clock, Search, SlidersHorizontal, X } from 'lucide-react';
import type { Difficulty, Problem } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/inputs';
import { PageHeader, Panel } from '@/components/ui/panel';
import { ShowMore } from '@/components/ui/show-more';
import { EmptyState } from '@/components/feedback/EmptyState';
import { LIBRARY_PROBLEMS } from '@/data/curriculum/problems';
import { TOPICS, topicTitle } from '@/data/topics';
import { useForgeStore } from '@/stores/forgeStore';
import { DIFFICULTY_META } from '@/lib/content';
import { cn } from '@/lib/utils';

type StatusFilter = 'all' | 'todo' | 'attempted' | 'solved';
type SortMode = 'recommended' | 'time' | 'xp' | 'difficulty-desc';

const DIFFICULTIES: Difficulty[] = ['beginner', 'easy', 'intermediate', 'advanced', 'expert'];

/** Rows shown before "Show more" reveals the next page. */
const PAGE_SIZE = 12;

function sortProblems(problems: Problem[], sort: SortMode): Problem[] {
  const list = [...problems];
  switch (sort) {
    case 'time':
      return list.sort((a, b) => a.estimatedMinutes - b.estimatedMinutes || a.xp - b.xp);
    case 'xp':
      return list.sort((a, b) => b.xp - a.xp || a.estimatedMinutes - b.estimatedMinutes);
    case 'difficulty-desc':
      return list.sort((a, b) => DIFFICULTY_META[b.difficulty].order - DIFFICULTY_META[a.difficulty].order || b.xp - a.xp);
    default:
      return list.sort((a, b) => DIFFICULTY_META[a.difficulty].order - DIFFICULTY_META[b.difficulty].order || a.estimatedMinutes - b.estimatedMinutes);
  }
}

export default function ChallengeLibraryPage() {
  const problems = useForgeStore((s) => s.problems);
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');
  const [topic, setTopic] = useState<string>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [sort, setSort] = useState<SortMode>('recommended');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Any change to search or filters starts the list back at the first page.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, difficulty, topic, status, sort]);

  const solvedCount = LIBRARY_PROBLEMS.filter((p) => problems[p.id]?.solved).length;
  const attemptedCount = LIBRARY_PROBLEMS.filter((p) => !problems[p.id]?.solved && (problems[p.id]?.attempts ?? 0) > 0).length;

  const availableTopics = useMemo(() => {
    const ids = new Set<string>();
    for (const problem of LIBRARY_PROBLEMS) for (const t of problem.topics) ids.add(t);
    return TOPICS.filter((t) => ids.has(t.id));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = LIBRARY_PROBLEMS.filter((problem) => {
      const progress = problems[problem.id];
      const solved = Boolean(progress?.solved);
      const attempted = !solved && (progress?.attempts ?? 0) > 0;
      if (difficulty !== 'all' && problem.difficulty !== difficulty) return false;
      if (topic !== 'all' && !problem.topics.includes(topic)) return false;
      if (status === 'solved' && !solved) return false;
      if (status === 'todo' && (solved || attempted)) return false;
      if (status === 'attempted' && !attempted) return false;
      if (!q) return true;
      const haystack = [problem.title, problem.statement, problem.solutionExplanation, ...problem.topics.map(topicTitle), ...problem.techniques]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
    return sortProblems(list, sort);
  }, [problems, query, difficulty, topic, status, sort]);

  const activeFilters = query.trim() !== '' || difficulty !== 'all' || topic !== 'all' || status !== 'all' || sort !== 'recommended';
  const clearFilters = () => {
    setQuery('');
    setDifficulty('all');
    setTopic('all');
    setStatus('all');
    setSort('recommended');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Problem library"
        title="Coding Challenges"
        description={`${LIBRARY_PROBLEMS.length} problems, each tested against real C++ with public and hidden tests. Filter by topic, difficulty or status.`}
        actions={
          <Link to="/arena">
            <Button variant="secondary">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Practice Arena
            </Button>
          </Link>
        }
      />

      <p className="mb-6 text-sm text-mist-500">
        <span className="font-medium text-mist-100">{solvedCount}</span> of {LIBRARY_PROBLEMS.length} solved · {attemptedCount}{' '}
        attempted · {LIBRARY_PROBLEMS.reduce((sum, p) => sum + (problems[p.id]?.solved ? 0 : p.xp), 0)} XP still available
      </p>

      {/* Filters */}
      <div className="mb-6 space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="challenge-search" className="sr-only">Search challenges</label>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-500" aria-hidden="true" />
            <Input
              id="challenge-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by title, topic or technique (e.g. sliding window, hash map)…"
              className="pl-9 pr-9"
            />
            {query ? (
              <button type="button" onClick={() => setQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-mist-500 hover:text-mist-100" aria-label="Clear search">
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="sr-only" htmlFor="challenge-topic">Topic</label>
            <Select id="challenge-topic" value={topic} onChange={(event) => setTopic(event.target.value)} className="w-auto min-w-[160px]">
              <option value="all">All topics</option>
              {availableTopics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </Select>
            <label className="sr-only" htmlFor="challenge-sort">Sort</label>
            <Select id="challenge-sort" value={sort} onChange={(event) => setSort(event.target.value as SortMode)} className="w-auto min-w-[160px]">
              <option value="recommended">Sort: easiest first</option>
              <option value="time">Sort: shortest first</option>
              <option value="xp">Sort: most XP</option>
              <option value="difficulty-desc">Sort: hardest first</option>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="no-scrollbar inline-flex gap-1 overflow-x-auto" role="group" aria-label="Filter by difficulty">
            <button
              type="button"
              aria-pressed={difficulty === 'all'}
              onClick={() => setDifficulty('all')}
              className={cn('shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors', difficulty === 'all' ? 'bg-white/[0.08] text-mist-50' : 'text-mist-400 hover:bg-white/[0.04] hover:text-mist-100')}
            >
              All levels
            </button>
            {DIFFICULTIES.map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={difficulty === level}
                onClick={() => setDifficulty(level)}
                className={cn(
                  'shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                  difficulty === level ? 'bg-white/[0.08] text-mist-50' : 'text-mist-400 hover:bg-white/[0.04] hover:text-mist-100',
                )}
              >
                {DIFFICULTY_META[level].label}
              </button>
            ))}
          </div>

          <div className="inline-flex gap-1" role="group" aria-label="Filter by completion">
            {([
              { value: 'all', label: 'All' },
              { value: 'todo', label: 'To do' },
              { value: 'attempted', label: 'Attempted' },
              { value: 'solved', label: 'Solved' },
            ] as const).map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={status === option.value}
                onClick={() => setStatus(option.value)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                  status === option.value ? 'bg-white/[0.08] text-mist-50' : 'text-mist-400 hover:bg-white/[0.04] hover:text-mist-100',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          {activeFilters ? (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="h-3.5 w-3.5" aria-hidden="true" /> Clear filters
            </Button>
          ) : null}

          <span className="ml-auto text-xs tabular-nums text-mist-500">{filtered.length} problems</span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search aria-hidden="true" />}
          title="No challenges match those filters"
          description="Try a broader search or clear the filters. If you searched for a technique, try words like “hash map”, “two pointers” or “dynamic programming”."
          action={
            <Button variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
        <Panel className="divide-y divide-white/[0.05] overflow-hidden">
          {filtered.slice(0, visibleCount).map((problem) => {
            const progress = problems[problem.id];
            const solved = Boolean(progress?.solved);
            const attempted = !solved && (progress?.attempts ?? 0) > 0;
            const meta = DIFFICULTY_META[problem.difficulty];
            return (
              <Link
                key={problem.id}
                to={`/challenges/${problem.id}?source=library`}
                className="group flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-400/70 sm:flex-row sm:items-center sm:gap-4 sm:px-5"
              >
                <span className="flex shrink-0 items-center gap-3">
                  {solved ? (
                    <CheckCircle2 className="h-5 w-5 text-lime-400" aria-label="Solved" />
                  ) : attempted ? (
                    <Circle className="h-5 w-5 text-amber-400" aria-label="Attempted, not solved yet" />
                  ) : (
                    <CircleDashed className="h-5 w-5 text-mist-600" aria-label="Not started" />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-[15px] font-semibold text-mist-50">
                    {problem.title}
                    {solved ? <span className="ml-2 align-middle text-xs font-normal text-lime-300">Solved</span> : null}
                    {attempted ? <span className="ml-2 align-middle text-xs font-normal text-amber-300">Attempted</span> : null}
                  </h2>
                  <p className="mt-1 text-xs text-mist-500">
                    {problem.topics.slice(0, 3).map(topicTitle).join(' · ')}
                    {problem.techniques.length > 0 ? ` · ${problem.techniques.slice(0, 2).join(' · ')}` : ''}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3 sm:gap-4">
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                  <span className="hidden w-12 items-center gap-1 text-xs text-mist-500 sm:inline-flex">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {problem.estimatedMinutes}m
                  </span>
                  <span className="w-12 text-right text-xs tabular-nums text-mist-500">+{problem.xp} XP</span>
                  <ArrowRight className="h-4 w-4 text-mist-600 transition-transform group-hover:translate-x-0.5 group-hover:text-mist-300" aria-hidden="true" />
                </div>
              </Link>
            );
          })}
        </Panel>
        <ShowMore
          visible={visibleCount}
          total={filtered.length}
          step={PAGE_SIZE}
          unit="problems"
          onShowMore={() => setVisibleCount((n) => n + PAGE_SIZE)}
          onShowLess={() => setVisibleCount(PAGE_SIZE)}
        />
        </>
      )}

      <p className="mt-6 text-center text-xs text-mist-500">
        Every submission compiles and runs real C++ on the local runner. Hidden tests are evaluated on submit.
      </p>
    </div>
  );
}
