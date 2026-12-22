import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/inputs';
import { PageHeader, Panel } from '@/components/ui/panel';
import { Progress } from '@/components/ui/progress';
import { ShowMore } from '@/components/ui/show-more';
import { EmptyState } from '@/components/feedback/EmptyState';
import { MODULES } from '@/data/curriculum/modules';
import { LESSON_MAP } from '@/data/curriculum/lessons';
import { topicTitle } from '@/data/topics';
import { useForgeStore } from '@/stores/forgeStore';
import { getNextUp, getOverallLessonProgress } from '@/services/progress/recommendations';
import { MODULE_ICONS } from '@/lib/content';
import { cn } from '@/lib/utils';

type StatusFilter = 'all' | 'todo' | 'progress' | 'done';

/** Lesson cards shown before "Show more" reveals the next page. */
const PAGE_SIZE = 6;

export default function LessonLibraryPage() {
  const navigate = useNavigate();
  const state = useForgeStore();
  const { lessons } = state;
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Any change to search or filters starts the list back at the first page.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, status]);

  const nextUp = getNextUp(state);
  const overall = getOverallLessonProgress(state);
  const q = query.trim().toLowerCase();

  const authoredModules = useMemo(() => MODULES.filter((m) => m.lessonIds.length > 0), []);
  const plannedModules = useMemo(() => MODULES.filter((m) => m.lessonIds.length === 0), []);
  const totalLessons = authoredModules.reduce((sum, m) => sum + m.lessonIds.length, 0);
  const plannedFirst = plannedModules[0];
  const plannedLast = plannedModules[plannedModules.length - 1];
  const plannedRange = plannedFirst && plannedLast
    ? plannedFirst.number === plannedLast.number
      ? `Module ${plannedFirst.number}`
      : `Modules ${plannedFirst.number}–${plannedLast.number}`
    : '';

  const matches = (lessonId: string): boolean => {
    const lesson = LESSON_MAP[lessonId];
    if (!lesson) return false;
    const progress = lessons[lesson.id];
    const isDone = Boolean(progress?.completedAt);
    const isStarted = Boolean(progress) && !isDone;
    if (status === 'todo' && (isDone || isStarted)) return false;
    if (status === 'progress' && !isStarted) return false;
    if (status === 'done' && !isDone) return false;
    if (!q) return true;
    const haystack = [lesson.title, lesson.subtitle, ...lesson.objectives, ...lesson.concepts.map(topicTitle)].join(' ').toLowerCase();
    return haystack.includes(q);
  };

  // Filter first, then slice so "Show more" adds cards in reading order across modules.
  const groups = authoredModules
    .map((module) => ({
      module,
      lessons: module.lessonIds
        .map((id) => LESSON_MAP[id])
        .filter((lesson): lesson is NonNullable<typeof lesson> => Boolean(lesson))
        .filter((lesson) => matches(lesson.id)),
    }))
    .filter((group) => group.lessons.length > 0);
  const totalMatches = groups.reduce((sum, group) => sum + group.lessons.length, 0);
  let remainingSlots = visibleCount;
  const visibleGroups = groups
    .map((group) => {
      const shown = group.lessons.slice(0, Math.max(0, remainingSlots));
      remainingSlots -= shown.length;
      return { module: group.module, lessons: shown };
    })
    .filter((group) => group.lessons.length > 0);

  return (
    <div>
      <PageHeader
        eyebrow="Interactive lessons"
        title="Lessons"
        description={`${totalLessons} complete lessons across ${authoredModules.length} modules. Each one is a guided loop: hook, explanation, demo, prediction, practice and a real coding challenge.`}
      />

      {/* Continue banner */}
      {nextUp ? (
        <Panel className="mb-8 flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="min-w-0 flex-1 basis-[300px]">
            <p className="text-xs font-medium text-mist-500">
              {nextUp.started ? 'Pick up where you left off' : 'Your next lesson'}
            </p>
            <h2 className="mt-1.5 font-display text-xl font-semibold text-mist-50">{nextUp.lesson.title}</h2>
            <p className="mt-1 text-sm text-mist-400">
              Module {nextUp.module.number} · {nextUp.module.title} · {nextUp.lesson.estimatedMinutes} min · +{nextUp.lesson.xp} XP
            </p>
            <div className="mt-3 flex items-center gap-3">
              <Progress value={nextUp.percent} tone="cyan" size="sm" className="max-w-[260px]" label="Next lesson progress" />
              <span className="text-xs tabular-nums text-mist-500">
                {nextUp.completedSteps}/{nextUp.totalSteps} steps
              </span>
            </div>
          </div>
          <Button onClick={() => navigate(`/lessons/${nextUp.lesson.id}`)}>
            {nextUp.started ? 'Resume lesson' : 'Start lesson'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Panel>
      ) : null}

      {/* Filters */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="w-full max-w-xs">
          <label htmlFor="lesson-search" className="sr-only">
            Search lessons
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-500" aria-hidden="true" />
            <Input
              id="lesson-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search lessons, concepts, objectives…"
              className="pl-9 pr-9"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-mist-500 hover:text-mist-100"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="inline-flex gap-1" role="group" aria-label="Filter by status">
          {([
            { value: 'all', label: 'All' },
            { value: 'todo', label: 'Not started' },
            { value: 'progress', label: 'In progress' },
            { value: 'done', label: 'Completed' },
          ] as const).map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={status === option.value}
              onClick={() => setStatus(option.value)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                status === option.value ? 'bg-white/[0.08] text-mist-50' : 'text-mist-400 hover:bg-white/[0.04] hover:text-mist-100',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <p className="ml-auto text-xs text-mist-500">
          {overall.completed}/{overall.total} complete · {totalMatches} shown
        </p>
      </div>

      {totalMatches === 0 ? (
        <EmptyState
          icon={<Search aria-hidden="true" />}
          title="No lessons match those filters"
          description="Try a different search term or clear the status filter."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setQuery('');
                setStatus('all');
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : null}

      <div className="space-y-8">
        {visibleGroups.map(({ module, lessons: visible }) => {
          const Icon = MODULE_ICONS[module.icon];
          const completedCount = module.lessonIds.filter((id) => Boolean(lessons[id]?.completedAt)).length;
          const percent = module.lessonIds.length === 0 ? 0 : Math.round((completedCount / module.lessonIds.length) * 100);

          return (
            <section key={module.id} aria-labelledby={`lessons-${module.id}`}>
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5 shrink-0 text-mist-500" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-mist-500">Module {module.number}</p>
                    <h2 id={`lessons-${module.id}`} className="font-display text-xl font-semibold text-mist-50">
                      {module.title}
                    </h2>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="hidden w-36 sm:block">
                    <Progress value={percent} tone={completedCount === module.lessonIds.length ? 'lime' : 'cyan'} size="sm" label={`${module.title} progress`} />
                  </div>
                  <span className="text-xs tabular-nums text-mist-500">
                    {completedCount}/{module.lessonIds.length} done
                  </span>
                  <Link to={`/path#module-${module.id}`} className="text-xs font-medium text-mist-400 hover:text-mist-100">
                    Module plan
                  </Link>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {visible.map((lesson) => {
                  const lp = lessons[lesson.id];
                  const done = Boolean(lp?.completedAt);
                  const started = Boolean(lp) && !done;
                  const pct = lp ? Math.min(100, Math.round((lp.completedStepIds.length / lesson.steps.length) * 100)) : 0;
                  const indexInModule = module.lessonIds.indexOf(lesson.id) + 1;

                  return (
                    <Link
                      key={lesson.id}
                      to={`/lessons/${lesson.id}`}
                      className={cn(
                        'group flex flex-col rounded-2xl border bg-ink-850 p-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                        started ? 'border-cyan-400/25 hover:border-cyan-400/45' : 'border-white/[0.06] hover:border-white/[0.14]',
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-xs text-mist-500">
                          Lesson {module.number}.{indexInModule}
                        </span>
                        {done ? (
                          <span className="text-xs font-medium text-lime-300">Completed</span>
                        ) : started ? (
                          <span className="text-xs font-medium text-cyan-300">In progress · {pct}%</span>
                        ) : null}
                      </div>

                      <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-mist-50">{lesson.title}</h3>
                      <p className="mt-1.5 flex-1 text-sm leading-6 text-mist-400">{lesson.subtitle}</p>

                      <p className="mt-3 text-xs text-mist-500">
                        {lesson.concepts.slice(0, 3).map(topicTitle).join(' · ')}
                      </p>

                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
                        <span className="text-xs text-mist-500">
                          {lesson.estimatedMinutes} min · {lesson.steps.length} steps · +{lesson.xp} XP
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-mist-300 transition-colors group-hover:text-mist-50">
                          {done ? 'Review' : started ? 'Resume' : 'Start'} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>

                      {started ? (
                        <Progress value={pct} tone="cyan" size="sm" className="mt-3" label={`${lesson.title} progress`} />
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <ShowMore
        visible={Math.min(visibleCount, totalMatches)}
        total={totalMatches}
        step={PAGE_SIZE}
        unit="lessons"
        onShowMore={() => setVisibleCount((n) => n + PAGE_SIZE)}
        onShowLess={() => setVisibleCount(PAGE_SIZE)}
      />

      {/* Planned modules */}
      {plannedModules.length > 0 ? (
        <section className="mt-10" aria-labelledby="planned-lessons">
          <div className="mb-3">
            <h2 id="planned-lessons" className="font-display text-xl font-semibold text-mist-50">
              On the roadmap
            </h2>
            <p className="mt-1 text-sm text-mist-400">
              {plannedRange} {plannedModules.length === 1 ? 'has' : 'have'} full objectives and topic structures. Their lessons are being authored next. Until then,
              use the challenges, Visual Lab, DSA hub, flashcards and reference to study the same topics.
            </p>
          </div>
          <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
            {plannedModules.map((module) => {
              const Icon = MODULE_ICONS[module.icon];
              return (
                <Link
                  key={module.id}
                  to={`/path#module-${module.id}`}
                  className="group -mx-3 flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.04]"
                >
                  <Icon className="h-4 w-4 shrink-0 text-mist-500" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-mist-200">{module.title}</span>
                    <span className="block text-xs text-mist-500">Module {module.number} · {module.topics.length} topics</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-mist-600 transition-colors group-hover:text-mist-300" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
