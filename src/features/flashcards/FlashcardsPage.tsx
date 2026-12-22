import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Brain,
  Bug,
  CheckCircle2,
  Clock,
  Code2,
  Gauge,
  Layers,
  Play,
  Plus,
  Puzzle,
  Target,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import type { FlashcardKind, FlashcardSeed } from '@/types';
import {
  Badge,
  Button,
  PageHeader,
  Panel,
  Progress,
  Select,
  StatBlock,
  Textarea,
  buttonVariants,
} from '@/components/ui';
import { ShowMore } from '@/components/ui/show-more';
import { flashcardSeeds } from '@/data/flashcards';
import { MODULES, MODULE_MAP } from '@/data/curriculum/modules';
import { TOPICS, TOPIC_MAP, topicTitle } from '@/data/topics';
import { useForgeStore } from '@/stores/forgeStore';
import { FLASHCARD_KIND_META } from '@/lib/content';
import { computeMastery, isDue, type TopicMastery } from '@/services/progress/srs';
import { dateKey, formatMinutes } from '@/lib/date';
import { cn, pluralise } from '@/lib/utils';

const KIND_ORDER: FlashcardKind[] = ['definition', 'predict', 'bug', 'complete', 'pattern', 'complexity'];

/** Lists longer than this start collapsed behind "Show more". */
const MODULE_DECK_STEP = 6;
const CUSTOM_CARD_STEP = 5;

const KIND_ICONS: Record<FlashcardKind, LucideIcon> = {
  definition: BookOpen,
  predict: Play,
  bug: Bug,
  complete: Code2,
  pattern: Puzzle,
  complexity: Gauge,
};

interface ModuleDeck {
  moduleId: string;
  title: string;
  number: number;
  accent: 'cyan' | 'lime' | 'amber' | 'violet' | 'rose' | 'sky';
  count: number;
  due: number;
  mastery: number | null;
}

function sectionTitle(title: string, hint?: string) {
  return (
    <div className="mb-3.5">
      <h2 className="font-display text-lg font-semibold text-mist-50">{title}</h2>
      {hint ? <p className="mt-1 text-xs leading-5 text-mist-500">{hint}</p> : null}
    </div>
  );
}

