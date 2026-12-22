import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eye,
  RotateCcw,
  Target,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import type { FlashcardKind, FlashcardSeed, ProgressState, ReviewRating } from '@/types';
import {
  Badge,
  Button,
  GlowPanel,
  Kbd,
  Panel,
  Progress,
  buttonVariants,
} from '@/components/ui';
import { CodeBlock } from '@/components/content/code-block';
import { Markdown } from '@/components/content/markdown';
import { EmptyState } from '@/components/feedback/EmptyState';
import { flashcardSeeds } from '@/data/flashcards';
import { MODULE_MAP } from '@/data/curriculum/modules';
import { TOPIC_MAP, topicTitle } from '@/data/topics';
import { useForgeStore } from '@/stores/forgeStore';
import { FLASHCARD_KIND_META } from '@/lib/content';
import {
  RATING_HINTS,
  RATING_LABELS,
  formatInterval,
  isDue,
  previewIntervalDays,
  weakTopics,
} from '@/services/progress/srs';
import { cn, pluralise } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Session model                                                       */
/* ------------------------------------------------------------------ */

type SessionMode = 'due' | 'all' | 'weak';

interface DeckFilter {
  kind?: FlashcardKind;
  topic?: string;
  moduleId?: string;
  mode: SessionMode;
}

const VALID_KINDS: FlashcardKind[] = ['definition', 'predict', 'bug', 'complete', 'pattern', 'complexity'];
const RATING_ORDER: ReviewRating[] = ['again', 'hard', 'good', 'easy'];
const KEY_TO_RATING: Record<string, ReviewRating> = { '1': 'again', '2': 'hard', '3': 'good', '4': 'easy' };

const RATING_BUTTON: Record<ReviewRating, string> = {
  again: 'border-rose-400/25 bg-rose-400/[0.04] text-rose-200 hover:border-rose-400/60 hover:bg-rose-400/[0.1]',
  hard: 'border-amber-400/25 bg-amber-400/[0.04] text-amber-200 hover:border-amber-400/60 hover:bg-amber-400/[0.1]',
  good: 'border-cyan-400/25 bg-cyan-400/[0.05] text-cyan-200 hover:border-cyan-400/60 hover:bg-cyan-400/[0.12]',
  easy: 'border-lime-400/25 bg-lime-400/[0.05] text-lime-200 hover:border-lime-400/60 hover:bg-lime-400/[0.12]',
};

const RATING_BAR: Record<ReviewRating, string> = {
  again: 'bg-rose-400',
  hard: 'bg-amber-400',
  good: 'bg-cyan-400',
  easy: 'bg-lime-400',
};

/**
 * Build the ordered review queue for a filter.
 * "due" keeps only cards whose schedule is up (or that were never reviewed);
 * "weak" prefers cards for the learner's weakest topics and falls back to due;
 * "all" keeps everything. Most overdue cards come first.
 */
function buildQueue(cards: FlashcardSeed[], progress: ProgressState, filter: DeckFilter): FlashcardSeed[] {
  let pool = cards;
  if (filter.kind) pool = pool.filter((card) => card.kind === filter.kind);
  if (filter.topic) {
    const topicId = filter.topic;
    pool = pool.filter((card) => card.topicIds.includes(topicId));
  }
  if (filter.moduleId) {
    const moduleId = filter.moduleId;
    pool = pool.filter((card) => card.topicIds.some((id) => TOPIC_MAP[id]?.moduleId === moduleId));
  }

  if (filter.mode === 'weak') {
    const weakIds = new Set(weakTopics(progress, 6).map((topic) => topic.topicId));
    const weak = pool.filter((card) => card.topicIds.some((id) => weakIds.has(id)));
    if (weak.length > 0) {
      pool = weak;
    } else {
      const dueOnly = pool.filter((card) => isDue(progress.flashcards[card.id]));
      pool = dueOnly.length > 0 ? dueOnly : pool;
    }
  } else if (filter.mode === 'due') {
    pool = pool.filter((card) => isDue(progress.flashcards[card.id]));
  }

  return [...pool].sort((a, b) => {
    const pa = progress.flashcards[a.id];
    const pb = progress.flashcards[b.id];
    // Unreviewed cards are treated as the most overdue.
    const ta = pa ? new Date(pa.dueAt).getTime() : Number.NEGATIVE_INFINITY;
    const tb = pb ? new Date(pb.dueAt).getTime() : Number.NEGATIVE_INFINITY;
    if (ta !== tb) return ta - tb;
    return a.id.localeCompare(b.id);
  });
}

