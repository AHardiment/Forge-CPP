import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Crown,
  Layers,
  Lightbulb,
  RefreshCw,
  Shuffle,
  Target,
  Timer,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { Difficulty, Problem, ProblemProgress } from '@/types';
import { Badge, PageHeader, Panel, Progress, buttonVariants } from '@/components/ui';
import { EmptyState } from '@/components/feedback/EmptyState';
import { LIBRARY_PROBLEMS, PROBLEM_MAP } from '@/data/curriculum/problems';
import { MODULE_MAP } from '@/data/curriculum/modules';
import { TOPIC_MAP, topicTitle } from '@/data/topics';
import { DIFFICULTY_META } from '@/lib/content';
import { relativeTime, todayKey } from '@/lib/date';
import { cn, pluralise } from '@/lib/utils';
import { isBossProblem, isQuickPractice, pickDailyProblem } from '@/services/progress/daily';
import { MASTERY_META, computeMastery, weakTopics, type TopicMastery } from '@/services/progress/srs';
import { useForgeStore } from '@/stores/forgeStore';

/* ------------------------------------------------------------------ */
/* Modes                                                               */
/* ------------------------------------------------------------------ */

type ArenaMode = 'quick' | 'daily' | 'drill' | 'weak' | 'mixed' | 'boss';

const ARENA_MODES: readonly ArenaMode[] = ['quick', 'daily', 'drill', 'weak', 'mixed', 'boss'];

const MODE_META: { id: ArenaMode; title: string; blurb: string; icon: LucideIcon }[] = [
  { id: 'quick', title: 'Quick Practice', blurb: '5–10 minute challenges', icon: Zap },
  { id: 'daily', title: 'Problem of the Day', blurb: 'One featured challenge, bonus XP', icon: CalendarDays },
  { id: 'drill', title: 'Topic Drills', blurb: 'Focus one skill', icon: Target },
  { id: 'weak', title: 'Weakness Training', blurb: 'Built from your mistakes', icon: Activity },
  { id: 'mixed', title: 'Mixed Practice', blurb: 'Unfamiliar combinations', icon: Shuffle },
  { id: 'boss', title: 'Boss Challenges', blurb: 'Longer multi-concept problems', icon: Crown },
];

function parseMode(value: string | null): ArenaMode {
  // "topic" is accepted as an alias for the topic-drill mode so shared links can use either name.
  if (value === 'topic') return 'drill';
  return value && (ARENA_MODES as readonly string[]).includes(value) ? (value as ArenaMode) : 'quick';
}

/* ------------------------------------------------------------------ */
/* Pure helpers                                                        */
/* ------------------------------------------------------------------ */

function hashString(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Deterministic Fisher–Yates shuffle driven by a numeric seed. */
function seededShuffle<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let state = seed >>> 0 || 1;
  for (let i = out.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const a = out[i];
    const b = out[j];
    if (a !== undefined && b !== undefined && i !== j) {
      out[i] = b;
      out[j] = a;
    }
  }
  return out;
}

/** Unsolved problems first, keeping the existing order inside each group. */
function unsolvedFirst(list: Problem[], problems: Record<string, ProblemProgress>): Problem[] {
  return [...list].sort((a, b) => Number(Boolean(problems[a.id]?.solved)) - Number(Boolean(problems[b.id]?.solved)));
}

function sortByDifficulty(list: Problem[]): Problem[] {
  return [...list].sort(
    (a, b) =>
      DIFFICULTY_META[a.difficulty].order - DIFFICULTY_META[b.difficulty].order ||
      a.estimatedMinutes - b.estimatedMinutes,
  );
}