function FlashcardsPage() {
  const state = useForgeStore();
  const addCustomCard = useForgeStore((s) => s.addCustomCard);
  const removeCustomCard = useForgeStore((s) => s.removeCustomCard);

  // Form state for manual cards.
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [kind, setKind] = useState<FlashcardKind>('definition');
  const [topicId, setTopicId] = useState('cpp-basics');
  const [formError, setFormError] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const [moduleDeckCount, setModuleDeckCount] = useState(MODULE_DECK_STEP);
  const [customCardCount, setCustomCardCount] = useState(CUSTOM_CARD_STEP);
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  const cards = useMemo<FlashcardSeed[]>(() => [...state.customCards, ...flashcardSeeds], [state.customCards]);

  const dueCount = useMemo(
    () => cards.filter((card) => isDue(state.flashcards[card.id])).length,
    [cards, state.flashcards],
  );

  const strongCount = useMemo(
    () => cards.filter((card) => (state.flashcards[card.id]?.intervalDays ?? 0) >= 21).length,
    [cards, state.flashcards],
  );

  const newCount = useMemo(() => cards.filter((card) => !state.flashcards[card.id]).length, [cards, state.flashcards]);

  const reviewsCompleted = useMemo(
    () => Math.round(Object.values(state.activity).reduce((sum, day) => sum + day.reviews, 0)),
    [state.activity],
  );

  const todayReviews = state.activity[dateKey()]?.reviews ?? 0;
  const todayMinutes = state.activity[dateKey()]?.minutes ?? 0;

  const kindDecks = useMemo(
    () =>
      KIND_ORDER.map((k) => {
        const inKind = cards.filter((card) => card.kind === k);
        return {
          kind: k,
          total: inKind.length,
          due: inKind.filter((card) => isDue(state.flashcards[card.id])).length,
        };
      }),
    [cards, state.flashcards],
  );

  const moduleDecks = useMemo<ModuleDeck[]>(() => {
    const mastery = computeMastery(state);
    const grouped = new Map<string, { count: number; due: number }>();
    for (const card of cards) {
      const moduleId = card.topicIds.map((id) => TOPIC_MAP[id]?.moduleId).find((v): v is string => Boolean(v));
      if (!moduleId || !MODULE_MAP[moduleId]) continue;
      const entry = grouped.get(moduleId) ?? { count: 0, due: 0 };
      entry.count += 1;
      if (isDue(state.flashcards[card.id])) entry.due += 1;
      grouped.set(moduleId, entry);
    }
    return Array.from(grouped.entries())
      .map(([moduleId, entry]): ModuleDeck => {
        const module = MODULE_MAP[moduleId];
        const scored = TOPICS.filter((t) => t.moduleId === moduleId)
          .map((t) => mastery[t.id])
          .filter((m): m is TopicMastery => m !== undefined && m.total > 0.25);
        const avg =
          scored.length > 0 ? Math.round(scored.reduce((sum, m) => sum + m.score, 0) / scored.length) : null;
        return {
          moduleId,
          title: module?.title ?? moduleId,
          number: module?.number ?? 99,
          accent: module?.accent ?? 'cyan',
          count: entry.count,
          due: entry.due,
          mastery: avg,
        };
      })
      .sort((a, b) => a.number - b.number);
  }, [cards, state]);

  const handleAddCard = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanFront = front.trim();
    const cleanBack = back.trim();
    if (!cleanFront || !cleanBack) {
      setFormError('Add both a question (front) and an answer (back).');
      return;
    }
    if (!TOPIC_MAP[topicId]) {
      setFormError('Choose a topic so the card can feed your mastery tracking.');
      return;
    }
    const seed: FlashcardSeed = {
      id: `custom-${Date.now()}`,
      front: cleanFront,
      back: cleanBack,
      kind,
      topicIds: [topicId],
    };
    addCustomCard(seed);
    setFront('');
    setBack('');
    setFormError(null);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2200);
  };

  const strengthPct = cards.length === 0 ? 0 : Math.round((strongCount / cards.length) * 100);

  return (
    <div>
      <PageHeader
        eyebrow="Spaced repetition"
        title="Flashcards & Revision"
        description="Retrieval practice on a schedule. Each card asks you to recall, predict, debug or explain, not only recognise a definition. Ratings decide when you see the card again."
        actions={
          <Link to="/flashcards/review" className={buttonVariants({ variant: dueCount > 0 ? 'primary' : 'secondary' })}>
            {dueCount > 0 ? `Review ${dueCount} due` : 'Open review'}
          </Link>
        }
      />

      {/* Hero: today's review */}
      <Panel className="p-6 sm:p-7">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-mist-500">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Today’s review
            </div>
            <h2 className="mt-2 font-display text-2xl font-semibold leading-tight text-mist-50 sm:text-3xl">
              {dueCount > 0 ? (
                <>
                  {dueCount} {pluralise(dueCount, 'card')} {dueCount === 1 ? 'is' : 'are'} due
                </>
              ) : (
                'All caught up'
              )}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-mist-400">
              {dueCount > 0
                ? 'A focused session of a few minutes is enough. Answer each card in your head first, then reveal the model answer and rate how it felt.'
                : 'Nothing is due right now. You can get ahead by reviewing cards early, or target the topics where your mastery is lowest.'}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              {dueCount > 0 ? (
                <Link to="/flashcards/review" className={buttonVariants({ size: 'md' })}>
                  Start review <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <Link to="/flashcards/review?mode=all" className={buttonVariants({ size: 'md' })}>
                  Review ahead <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
              {dueCount > 0 ? (
                <Link to="/flashcards/review?mode=all" className={buttonVariants({ variant: 'secondary', size: 'md' })}>
                  Review ahead
                </Link>
              ) : null}
              <Link to="/flashcards/review?mode=weak" className={buttonVariants({ variant: 'secondary', size: 'md' })}>
                <Target className="h-4 w-4" aria-hidden="true" /> Practise weak topics
              </Link>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-mist-500">Memory strength</span>
              <span className="text-sm font-semibold tabular-nums text-mist-100">{strengthPct}%</span>
            </div>
            <Progress value={strengthPct} tone="cyan" size="sm" label="Share of cards with a long review interval" className="mt-2" />
            <p className="mt-2 text-xs leading-5 text-mist-500">
              {strongCount} of {cards.length} cards are on a 3-week-or-longer interval, a sign of durable memory.
            </p>
            <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-4">
              <div>
                <dt className="text-xs text-mist-500">New</dt>
                <dd className="mt-0.5 font-display text-lg font-semibold tabular-nums text-mist-100">{newCount}</dd>
              </div>
              <div>
                <dt className="text-xs text-mist-500">Due</dt>
                <dd className="mt-0.5 font-display text-lg font-semibold tabular-nums text-mist-100">{dueCount}</dd>
              </div>
              <div>
                <dt className="text-xs text-mist-500">Today</dt>
                <dd className="mt-0.5 font-display text-lg font-semibold tabular-nums text-mist-100">
                  {Math.round(todayReviews)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </Panel>

      {/* Stats */}
      <Panel className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5 p-5 sm:grid-cols-4">
        <StatBlock label="Total cards" value={cards.length} hint={`${state.customCards.length} written by you`} icon={<Layers aria-hidden="true" />} />
        <StatBlock label="Due today" value={dueCount} hint={dueCount > 0 ? 'Ready to review now' : 'Nothing waiting'} tone={dueCount > 0 ? 'amber' : 'lime'} icon={<Clock aria-hidden="true" />} />
        <StatBlock label="Reviews completed" value={reviewsCompleted} hint={todayReviews > 0 ? `${Math.round(todayReviews)} today · ${formatMinutes(todayMinutes)} studied` : 'Across all sessions'} tone="cyan" icon={<CheckCircle2 aria-hidden="true" />} />
        <StatBlock label="Strong memory" value={strongCount} hint="Interval of 21+ days" tone="lime" icon={<Brain aria-hidden="true" />} />
      </Panel>

      {/* Decks by card type */}
      <section className="mt-8">
        {sectionTitle(
          'Decks by card type',
          'Revision is not only definitions. Pick the kind of thinking you want to train.',
        )}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {kindDecks.map(({ kind: cardKind, total, due }) => {
            const meta = FLASHCARD_KIND_META[cardKind];
            const Icon = KIND_ICONS[cardKind];
            return (
              <Link
                key={cardKind}
                to={`/flashcards/review?kind=${cardKind}`}
                className="group flex flex-col rounded-2xl border border-white/[0.06] bg-ink-850 p-5 transition-colors hover:border-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
              >
                <div className="flex items-start justify-between gap-3">
                  <Icon className="h-5 w-5 text-mist-500" aria-hidden="true" />
                  <span className="text-xs tabular-nums text-mist-500">
                    {due > 0 ? `${due} due · ` : ''}
                    {total} {pluralise(total, 'card')}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-base font-semibold text-mist-50">{meta.label}</h3>
                <p className="mt-1 flex-1 text-sm leading-6 text-mist-400">{meta.blurb}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-mist-300 transition-colors group-hover:text-mist-50">
                  {due > 0 ? `Review ${due} due` : total > 0 ? `Review ${total} cards` : 'No cards yet'}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Module decks + custom cards */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.05fr_1fr]">
        <section>
          {sectionTitle('Decks by module', 'Cards follow the topic they test. Review a module deck to strengthen a whole area.')}
          <Panel className="divide-y divide-white/[0.06] overflow-hidden">
            {moduleDecks.slice(0, moduleDeckCount).map((deck) => (
              <div key={deck.moduleId} className="flex items-center gap-3 px-4 py-3.5">
                <span className="w-7 shrink-0 font-display text-xs font-medium text-mist-500">M{deck.number}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-mist-100">{deck.title}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-mist-500">
                    <span>{deck.count} {pluralise(deck.count, 'card')}</span>
                    {deck.due > 0 ? <span className="text-amber-300">· {deck.due} due</span> : null}
                    {deck.mastery !== null ? (
                      <span className="inline-flex items-center gap-1">
                        · mastery <span className="font-semibold text-mist-300">{deck.mastery}%</span>
                      </span>
                    ) : (
                      <span>· no mastery evidence yet</span>
                    )}
                  </p>
                </div>
                <Link
                  to={`/flashcards/review?module=${deck.moduleId}`}
                  className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium text-mist-400 transition-colors hover:bg-white/[0.05] hover:text-mist-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                  aria-label={`Review the ${deck.title} deck`}
                >
                  Review
                </Link>
              </div>
            ))}
          </Panel>
          <ShowMore
            visible={moduleDeckCount}
            total={moduleDecks.length}
            step={MODULE_DECK_STEP}
            unit="module decks"
            onShowMore={() => setModuleDeckCount((n) => n + MODULE_DECK_STEP)}
            onShowLess={() => setModuleDeckCount(MODULE_DECK_STEP)}
            className="justify-start"
          />
        </section>

        <section className="space-y-4">
          {sectionTitle('Create a card', 'Turn a mistake you made, or a fact you keep forgetting, into a card you will see again.')}
          <Panel className="p-4 sm:p-5">
            <form onSubmit={handleAddCard} className="space-y-3.5" noValidate>
              <div>
                <label htmlFor="card-front" className="mb-1.5 block text-xs font-medium text-mist-300">
                  Front (the question or prompt)
                </label>
                <Textarea
                  id="card-front"
                  rows={2}
                  value={front}
                  onChange={(event) => setFront(event.target.value)}
                  placeholder="e.g. What does `std::vector::reserve` change, and what does it not change?"
                  maxLength={600}
                />
              </div>
              <div>
                <label htmlFor="card-back" className="mb-1.5 block text-xs font-medium text-mist-300">
                  Back (the model answer; markdown and code blocks welcome)
                </label>
                <Textarea
                  id="card-back"
                  rows={4}
                  value={back}
                  onChange={(event) => setBack(event.target.value)}
                  placeholder="Explain the answer precisely. Include a short example if it helps."
                  maxLength={2500}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="card-kind" className="mb-1.5 block text-xs font-medium text-mist-300">
                    Card type
                  </label>
                  <Select id="card-kind" value={kind} onChange={(event) => setKind(event.target.value as FlashcardKind)}>
                    {KIND_ORDER.map((k) => (
                      <option key={k} value={k}>
                        {FLASHCARD_KIND_META[k].label}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label htmlFor="card-topic" className="mb-1.5 block text-xs font-medium text-mist-300">
                    Topic
                  </label>
                  <Select id="card-topic" value={topicId} onChange={(event) => setTopicId(event.target.value)}>
                    {MODULES.map((module) => {
                      const topics = TOPICS.filter((t) => t.moduleId === module.id);
                      if (topics.length === 0) return null;
                      return (
                        <optgroup key={module.id} label={`Module ${module.number} · ${module.title}`}>
                          {topics.map((topic) => (
                            <option key={topic.id} value={topic.id}>
                              {topic.title}
                            </option>
                          ))}
                        </optgroup>
                      );
                    })}
                  </Select>
                </div>
              </div>
              {formError ? (
                <p className="rounded-lg border border-rose-400/25 bg-rose-400/[0.06] px-3 py-2 text-xs leading-5 text-rose-200" role="alert">
                  {formError}
                </p>
              ) : null}
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" variant="primary" size="sm">
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add to my deck
                </Button>
                {justAdded ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-lime-300" role="status">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Card added. It is due now
                  </span>
                ) : (
                  <span className="text-[11px] text-mist-500">New cards enter your schedule immediately.</span>
                )}
              </div>
            </form>
          </Panel>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-mist-100">
              Your cards <span className="ml-1 font-normal text-mist-500">({state.customCards.length})</span>
            </h3>
            {state.customCards.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 bg-ink-850/40 px-4 py-6 text-center">
                <p className="text-sm font-medium text-mist-200">No custom cards yet</p>
                <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-mist-500">
                  The best cards come from your own mistakes: a compiler error that surprised you, a loop boundary
                  that caught you out, a question you missed in a quiz.
                </p>
              </div>
            ) : (
              <ul className="space-y-2">
                {state.customCards.slice(0, customCardCount).map((card) => {
                  const meta = FLASHCARD_KIND_META[card.kind];
                  const firstTopic = card.topicIds[0];
                  return (
                    <li
                      key={card.id}
                      className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-ink-850/70 px-3.5 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                          {firstTopic ? (
                            <span className="text-[11px] text-mist-500">{topicTitle(firstTopic)}</span>
                          ) : null}
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-sm leading-5 text-mist-200">{card.front}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => removeCustomCard(card.id)}
                        aria-label={`Delete card: ${card.front.slice(0, 60)}`}
                        title="Delete card"
                        className="shrink-0 text-mist-500 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
            {state.customCards.length > 0 ? (
              <ShowMore
                visible={customCardCount}
                total={state.customCards.length}
                step={CUSTOM_CARD_STEP}
                unit="cards"
                onShowMore={() => setCustomCardCount((n) => n + CUSTOM_CARD_STEP)}
                onShowLess={() => setCustomCardCount(CUSTOM_CARD_STEP)}
                className="justify-start pt-2"
              />
            ) : null}
          </div>
        </section>
      </div>

      {/* How revision works */}
      <section className="mt-8">
        <Panel className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <div className="min-w-0">
              <h2 className="font-display text-lg font-semibold text-mist-50">How revision works here</h2>
              <p className="mt-1 max-w-3xl text-sm leading-6 text-mist-400">
                Revision is scheduled with an SM-2-style algorithm. You rate each card after revealing the answer, and
                the rating decides when you see it again.
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowHowItWorks((open) => !open)}
              aria-expanded={showHowItWorks}
              aria-controls="how-revision-works"
            >
              {showHowItWorks ? 'Hide details' : 'Show details'}
            </Button>
          </div>
          <div
            id="how-revision-works"
            hidden={!showHowItWorks}
            className={cn('mt-5', showHowItWorks ? 'block' : 'hidden')}
          >
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Again',
                body: 'You forgot it. The card comes back tomorrow and its ease factor drops, so intervals stay short until it sticks.',
                color: 'text-rose-300',
              },
              {
                title: 'Hard',
                body: 'You recalled it with effort. The interval grows only a little; effortful recall is still useful practice.',
                color: 'text-amber-300',
              },
              {
                title: 'Good',
                body: 'Correct recall. Intervals stretch: 1 day, then 6 days, then multiplied by the card’s ease factor.',
                color: 'text-cyan-300',
              },
              {
                title: 'Easy',
                body: 'Instant and confident. The interval stretches further and the ease factor rises slightly.',
                color: 'text-lime-300',
              },
            ].map((item) => (
              <div key={item.title}>
                <p className={cn('text-sm font-medium', item.color)}>{item.title}</p>
                <p className="mt-1.5 text-sm leading-6 text-mist-400">{item.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-5 text-mist-500">
            Every rating also feeds your topic mastery: <span className="text-mist-300">Good</span> and{' '}
            <span className="text-mist-300">Easy</span> count as strong evidence, <span className="text-mist-300">Hard</span>{' '}
            counts as partial evidence, and <span className="text-mist-300">Again</span> tells the platform that the
            concept needs more work. That is why “Practise weak topics” focuses on the cards behind your lowest mastery
            scores.
          </p>
          </div>
        </Panel>
      </section>
    </div>
  );
}

export default FlashcardsPage;
