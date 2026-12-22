import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { MasteryLevel } from '@/types';
import { MODULES } from '@/data/curriculum/modules';
import { TOPICS } from '@/data/topics';
import { MASTERY_META, type TopicMastery } from '@/services/progress/srs';
import { Progress, type ProgressTone } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

const LEVEL_CELL: Record<MasteryLevel, string> = {
  unseen: 'border-white/[0.06] bg-white/[0.02] hover:border-white/20',
  learning: 'border-rose-400/25 bg-rose-400/[0.06] hover:border-rose-400/55',
  familiar: 'border-amber-400/25 bg-amber-400/[0.06] hover:border-amber-400/55',
  proficient: 'border-cyan-400/30 bg-cyan-400/[0.07] hover:border-cyan-400/60',
  mastered: 'border-lime-400/35 bg-lime-400/[0.08] hover:border-lime-400/65',
};

const LEVEL_TONE: Record<MasteryLevel, ProgressTone> = {
  unseen: 'sky',
  learning: 'rose',
  familiar: 'amber',
  proficient: 'cyan',
  mastered: 'lime',
};

const LEVEL_SWATCH: Record<MasteryLevel, string> = {
  unseen: 'bg-white/[0.06]',
  learning: 'bg-rose-400/70',
  familiar: 'bg-amber-400/70',
  proficient: 'bg-cyan-400/70',
  mastered: 'bg-lime-400/80',
};

const LEVEL_ORDER: MasteryLevel[] = ['unseen', 'learning', 'familiar', 'proficient', 'mastered'];

function freshness(lastAt: string | undefined): string {
  if (!lastAt) return 'no evidence yet';
  const days = Math.floor((Date.now() - new Date(lastAt).getTime()) / 86_400_000);
  if (days <= 0) return 'evidence from today';
  if (days === 1) return 'evidence from yesterday';
  return `last evidence ${days} days ago`;
}

interface ModuleBlock {
  id: string;
  number: number;
  title: string;
  topics: { id: string; title: string }[];
  withEvidence: number;
  mastered: number;
}

function ModuleSection({ block, mastery }: { block: ModuleBlock; mastery: Record<string, TopicMastery> }) {
  return (
    <section aria-label={`Module ${block.number}: ${block.title}`}>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="font-display text-sm font-semibold text-mist-100">
          <span className="mr-1.5 font-mono text-xs text-mist-500">M{block.number}</span>
          {block.title}
        </h3>
        <span className="text-[11px] text-mist-500">
          {block.withEvidence}/{block.topics.length} with evidence · {block.mastered} mastered
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {block.topics.map((topic) => {
          const m = mastery[topic.id];
          const level: MasteryLevel = m?.level ?? 'unseen';
          const score = m?.score ?? 0;
          return (
            <Link
              key={topic.id}
              to={`/flashcards/review?topic=${topic.id}`}
              title={`${topic.title}: ${level === 'unseen' ? 'no evidence yet' : `${score}% mastery, ${level}, ${freshness(m?.lastAt)}`}. Open a flashcard review for this topic.`}
              className={cn(
                'group block rounded-xl border p-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                LEVEL_CELL[level],
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[13px] font-medium leading-5 text-mist-100">{topic.title}</span>
                <span
                  className={cn(
                    'shrink-0 font-mono text-xs font-semibold tabular-nums',
                    level === 'unseen'
                      ? 'text-mist-600'
                      : level === 'mastered'
                        ? 'text-lime-300'
                        : level === 'proficient'
                          ? 'text-cyan-300'
                          : level === 'familiar'
                            ? 'text-amber-300'
                            : 'text-rose-300',
                  )}
                >
                  {level === 'unseen' ? '–' : `${score}%`}
                </span>
              </div>
              <Progress
                value={score}
                tone={LEVEL_TONE[level]}
                size="sm"
                className="mt-2.5"
                label={`${topic.title} mastery`}
              />
              <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
                <span
                  className={cn(
                    'font-medium',
                    level === 'unseen'
                      ? 'text-mist-500'
                      : level === 'mastered'
                        ? 'text-lime-300/90'
                        : level === 'proficient'
                          ? 'text-cyan-300/90'
                          : level === 'familiar'
                            ? 'text-amber-300/90'
                            : 'text-rose-300/90',
                  )}
                >
                  {MASTERY_META[level].label}
                </span>
                <span className="text-mist-600 transition-colors group-hover:text-cyan-300">
                  {level === 'unseen' ? 'Start' : 'Revise'} →
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Skill Mastery Matrix: every topic in the curriculum, grouped by module and
 * coloured by its evidence-based mastery level. Click a topic to revise it.
 *
 * With `collapseEmpty`, modules that have no evidence yet move below the
 * rest and stay folded behind a plain toggle so the list stays short.
 */
export function MasteryMatrix({
  mastery,
  collapseEmpty = false,
}: {
  mastery: Record<string, TopicMastery>;
  collapseEmpty?: boolean;
}) {
  const [showEmpty, setShowEmpty] = useState(false);

  const blocks: ModuleBlock[] = MODULES.map((module) => {
    const topics = TOPICS.filter((topic) => topic.moduleId === module.id).map((topic) => ({
      id: topic.id,
      title: topic.title,
    }));
    const withEvidence = topics.filter((topic) => (mastery[topic.id]?.level ?? 'unseen') !== 'unseen').length;
    const mastered = topics.filter((topic) => mastery[topic.id]?.level === 'mastered').length;
    return { id: module.id, number: module.number, title: module.title, topics, withEvidence, mastered };
  }).filter((block) => block.topics.length > 0);

  const active = blocks.filter((block) => block.withEvidence > 0);
  const empty = blocks.filter((block) => block.withEvidence === 0);
  const canCollapse = collapseEmpty && active.length > 0 && empty.length > 0;

  return (
    <div>
      {/* Legend */}
      <ul className="mb-5 flex flex-wrap gap-x-4 gap-y-2">
        {LEVEL_ORDER.map((level) => (
          <li key={level} className="flex items-center gap-2 text-xs">
            <span className={cn('h-2.5 w-2.5 shrink-0 rounded-sm', LEVEL_SWATCH[level])} aria-hidden="true" />
            <span className="font-medium text-mist-200">{MASTERY_META[level].label}</span>
            <span className="hidden text-mist-500 lg:inline">: {MASTERY_META[level].description}</span>
          </li>
        ))}
      </ul>

      <div className="space-y-6">
        {active.map((block) => (
          <ModuleSection key={block.id} block={block} mastery={mastery} />
        ))}
        {empty.length > 0 && (!canCollapse || showEmpty)
          ? empty.map((block) => <ModuleSection key={block.id} block={block} mastery={mastery} />)
          : null}
      </div>

      {canCollapse ? (
        <div className="mt-6 border-t border-white/[0.06] pt-4">
          <button
            type="button"
            onClick={() => setShowEmpty((value) => !value)}
            aria-expanded={showEmpty}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-mist-400 transition-colors hover:bg-white/[0.04] hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
          >
            {showEmpty ? 'Show fewer' : `Show ${empty.length} ${empty.length === 1 ? 'module' : 'modules'} with no evidence yet`}
          </button>
        </div>
      ) : null}
    </div>
  );
}