/** Strip markdown so a problem statement can be shown as a one-paragraph teaser. */
function plainTeaser(markdown: string, maxLength = 140): string {
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/^\s*[-+*]\s+/gm, '')
    .replace(/[*_~|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > maxLength ? `${text.slice(0, maxLength - 1).trimEnd()}…` : text;
}

function moduleTitleFor(topicId: string): string {
  const moduleId = TOPIC_MAP[topicId]?.moduleId;
  return moduleId ? (MODULE_MAP[moduleId]?.title ?? 'General') : 'General';
}

/**
 * Six problems spread across difficulties with distinct primary topics,
 * so the set feels unfamiliar without being unfair. Deterministic per seed.
 */
function buildMixedSet(seed: number, date: string): Problem[] {
  const slots: Difficulty[] = ['beginner', 'easy', 'intermediate', 'intermediate', 'advanced', 'intermediate'];
  let state = hashString(`${date}:mixed:${seed}`) >>> 0 || 1;
  const nextRandom = (): number => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };

  const picked: Problem[] = [];
  const usedIds = new Set<string>();
  const usedPrimaryTopics = new Set<string>();

  for (const difficulty of slots) {
    let pool = LIBRARY_PROBLEMS.filter((p) => p.difficulty === difficulty && !usedIds.has(p.id));
    if (pool.length === 0) pool = LIBRARY_PROBLEMS.filter((p) => !usedIds.has(p.id));
    if (pool.length === 0) break;

    const freshTopics = pool.filter((p) => {
      const primary = p.topics[0];
      return primary === undefined || !usedPrimaryTopics.has(primary);
    });
    const candidates = freshTopics.length > 0 ? freshTopics : pool;
    const choice = candidates[Math.floor(nextRandom() * candidates.length)];
    if (!choice) continue;

    picked.push(choice);
    usedIds.add(choice.id);
    const primary = choice.topics[0];
    if (primary) usedPrimaryTopics.add(primary);
  }

  return picked;
}

function masteryTone(score: number): 'lime' | 'amber' | 'rose' | 'cyan' {
  if (score >= 68) return 'lime';
  if (score >= 45) return 'amber';
  return score > 0 ? 'rose' : 'cyan';
}

function levelTone(level: TopicMastery['level']): 'lime' | 'amber' | 'rose' | 'cyan' | 'neutral' {
  switch (level) {
    case 'mastered':
    case 'proficient':
      return 'lime';
    case 'familiar':
      return 'amber';
    case 'learning':
      return 'rose';
    default:
      return 'neutral';
  }
}

/* ------------------------------------------------------------------ */
/* Shared UI pieces                                                    */
/* ------------------------------------------------------------------ */