function sessionLabel(filter: DeckFilter): string {
  if (filter.kind) return `${FLASHCARD_KIND_META[filter.kind].label} cards`;
  if (filter.topic) return `${topicTitle(filter.topic)} · topic focus`;
  if (filter.moduleId) {
    const module = MODULE_MAP[filter.moduleId];
    return `${module ? `Module ${module.number} · ${module.title}` : filter.moduleId} deck`;
  }
  if (filter.mode === 'weak') return 'Weak-topic review';
  if (filter.mode === 'all') return 'Review ahead · all cards';
  return 'Due today';
}

function nextReviewLabel(iso: string | null): string {
  if (!iso) return '–';
  const days = Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
  if (days <= 1) return 'tomorrow';
  if (days < 30) return `in ${days} days`;
  const months = Math.round(days / 30);
  return `in about ${months} ${pluralise(months, 'month')}`;
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

function ReviewPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const state = useForgeStore();

  const kindParam = searchParams.get('kind');
  const topicParam = searchParams.get('topic');
  const moduleParam = searchParams.get('module');
  const modeParam = searchParams.get('mode');

  const kind = VALID_KINDS.includes(kindParam as FlashcardKind) ? (kindParam as FlashcardKind) : undefined;
  const topic = topicParam && TOPIC_MAP[topicParam] ? topicParam : undefined;
  const moduleId = moduleParam && MODULE_MAP[moduleParam] ? moduleParam : undefined;
  const mode: SessionMode = modeParam === 'all' || modeParam === 'ahead' ? 'all' : modeParam === 'weak' ? 'weak' : 'due';

  const filter = useMemo<DeckFilter>(() => ({ kind, topic, moduleId, mode }), [kind, topic, moduleId, mode]);
  const label = sessionLabel(filter);

  const [queue, setQueue] = useState<FlashcardSeed[]>(() => {
    const snapshot = useForgeStore.getState();
    return buildQueue([...snapshot.customCards, ...flashcardSeeds], snapshot, filter);
  });
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [ratings, setRatings] = useState<ReviewRating[]>([]);
  const [xpEarned, setXpEarned] = useState(0);
  const [finished, setFinished] = useState(false);
  const goodRef = useRef<HTMLButtonElement | null>(null);

  const startSession = useCallback((nextQueue: FlashcardSeed[]) => {
    setQueue(nextQueue);
    setIndex(0);
    setFlipped(false);
    setSelectedChoice(null);
    setRatings([]);
    setXpEarned(0);
    setFinished(false);
  }, []);

  // Rebuild the queue when the query parameters change (not when cards are rated).
  useEffect(() => {
    const snapshot = useForgeStore.getState();
    startSession(buildQueue([...snapshot.customCards, ...flashcardSeeds], snapshot, filter));
  }, [filter, startSession]);

  const total = queue.length;
  const card = !finished ? queue[index] : undefined;
  const cardProgress = card ? state.flashcards[card.id] : undefined;
  const choices = card?.choices;
  const firstTopic = card?.topicIds[0] ? TOPIC_MAP[card.topicIds[0]] : undefined;

  const rate = useCallback(
    (rating: ReviewRating) => {
      if (!card || !flipped) return;
      const reward = useForgeStore.getState().reviewFlashcard(card.id, rating, card.topicIds);
      setXpEarned((xp) => xp + reward.xpGained);
      setRatings((previous) => [...previous, rating]);
      setFlipped(false);
      setSelectedChoice(null);
      const next = index + 1;
      if (next >= queue.length) {
        setFinished(true);
      } else {
        setIndex(next);
      }
    },
    [card, flipped, index, queue.length],
  );

  // Keyboard: Space / Enter reveals the answer; 1–4 rate the card once revealed.
  useEffect(() => {
    if (finished || !card) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const onButton = Boolean(target && (target.tagName === 'BUTTON' || target.tagName === 'A'));

      if (!flipped) {
        if (event.key === ' ' || event.key === 'Enter') {
          // Let native button activation handle focused buttons (choices, "Show answer").
          if (!onButton) {
            event.preventDefault();
            setFlipped(true);
          }
        }
        return;
      }

      const rating = KEY_TO_RATING[event.key];
      if (rating) {
        event.preventDefault();
        rate(rating);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [card, finished, flipped, rate]);

  // Move keyboard focus to the rating row after the answer is revealed.
  useEffect(() => {
    if (!flipped || !card) return;
    const timer = window.setTimeout(() => goodRef.current?.focus({ preventScroll: true }), 0);
    return () => window.clearTimeout(timer);
  }, [flipped, card]);

  const endSession = () => {
    if (ratings.length === 0) {
      navigate('/flashcards');
      return;
    }
    setFinished(true);
  };

  // Cards that are still due after this session (used by the summary).
  const remainingDue = useMemo(() => {
    if (!finished) return [];
    return buildQueue([...state.customCards, ...flashcardSeeds], state, { mode: 'due' });
  }, [finished, state]);

  const nextReviewIso = useMemo(() => {
    if (!finished) return null;
    const reviewedIds = queue.slice(0, ratings.length).map((item) => item.id);
    const dueTimes = reviewedIds
      .map((id) => state.flashcards[id]?.dueAt)
      .filter((value): value is string => Boolean(value));
    if (dueTimes.length === 0) return null;
    dueTimes.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    return dueTimes[0] ?? null;
  }, [finished, queue, ratings.length, state.flashcards]);

  const ratingCounts = useMemo(() => {
    const counts: Record<ReviewRating, number> = { again: 0, hard: 0, good: 0, easy: 0 };
    for (const rating of ratings) counts[rating] += 1;
    return counts;
  }, [ratings]);

  const restartDue = () => {
    if (remainingDue.length === 0) return;
    startSession(remainingDue);
  };

  /* ------------------------- empty state ------------------------- */
  if (total === 0) {
    const plainDue = mode === 'due' && !kind && !topic && !moduleId;
    return (
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <Link to="/flashcards" className="inline-flex items-center gap-1.5 text-xs font-medium text-mist-400 transition-colors hover:text-mist-100">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Flashcards
          </Link>
        </div>
        <EmptyState
          icon={<CheckCircle2 aria-hidden="true" />}
          title={plainDue ? 'Nothing due yet' : 'No cards match this session'}
          description={
            plainDue
              ? 'Every card scheduled for today or earlier has been reviewed. Spacing works because you wait. Come back tomorrow, or get ahead with the options below.'
              : `There are no cards waiting in “${label}”. Try reviewing all cards for this deck, switch to weak topics, or go back and choose another deck.`
          }
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/flashcards/review?mode=all" className={buttonVariants({ variant: 'primary' })}>
                Review ahead (all cards)
              </Link>
              <Link to="/flashcards/review?mode=weak" className={buttonVariants({ variant: 'secondary' })}>
                <Target className="h-4 w-4" aria-hidden="true" /> Practise weak topics
              </Link>
              <Link to="/flashcards" className={buttonVariants({ variant: 'ghost' })}>
                Back to flashcards
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  /* --------------------------- summary --------------------------- */
  if (finished) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <Link to="/flashcards" className="inline-flex items-center gap-1.5 text-xs font-medium text-mist-400 transition-colors hover:text-mist-100">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Flashcards
          </Link>
        </div>

        <GlowPanel className="overflow-hidden p-6 text-center sm:p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-lime-400/30 bg-lime-400/10 text-lime-300">
            <Trophy className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-lime-300">Review complete</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-mist-50 sm:text-3xl">
            {ratings.length} {pluralise(ratings.length, 'card')} reviewed
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-mist-400">
            {label} · every rating updated your schedule and your topic mastery.
          </p>

          {xpEarned > 0 ? (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-4 py-1.5">
              <Zap className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <span className="font-display text-lg font-semibold text-cyan-200">+{xpEarned} XP</span>
            </div>
          ) : null}

          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {RATING_ORDER.map((rating) => (
              <div key={rating} className="rounded-xl border border-white/[0.07] bg-ink-900/60 px-3 py-2.5">
                <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">
                  <span className={cn('h-1.5 w-1.5 rounded-full', RATING_BAR[rating])} aria-hidden="true" />
                  {RATING_LABELS[rating]}
                </div>
                <div className="mt-1 font-display text-xl font-semibold tabular-nums text-mist-50">
                  {ratingCounts[rating]}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 rounded-xl border border-white/[0.07] bg-ink-900/50 px-4 py-3 text-xs leading-5 text-mist-400">
            <span className="font-semibold text-mist-200">Next review from this session:</span>{' '}
            {nextReviewLabel(nextReviewIso)}. Cards you rated <span className="text-rose-300">Again</span> return first.
          </p>

          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            {remainingDue.length > 0 ? (
              <Button variant="primary" size="lg" onClick={restartDue}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Review {remainingDue.length} more due
              </Button>
            ) : (
              <Link to="/flashcards" className={buttonVariants({ variant: 'primary', size: 'lg' })}>
                Back to flashcards
              </Link>
            )}
            {remainingDue.length > 0 ? (
              <Link to="/flashcards" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
                Back to flashcards
              </Link>
            ) : null}
            <Link to="/challenges" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
              <Target className="h-4 w-4" aria-hidden="true" /> Try a challenge
            </Link>
          </div>
          {remainingDue.length === 0 ? (
            <p className="mt-3 text-xs text-mist-500">
              Nothing else is due right now. Come back tomorrow, or review ahead from the flashcards page.
            </p>
          ) : null}
        </GlowPanel>
      </div>
    );
  }

  if (!card) return null;

  const meta = FLASHCARD_KIND_META[card.kind];
  const progressPct = total === 0 ? 0 : (ratings.length / total) * 100;

  /* -------------------------- active card ------------------------ */
  return (
    <div className="mx-auto max-w-3xl">
      {/* Top bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link to="/flashcards" className="inline-flex items-center gap-1.5 text-xs font-medium text-mist-400 transition-colors hover:text-mist-100">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Flashcards
        </Link>
        <div className="flex items-center gap-2">
          {xpEarned > 0 ? (
            <Badge tone="cyan">
              <Zap className="h-3 w-3" aria-hidden="true" />+{xpEarned} XP
            </Badge>
          ) : null}
          <Button variant="ghost" size="sm" onClick={endSession}>
            End session
          </Button>
        </div>
      </div>

      {/* Session progress */}
      <div className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-300/90">{label}</p>
          <span className="text-xs font-medium tabular-nums text-mist-400">
            Card {Math.min(index + 1, total)} of {total}
          </span>
        </div>
        <Progress value={progressPct} tone="cyan" className="mt-2.5" label="Review session progress" />
      </div>

      {/* Card */}
      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-white/[0.015] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={meta.tone}>{meta.label}</Badge>
            {firstTopic ? <span className="text-xs text-mist-500">{firstTopic.title}</span> : null}
          </div>
          <span className="text-[11px] text-mist-500">{meta.blurb}</span>
        </div>

        <div className="px-4 py-5 sm:px-6 sm:py-6">
          <div className="text-[17px] leading-7">
            <Markdown>{card.front}</Markdown>
          </div>

          {card.code ? <CodeBlock code={card.code} title="main.cpp" className="mt-4" /> : null}

          {choices ? (
            <div className="mt-5">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">
                Choose the answer you expect
              </p>
              <div className="grid gap-2" role="group" aria-label="Answer choices">
                {choices.options.map((option, optionIndex) => {
                  const isCorrect = optionIndex === choices.correctIndex;
                  const chosen = selectedChoice === optionIndex;
                  const revealed = selectedChoice !== null;
                  return (
                    <button
                      key={optionIndex}
                      type="button"
                      disabled={revealed || flipped}
                      onClick={() => setSelectedChoice(optionIndex)}
                      className={cn(
                        'flex items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left font-mono text-[13px] leading-6 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:cursor-default',
                        !revealed && 'border-white/10 bg-white/[0.025] text-mist-100 hover:border-cyan-400/40 hover:bg-cyan-400/[0.06]',
                        revealed && isCorrect && 'border-lime-400/45 bg-lime-400/[0.07] text-lime-100',
                        revealed && chosen && !isCorrect && 'border-rose-400/45 bg-rose-400/[0.07] text-rose-100',
                        revealed && !chosen && !isCorrect && 'border-white/[0.05] bg-white/[0.01] text-mist-500',
                      )}
                    >
                      <span className="mt-0.5 shrink-0 text-[11px] font-semibold text-mist-500">
                        {String.fromCharCode(65 + optionIndex)}
                      </span>
                      <span className="min-w-0 flex-1 whitespace-pre-wrap">{option}</span>
                      {revealed && isCorrect ? (
                        <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-lime-400" aria-hidden="true" />
                      ) : null}
                      {revealed && chosen && !isCorrect ? (
                        <XCircle className="mt-1 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
              {selectedChoice !== null ? (
                <p
                  className={cn(
                    'mt-2.5 rounded-lg border px-3 py-2 text-xs leading-5',
                    selectedChoice === choices.correctIndex
                      ? 'border-lime-400/20 bg-lime-400/[0.05] text-lime-200'
                      : 'border-rose-400/20 bg-rose-400/[0.05] text-rose-200',
                  )}
                  role="status"
                >
                  {selectedChoice === choices.correctIndex
                    ? 'Correct choice. '
                    : 'Not the right option. The correct one is highlighted. '}
                  Now explain the answer out loud, then reveal the model answer to compare.
                </p>
              ) : null}
            </div>
          ) : null}

          {!flipped ? (
            <div className="mt-6 flex flex-col gap-3 border-t border-white/[0.07] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-md text-xs leading-5 text-mist-500">
                Say the answer out loud (or write it down) before you reveal. Retrieval is what builds memory.
                Re-reading feels easier, but it teaches less.
              </p>
              <Button variant="primary" size="lg" onClick={() => setFlipped(true)} className="shrink-0">
                <Eye className="h-4 w-4" aria-hidden="true" /> Show answer <Kbd>Space</Kbd>
              </Button>
            </div>
          ) : (
            <div className="mt-6">
              <motion.div
                key={card.id}
                initial={reduce ? false : { opacity: 0, y: 10, rotateX: -8 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
                style={{ transformPerspective: 900 }}
                className="rounded-2xl border border-lime-400/20 bg-lime-400/[0.035] p-4 sm:p-5"
              >
                <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-lime-300">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> Model answer
                </p>
                <Markdown>{card.back}</Markdown>
              </motion.div>

              <div className="mt-5">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">
                  How well did you recall it?
                </p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {RATING_ORDER.map((rating, ratingIndex) => (
                    <button
                      key={rating}
                      type="button"
                      ref={rating === 'good' ? goodRef : undefined}
                      onClick={() => rate(rating)}
                      className={cn(
                        'flex flex-col gap-1 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                        RATING_BUTTON[rating],
                      )}
                    >
                      <span className="flex items-center justify-between gap-2 text-sm font-semibold">
                        <span>{RATING_LABELS[rating]}</span>
                        <span className="kbd">{ratingIndex + 1}</span>
                      </span>
                      <span className="text-[11px] leading-4 text-mist-400">{RATING_HINTS[rating]}</span>
                      <span className="mt-0.5 text-[11px] font-medium text-mist-200">
                        Next review: {formatInterval(previewIntervalDays(cardProgress, card.id, rating))}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-3 hidden text-[11px] text-mist-500 sm:block">
                  Keyboard: <Kbd>Space</Kbd> reveals · <Kbd>1</Kbd>–<Kbd>4</Kbd> rate · rate honestly. A card you
                  find easy should wait longer.
                </p>
              </div>
            </div>
          )}
        </div>
      </Panel>

      <p className="mt-4 text-center text-[11px] text-mist-600">
        Your ratings are saved automatically. Closing the tab mid-session keeps every card you already reviewed.
      </p>
    </div>
  );
}

export default ReviewPage;
