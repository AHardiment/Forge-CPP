import { Link } from 'react-router-dom';
import { Check, Clock, Lock, Play } from 'lucide-react';
import { MODULES } from '@/data/curriculum/modules';
import { useForgeStore } from '@/stores/forgeStore';
import { MODULE_ICONS } from '@/lib/content';
import { cn } from '@/lib/utils';

type TreeNodeStatus = 'complete' | 'in-progress' | 'available' | 'planned' | 'locked';

/**
 * The skill tree: every module as a node on a forge spine. Authored modules
 * unlock through real progress; planned modules show the path ahead.
 */
export function SkillTree() {
  const lessons = useForgeStore((s) => s.lessons);

  const statuses = MODULES.map((module) => {
    const total = module.lessonIds.length;
    const completed = module.lessonIds.filter((id) => Boolean(lessons[id]?.completedAt)).length;
    const started = module.lessonIds.some((id) => Boolean(lessons[id]));
    const hasContent = total > 0;
    return { module, total, completed, started, hasContent };
  });

  const isComplete = (moduleId: string): boolean => {
    const entry = statuses.find((s) => s.module.id === moduleId);
    return Boolean(entry && entry.hasContent && entry.completed === entry.total);
  };

  return (
    <ol className="relative space-y-2">
      {statuses.map(({ module, total, completed, started, hasContent }, index) => {
        const prerequisitesDone = module.prerequisites.every(isComplete);
        let status: TreeNodeStatus;
        if (hasContent && completed === total) status = 'complete';
        else if (hasContent && started) status = 'in-progress';
        else if (hasContent && prerequisitesDone) status = 'available';
        else if (prerequisitesDone) status = 'planned';
        else status = 'locked';

        const Icon = MODULE_ICONS[module.icon];
        const next = statuses[index + 1];
        const lineLit = status === 'complete';
        const percent = hasContent ? Math.round((completed / total) * 100) : 0;

        const statusLabel: Record<TreeNodeStatus, string> = {
          complete: 'Complete',
          'in-progress': 'In progress',
          available: 'Ready to start',
          planned: 'Planned',
          locked: 'Locked',
        };

        return (
          <li key={module.id} className="relative pl-[58px] sm:pl-[66px]">
            {next ? (
              <span
                className={cn(
                  'absolute left-[21px] top-[46px] h-[calc(100%-14px)] w-px sm:left-[25px]',
                  lineLit ? 'bg-lime-400/40' : '',
                )}
                style={
                  lineLit
                    ? undefined
                    : {
                        backgroundImage:
                          'repeating-linear-gradient(to bottom, rgb(var(--mist-500) / 0.45) 0 4px, transparent 4px 8px)',
                      }
                }
                aria-hidden="true"
              />
            ) : null}

            <span
              className={cn(
                'absolute left-0 top-1.5 flex h-11 w-11 items-center justify-center rounded-2xl border sm:h-[52px] sm:w-[52px]',
                status === 'complete' && 'border-lime-400/40 bg-lime-400/10 text-lime-200',
                status === 'in-progress' && 'border-cyan-400/40 bg-cyan-400/10 text-cyan-100',
                status === 'available' && 'border-white/10 bg-ink-800 text-mist-300',
                status === 'planned' && 'border-dashed border-white/10 bg-transparent text-mist-500',
                status === 'locked' && 'border-white/[0.06] border-dashed bg-transparent text-mist-600',
              )}
              aria-hidden="true"
            >
              <Icon className="h-5 w-5" />
              <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-ink-700 font-mono text-[9px] font-medium text-mist-400">
                {module.number}
              </span>
            </span>

            <Link
              to={`/path#module-${module.id}`}
              className={cn(
                'group flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-white/[0.06] bg-ink-850 px-4 py-3 transition-colors hover:border-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                status === 'in-progress' && 'border-cyan-400/25',
              )}
            >
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className={cn('font-display text-[15px] font-semibold', status === 'locked' || status === 'planned' ? 'text-mist-400' : 'text-mist-50')}>
                    {module.title}
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 text-[11px] font-medium',
                      status === 'complete' && 'text-lime-300',
                      status === 'in-progress' && 'text-cyan-300',
                      status === 'available' && 'text-mist-400',
                      status === 'planned' && 'text-mist-500',
                      status === 'locked' && 'text-mist-500',
                    )}
                  >
                    {status === 'complete' ? <Check className="h-2.5 w-2.5" aria-hidden="true" /> : null}
                    {status === 'in-progress' ? <Play className="h-2.5 w-2.5" aria-hidden="true" /> : null}
                    {status === 'planned' ? <Clock className="h-2.5 w-2.5" aria-hidden="true" /> : null}
                    {status === 'locked' ? <Lock className="h-2.5 w-2.5" aria-hidden="true" /> : null}
                    {statusLabel[status]}
                  </span>
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-mist-500">{module.tagline}</span>
              </span>

              <span className="flex w-full items-center gap-3 sm:w-[210px]">
                {hasContent ? (
                  <>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                      <span
                        className={cn('block h-full rounded-full', status === 'complete' ? 'bg-lime-400' : 'bg-cyan-400')}
                        style={{ width: `${percent}%` }}
                      />
                    </span>
                    <span className="w-10 shrink-0 text-right font-mono text-[11px] tabular-nums text-mist-400">
                      {completed}/{total}
                    </span>
                  </>
                ) : (
                  <span className="text-[11px] text-mist-500">
                    {module.topics.length} topics · {module.estimatedHours}h planned
                  </span>
                )}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