function ProblemRow({
  problem,
  href,
  solved,
  compact = false,
  extraBadge,
}: {
  problem: Problem;
  href: string;
  solved: boolean;
  compact?: boolean;
  extraBadge?: string;
}) {
  const diff = DIFFICULTY_META[problem.difficulty];
  return (
    <article className={cn('group flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4', compact ? 'py-3' : 'py-4')}>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-[15px] font-semibold leading-snug text-mist-50">{problem.title}</h3>
          <Badge tone={diff.tone}>{diff.label}</Badge>
          {extraBadge ? <span className="text-[11px] font-medium text-violet-300">{extraBadge}</span> : null}
          {solved ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-lime-300">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Solved
            </span>
          ) : null}
        </div>
        {!compact ? (
          <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-mist-400">{plainTeaser(problem.statement, 150)}</p>
        ) : null}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-mist-500">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />~{problem.estimatedMinutes} min
          </span>
          <span>+{problem.xp} XP</span>
          {problem.topics.slice(0, 3).map((topic) => (
            <span key={topic}>{topicTitle(topic)}</span>
          ))}
        </div>
      </div>
      <div className="shrink-0">
        <Link
          to={href}
          className={cn(buttonVariants({ variant: solved ? 'secondary' : 'primary', size: 'sm' }), 'w-full sm:w-auto')}
        >
          {solved ? 'Practise again' : 'Solve'}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

function ModeHeading({
  icon,
  title,
  note,
  right,
}: {
  icon: React.ReactNode;
  title: string;
  note: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-mist-50">
          <span className="text-mist-500 [&>svg]:h-4 [&>svg]:w-4">{icon}</span>
          {title}
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-mist-400">{note}</p>
      </div>
      {right ? <div className="shrink-0">{right}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mode panels                                                         */
/* ------------------------------------------------------------------ */

function QuickPanel({
  problems,
  solved,
  onShuffle,
}: {
  problems: Problem[];
  solved: Record<string, ProblemProgress>;
  onShuffle: () => void;
}) {
  return (
    <Panel className="p-4 sm:p-6">
      <ModeHeading
        icon={<Zap aria-hidden="true" />}
        title="Quick Practice"
        note="Short, sharp reps you can finish in one sitting. Pick one, set a 15 or 25-minute timer in the top bar, and solve it without hints first."
        right={
          <button type="button" onClick={onShuffle} className={buttonVariants({ variant: 'secondary', size: 'sm' })}>
            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" /> Shuffle
          </button>
        }
      />
      {problems.length === 0 ? (
        <EmptyState
          icon={<Zap aria-hidden="true" />}
          title="No quick challenges yet"
          description="The library has no short challenges to show right now. Try another mode."
        />
      ) : (
        <div className="divide-y divide-white/[0.05]">
          {problems.map((problem) => (
            <ProblemRow
              key={problem.id}
              problem={problem}
              href={`/challenges/${problem.id}?source=arena`}
              solved={Boolean(solved[problem.id]?.solved)}
            />
          ))}
        </div>
      )}
    </Panel>
  );
}

function DailyPanel({
  problem,
  completed,
  solvedBefore,
  onQuickSet,
}: {
  problem: Problem | null;
  completed: boolean;
  solvedBefore: boolean;
  onQuickSet: () => void;
}) {
  if (!problem) {
    return (
      <Panel className="p-6">
        <EmptyState
          icon={<CalendarDays aria-hidden="true" />}
          title="Today’s challenge is not ready"
          description="The daily challenge could not be selected. Refresh the page to try again."
        />
      </Panel>
    );
  }

  const diff = DIFFICULTY_META[problem.difficulty];
  const teaser = plainTeaser(problem.statement, 320);

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-ink-850 p-5 shadow-panel sm:p-7">
      <div>
        <p className="flex flex-wrap items-center gap-2 text-xs text-mist-500">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            Problem of the Day
          </span>
          <Badge tone={diff.tone}>{diff.label}</Badge>
          <span>+{problem.xp} XP · +20 XP daily bonus</span>
        </p>

        <h2 className="mt-3 font-display text-2xl font-semibold leading-tight text-mist-50 sm:text-3xl">{problem.title}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-mist-300">{teaser}</p>

        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-mist-500">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />~{problem.estimatedMinutes} min
          </span>
          {problem.topics.slice(0, 4).map((topic) => (
            <span key={topic}>{topicTitle(topic)}</span>
          ))}
        </p>

        {completed ? (
          <div className="mt-6">
            <p className="flex items-center gap-2 text-sm font-medium text-lime-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              Daily challenge complete. Come back tomorrow
            </p>
            <p className="mt-1 text-sm leading-6 text-mist-400">
              Today’s bonus is banked. The next daily challenge is available tomorrow.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button type="button" onClick={onQuickSet} className={buttonVariants({ variant: 'primary', size: 'sm' })}>
                <Zap className="h-3.5 w-3.5" aria-hidden="true" /> Try a quick challenge
              </button>
              <Link to="/flashcards/review" className={buttonVariants({ variant: 'secondary', size: 'sm' })}>
                <Layers className="h-3.5 w-3.5" aria-hidden="true" /> Review flashcards
              </Link>
              <Link
                to={`/challenges/${problem.id}?source=daily`}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-mist-400 transition-colors hover:text-mist-100"
              >
                Open again <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
            <Link
              to={`/challenges/${problem.id}?source=daily`}
              className={buttonVariants({ variant: solvedBefore ? 'secondary' : 'primary', size: 'lg' })}
            >
              {solvedBefore ? 'Practise it again' : 'Take the daily challenge'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {solvedBefore ? (
              <button
                type="button"
                onClick={onQuickSet}
                className={buttonVariants({ variant: 'primary', size: 'lg' })}
              >
                <Zap className="h-4 w-4" aria-hidden="true" /> Try a quick challenge
              </button>
            ) : null}
            <p className="max-w-xs text-xs leading-5 text-mist-500">
              {solvedBefore
                ? 'You already solved this one, so today’s bonus cannot be banked on it. Use it as a timed warm-up, or pick a fresh quick challenge instead.'
                : `Solve it today to bank +${problem.xp + 20} XP (including the +20 daily bonus). Try your first attempt without hints.`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function DrillPanel({
  topics,
  activeTopic,
  mastery,
  problems,
  drillProblems,
  onSelectTopic,
}: {
  topics: { id: string; title: string; count: number; moduleId: string }[];
  activeTopic: string | null;
  mastery: Record<string, TopicMastery>;
  problems: Record<string, ProblemProgress>;
  drillProblems: Problem[];
  onSelectTopic: (topicId: string) => void;
}) {
  if (topics.length === 0) {
    return (
      <Panel className="p-6">
        <EmptyState
          icon={<Target aria-hidden="true" />}
          title="No topics to drill yet"
          description="Challenges will appear here grouped by the skills they practise."
        />
      </Panel>
    );
  }

  const active = topics.find((topic) => topic.id === activeTopic) ?? topics[0];
  const info = active ? mastery[active.id] : undefined;

  return (
    <Panel className="p-4 sm:p-6">
      <ModeHeading
        icon={<Target aria-hidden="true" />}
        title="Topic Drills"
        note="Isolate one skill and repeat it until the pattern is automatic. Dot colour shows your mastery: lime is strong, amber is forming, rose needs work."
      />

      <div>
        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-mist-500">
          <span>Choose a topic</span>
          <span>{topics.length} topics</span>
        </div>
        <div
          className="no-scrollbar -mx-1.5 flex max-h-56 flex-wrap gap-1 overflow-y-auto px-1.5 py-0.5"
          role="group"
          aria-label="Drill topics"
        >
          {topics.map((topic) => {
            const isActive = topic.id === active?.id;
            const topicMastery = mastery[topic.id];
            return (
              <button
                key={topic.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectTopic(topic.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                  isActive
                    ? 'bg-white/[0.09] text-mist-50'
                    : 'text-mist-400 hover:bg-white/[0.04] hover:text-mist-100',
                )}
              >
                {topic.title}
                <span className="text-[11px] font-normal tabular-nums text-mist-500">{topic.count}</span>
                {topicMastery && topicMastery.level !== 'unseen' ? (
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      topicMastery.score >= 68 ? 'bg-lime-400' : topicMastery.score >= 45 ? 'bg-amber-400' : 'bg-rose-400',
                    )}
                    aria-label={`Mastery ${topicMastery.score}%`}
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {active ? (
        <div className="mt-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-display text-xl font-semibold text-mist-50">{active.title}</h3>
              <p className="mt-0.5 text-xs text-mist-500">
                {moduleTitleFor(active.id)} · {active.count} {pluralise(active.count, 'challenge')} in the library
              </p>
            </div>
            <Link
              to={`/flashcards/review?topic=${encodeURIComponent(active.id)}`}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" /> Revise with flashcards
            </Link>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            {info && info.level !== 'unseen' ? (
              <>
                <Progress
                  value={info.score}
                  tone={masteryTone(info.score)}
                  className="max-w-[220px]"
                  label={`${active.title} mastery`}
                />
                <span className="text-xs font-medium text-mist-300">
                  Mastery {info.score}% · {MASTERY_META[info.level].label}
                  {info.lastAt ? <span className="text-mist-500"> · last practised {relativeTime(info.lastAt)}</span> : null}
                </span>
              </>
            ) : (
              <span className="text-xs text-mist-500">
                No mastery evidence for this topic yet. Solve one challenge here to start tracking it.
              </span>
            )}
          </div>

          <div className="mt-2 divide-y divide-white/[0.05]">
            {drillProblems.map((problem) => (
              <ProblemRow
                key={problem.id}
                problem={problem}
                href={`/challenges/${problem.id}?source=drill`}
                solved={Boolean(problems[problem.id]?.solved)}
              />
            ))}
          </div>
        </div>
      ) : null}
    </Panel>
  );
}

function WeakPanel({
  weak,
  problems,
  onDrill,
}: {
  weak: TopicMastery[];
  problems: Record<string, ProblemProgress>;
  onDrill: (topicId: string) => void;
}) {
  if (weak.length === 0) {
    return (
      <Panel className="p-6">
        <EmptyState
          icon={<Target aria-hidden="true" />}
          title="No weak spots detected yet"
          description="Weakness Training uses your real activity: quiz answers, independent exercises, challenges, assessments and flashcard reviews. Finish a lesson or solve a challenge, and the arena will start picking targets for you."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/challenges" className={buttonVariants({ variant: 'primary', size: 'sm' })}>
                Browse challenges <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link to="/lessons" className={buttonVariants({ variant: 'secondary', size: 'sm' })}>
                Start with a lesson
              </Link>
            </div>
          }
        />
      </Panel>
    );
  }

  return (
    <section aria-label="Weakness training">
      <ModeHeading
        icon={<Activity aria-hidden="true" />}
        title="Weakness Training"
        note="Built from your recent mistakes and low-confidence answers. Each topic comes with one or two challenges that target it directly, plus a link to revise the idea first."
      />
      <div className="grid gap-3 lg:grid-cols-2">
        {weak.map((topic) => {
          const topicPool = LIBRARY_PROBLEMS.filter((p) => p.topics.includes(topic.topicId));
          const drillable = topicPool.length > 0;
          const suggestions = unsolvedFirst(sortByDifficulty(topicPool), problems).slice(0, 2);
          return (
            <Panel key={topic.topicId} className="flex flex-col p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-semibold leading-snug text-mist-50">{topic.title}</h3>
                  <p className="mt-0.5 text-xs text-mist-500">{moduleTitleFor(topic.topicId)}</p>
                </div>
                <Badge tone={levelTone(topic.level)}>{MASTERY_META[topic.level].label}</Badge>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <Progress value={topic.score} tone={masteryTone(topic.score)} label={`${topic.title} mastery`} />
                <span className="shrink-0 font-display text-sm font-semibold tabular-nums text-mist-100">{topic.score}%</span>
              </div>
              <p className="mt-2 text-xs leading-5 text-mist-500">
                {MASTERY_META[topic.level].description} Based on {topic.total.toFixed(1)} evidence points
                {topic.lastAt ? ` · last practised ${relativeTime(topic.lastAt)}` : ''}
                {topic.hints > 0 ? ` · ${topic.hints} ${pluralise(topic.hints, 'hint')} used` : ''}.
              </p>

              <div className="mt-2 flex-1 divide-y divide-white/[0.05]">
                {suggestions.length > 0 ? (
                  suggestions.map((problem) => (
                    <ProblemRow
                      key={problem.id}
                      problem={problem}
                      href={`/challenges/${problem.id}?source=weak`}
                      solved={Boolean(problems[problem.id]?.solved)}
                      compact
                    />
                  ))
                ) : (
                  <p className="rounded-xl border border-dashed border-white/10 bg-ink-900/40 px-3.5 py-4 text-xs leading-5 text-mist-500">
                    No library challenge targets this topic yet. Revise it with flashcards to raise your mastery.
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {drillable ? (
                  <button
                    type="button"
                    onClick={() => onDrill(topic.topicId)}
                    className={buttonVariants({ variant: 'secondary', size: 'sm' })}
                  >
                    <Target className="h-3.5 w-3.5" aria-hidden="true" /> Drill this topic
                  </button>
                ) : null}
                <Link
                  to={`/flashcards/review?topic=${encodeURIComponent(topic.topicId)}`}
                  className={buttonVariants({ variant: drillable ? 'ghost' : 'secondary', size: 'sm' })}
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" /> Revise flashcards
                </Link>
              </div>
            </Panel>
          );
        })}
      </div>
    </section>
  );
}

function MixedPanel({
  problems,
  solved,
  onShuffle,
}: {
  problems: Problem[];
  solved: Record<string, ProblemProgress>;
  onShuffle: () => void;
}) {
  return (
    <Panel className="p-4 sm:p-6">
      <ModeHeading
        icon={<Shuffle aria-hidden="true" />}
        title="Mixed Practice"
        note="A mixed set with different topics and difficulties side by side. You must read each problem and choose a technique instead of guessing from the section title."
        right={
          <button type="button" onClick={onShuffle} className={buttonVariants({ variant: 'secondary', size: 'sm' })}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Shuffle new set
          </button>
        }
      />
      {problems.length === 0 ? (
        <EmptyState
          icon={<Shuffle aria-hidden="true" />}
          title="No mixed set available"
          description="There are no library challenges to mix. Try another mode."
        />
      ) : (
        <div className="space-y-2.5">
          {problems.map((problem) => (
            <ProblemRow
              key={problem.id}
              problem={problem}
              href={`/challenges/${problem.id}?source=arena`}
              solved={Boolean(solved[problem.id]?.solved)}
            />
          ))}
        </div>
      )}
    </Panel>
  );
}

function BossPanel({ problems, solved }: { problems: Problem[]; solved: Record<string, ProblemProgress> }) {
  return (
    <section aria-label="Boss challenges">
      <ModeHeading
        icon={<Crown aria-hidden="true" />}
        title="Boss Challenges"
        note="Longer problems that combine several ideas at once. These are the closest thing here to the hardest question on a real assessment."
      />
      <p className="mb-4 flex items-start gap-2.5 text-sm leading-6 text-mist-400">
        <Lightbulb className="mt-1 h-4 w-4 shrink-0 text-mist-500" aria-hidden="true" />
        <span>
          <span className="font-medium text-mist-200">Plan before you code.</span> Boss challenges test several
          ideas at once. Write pseudocode, pick your data structures, then build incrementally. A working slow
          solution beats a half-written fast one.
        </span>
      </p>
      {problems.length === 0 ? (
        <EmptyState
          icon={<Crown aria-hidden="true" />}
          title="No boss challenges yet"
          description="Boss challenges will appear here as the library grows."
        />
      ) : (
        <Panel className="px-6">
          <div className="divide-y divide-white/[0.05]">
            {problems.map((problem) => (
              <ProblemRow
                key={problem.id}
                problem={problem}
                href={`/challenges/${problem.id}?source=arena`}
                solved={Boolean(solved[problem.id]?.solved)}
                extraBadge="Boss"
              />
            ))}
          </div>
        </Panel>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function PracticeArenaPage() {
  const state = useForgeStore((s) => s);
  const [searchParams, setSearchParams] = useSearchParams();
  const reduce = useReducedMotion();

  const mode = parseMode(searchParams.get('mode'));
  const { problems } = state;
  const today = todayKey();

  const setMode = useCallback(
    (next: ArenaMode) => {
      const params = new URLSearchParams(searchParams);
      params.set('mode', next);
      setSearchParams(params, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const solvedIds = useMemo(
    () => new Set(Object.values(problems).filter((p) => p.solved).map((p) => p.problemId)),
    [problems],
  );

  /* Pin today's featured problem once per calendar day. */
  useEffect(() => {
    const store = useForgeStore.getState();
    if (store.daily && store.daily.date === today) return;
    const solved = new Set(Object.values(store.problems).filter((p) => p.solved).map((p) => p.problemId));
    const pick = pickDailyProblem(today, LIBRARY_PROBLEMS, solved);
    if (pick) store.ensureDaily(pick.id);
  }, [today, state.daily]);

  const dailyProblem = useMemo(() => {
    if (state.daily && state.daily.date === today) return PROBLEM_MAP[state.daily.problemId] ?? null;
    return pickDailyProblem(today, LIBRARY_PROBLEMS, solvedIds);
  }, [state.daily, today, solvedIds]);
  const dailyCompleted = Boolean(state.daily && state.daily.date === today && state.daily.completed);

  const quickPool = useMemo(() => LIBRARY_PROBLEMS.filter(isQuickPractice), []);
  const [quickSeed, setQuickSeed] = useState(0);
  const quickList = useMemo(() => {
    const shuffled = seededShuffle(quickPool, hashString(`${today}:quick:${quickSeed}`));
    return unsolvedFirst(shuffled, problems).slice(0, 6);
  }, [quickPool, quickSeed, problems, today]);

  const bossPool = useMemo(() => {
    const boss = LIBRARY_PROBLEMS.filter(isBossProblem);
    if (boss.length > 0) return boss;
    const advanced = LIBRARY_PROBLEMS.filter((p) => p.difficulty === 'advanced' || p.difficulty === 'expert');
    if (advanced.length > 0) return advanced;
    return [...LIBRARY_PROBLEMS]
      .sort(
        (a, b) =>
          DIFFICULTY_META[b.difficulty].order - DIFFICULTY_META[a.difficulty].order ||
          b.estimatedMinutes - a.estimatedMinutes,
      )
      .slice(0, 6);
  }, []);
  const bossList = useMemo(() => unsolvedFirst(sortByDifficulty(bossPool), problems), [bossPool, problems]);

  const drillTopics = useMemo(() => {
    const counts = new Map<string, number>();
    for (const problem of LIBRARY_PROBLEMS) {
      for (const topic of problem.topics) counts.set(topic, (counts.get(topic) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([id, count]) => ({ id, count, title: topicTitle(id), moduleId: TOPIC_MAP[id]?.moduleId ?? '' }))
      .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title));
  }, []);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(() => searchParams.get('topic') ?? drillTopics[0]?.id ?? null);
  const topicParam = searchParams.get('topic');
  // Keep the selected topic in step with the URL (e.g. a "Practise this topic" link from Progress).
  useEffect(() => {
    if (topicParam && drillTopics.some((topic) => topic.id === topicParam)) {
      setSelectedTopic(topicParam);
    }
  }, [topicParam, drillTopics]);
  const activeTopic =
    selectedTopic && drillTopics.some((topic) => topic.id === selectedTopic) ? selectedTopic : (drillTopics[0]?.id ?? null);

  const selectTopic = useCallback(
    (topicId: string) => {
      setSelectedTopic(topicId);
      const params = new URLSearchParams(searchParams);
      params.set('topic', topicId);
      setSearchParams(params, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const startDrill = useCallback(
    (topicId: string) => {
      setSelectedTopic(topicId);
      const params = new URLSearchParams(searchParams);
      params.set('mode', 'drill');
      params.set('topic', topicId);
      setSearchParams(params, { replace: true });
    },
    [searchParams, setSearchParams],
  );
  const drillProblems = useMemo(() => {
    if (!activeTopic) return [];
    const pool = LIBRARY_PROBLEMS.filter((p) => p.topics.includes(activeTopic));
    return unsolvedFirst(sortByDifficulty(pool), problems).slice(0, 6);
  }, [activeTopic, problems]);

  const mastery = useMemo(() => computeMastery(state), [state]);
  const weak = useMemo(() => weakTopics(state, 6), [state]);

  const [mixedSeed, setMixedSeed] = useState(0);
  const mixedList = useMemo(() => buildMixedSet(mixedSeed, today), [mixedSeed, today]);

  const counts: Record<ArenaMode, string | null> = {
    quick: String(quickPool.length),
    daily: dailyCompleted ? 'Done' : null,
    drill: String(drillTopics.length),
    weak: weak.length > 0 ? String(weak.length) : null,
    mixed: String(mixedList.length),
    boss: String(bossPool.length),
  };

  const solvedCount = solvedIds.size;

  const activeMeta = MODE_META.find((m) => m.id === mode) ?? MODE_META[0];

  return (
    <div>
      <PageHeader
        eyebrow="Practice"
        title="Practice Arena"
        description="Practice without following a lesson. Pick the training you need today, then solve one task at a time."
        actions={
          <p className="text-sm text-mist-500">
            <span className="font-medium text-mist-100">{solvedCount}</span> of {LIBRARY_PROBLEMS.length} library challenges solved
          </p>
        }
      />

      {/* Mode selector */}
      <div
        role="group"
        aria-label="Practice modes"
        className="no-scrollbar -mx-1 mb-6 flex gap-1 overflow-x-auto px-1 pb-1"
      >
        {MODE_META.map((item) => {
          const isActive = item.id === mode;
          const count = counts[item.id];
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setMode(item.id)}
              className={cn(
                'inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                isActive ? 'bg-white/[0.08] text-mist-50' : 'text-mist-400 hover:bg-white/[0.04] hover:text-mist-100',
              )}
            >
              <item.icon className={cn('h-4 w-4', isActive ? 'text-cyan-300' : 'text-mist-500')} aria-hidden="true" />
              {item.title}
              {count !== null ? <span className="text-[11px] font-normal tabular-nums text-mist-500">{count}</span> : null}
            </button>
          );
        })}
      </div>

      {/* Active mode panel */}
      <motion.section
        key={mode}
        aria-label={`${activeMeta?.title ?? 'Practice'} panel`}
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {mode === 'quick' ? (
          <QuickPanel problems={quickList} solved={problems} onShuffle={() => setQuickSeed((seed) => seed + 1)} />
        ) : null}

        {mode === 'daily' ? (
          <DailyPanel
            problem={dailyProblem}
            completed={dailyCompleted}
            solvedBefore={Boolean(dailyProblem && solvedIds.has(dailyProblem.id))}
            onQuickSet={() => setMode('quick')}
          />
        ) : null}

        {mode === 'drill' ? (
          <DrillPanel
            topics={drillTopics}
            activeTopic={activeTopic}
            mastery={mastery}
            problems={problems}
            drillProblems={drillProblems}
            onSelectTopic={selectTopic}
          />
        ) : null}

        {mode === 'weak' ? (
          <WeakPanel
            weak={weak}
            problems={problems}
            onDrill={startDrill}
          />
        ) : null}

        {mode === 'mixed' ? (
          <MixedPanel problems={mixedList} solved={problems} onShuffle={() => setMixedSeed((seed) => seed + 1)} />
        ) : null}

        {mode === 'boss' ? <BossPanel problems={bossList} solved={problems} /> : null}
      </motion.section>

      <p className="mt-6 flex items-start gap-2.5 text-xs leading-5 text-mist-500">
        <Timer className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          <span className="font-medium text-mist-300">One task at a time.</span> Pick one challenge and give it a focused
          25 minutes. Start a timer from the top bar. Short, timed sessions beat long unfocused ones, and you can pause
          whenever you need to.
        </span>
      </p>
    </div>
  );
}
