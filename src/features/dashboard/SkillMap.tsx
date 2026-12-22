import { useNavigate } from 'react-router-dom';
import { Check, Lock } from 'lucide-react';
import { MODULES } from '@/data/curriculum/modules';
import { useForgeStore } from '@/stores/forgeStore';
import { MODULE_ICONS } from '@/lib/content';
import { cn } from '@/lib/utils';

type NodeStatus = 'complete' | 'in-progress' | 'available' | 'planned';

/**
 * Futuristic curriculum skill map: twelve module nodes along a forge track,
 * coloured by real progress. Clicking a node opens that module on the path.
 */
export function SkillMap() {
  const navigate = useNavigate();
  const lessons = useForgeStore((s) => s.lessons);

  const nodes = MODULES.map((module, index) => {
    const total = module.lessonIds.length;
    const completed = module.lessonIds.filter((id) => Boolean(lessons[id]?.completedAt)).length;
    const started = module.lessonIds.some((id) => Boolean(lessons[id]));
    let status: NodeStatus;
    if (total > 0 && completed === total) status = 'complete';
    else if (started) status = 'in-progress';
    else if (module.status === 'complete') status = 'available';
    else status = 'planned';
    return {
      module,
      index,
      completed,
      total,
      status,
      x: 8 + (84 * index) / (MODULES.length - 1),
      y: index % 2 === 0 ? 30 : 68,
    };
  });

  return (
    <div>
      <div className="no-scrollbar overflow-x-auto pb-1">
        <div className="relative h-[260px] min-w-[820px] sm:min-w-0">
          {/* Connections */}
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {nodes.slice(1).map((node, i) => {
              const prev = nodes[i];
              if (!prev) return null;
              const lit = prev.status === 'complete';
              return (
                <line
                  key={node.module.id}
                  x1={prev.x}
                  y1={prev.y}
                  x2={node.x}
                  y2={node.y}
                  stroke={lit ? 'rgba(163,230,53,0.45)' : 'rgb(var(--mist-500) / 0.25)'}
                  strokeWidth={lit ? 1.5 : 1}
                  strokeDasharray={lit ? undefined : '4 5'}
                  vectorEffect="non-scaling-stroke"
                  strokeLinecap="round"
                />
              );
            })}
          </svg>

          {/* Nodes */}
          {nodes.map(({ module, completed, total, status, x, y }) => {
            const Icon = MODULE_ICONS[module.icon];
            const label =
              status === 'complete'
                ? `Module ${module.number}: ${module.title}. Completed ${completed} of ${total} lessons.`
                : status === 'in-progress'
                  ? `Module ${module.number}: ${module.title}. In progress, ${completed} of ${total} lessons done.`
                  : status === 'available'
                    ? `Module ${module.number}: ${module.title}. Ready to start.`
                    : `Module ${module.number}: ${module.title}. Planned module: view objectives and topics.`;
            return (
              <button
                key={module.id}
                type="button"
                onClick={() => navigate(`/path#module-${module.id}`)}
                title={module.tagline}
                className="group absolute flex w-[88px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 rounded-2xl p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <span
                  className={cn(
                    'relative flex h-10 w-10 items-center justify-center rounded-xl border transition-colors duration-150',
                    status === 'complete' && 'border-lime-400/40 bg-lime-400/10 text-lime-200',
                    status === 'in-progress' && 'border-cyan-400/40 bg-cyan-400/10 text-cyan-100',
                    status === 'available' && 'border-white/10 bg-ink-800 text-mist-300 group-hover:border-white/25',
                    status === 'planned' && 'border-dashed border-white/10 bg-transparent text-mist-500 group-hover:border-white/20 group-hover:text-mist-400',
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  <span
                    className={cn(
                      'absolute -left-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full font-mono text-[9px] font-bold',
                      status === 'complete'
                        ? 'bg-lime-400 text-ink-950'
                        : status === 'in-progress'
                          ? 'bg-cyan-400 text-ink-950'
                          : 'border border-white/10 bg-ink-900 text-mist-500',
                    )}
                  >
                    {module.number}
                  </span>
                  {status === 'complete' ? (
                    <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-lime-400 text-ink-950">
                      <Check className="h-2.5 w-2.5" aria-hidden="true" />
                    </span>
                  ) : null}
                  {status === 'planned' ? (
                    <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-ink-700 text-mist-400">
                      <Lock className="h-2 w-2" aria-hidden="true" />
                    </span>
                  ) : null}
                </span>
                <span
                  className={cn(
                    'line-clamp-2 text-center text-[10px] font-medium leading-[13px]',
                    status === 'complete' ? 'text-mist-300' : status === 'in-progress' ? 'text-mist-100' : status === 'available' ? 'text-mist-400' : 'text-mist-600',
                  )}
                >
                  {module.title}
                </span>
                {status === 'in-progress' ? (
                  <span className="text-[9px] font-medium tabular-nums text-mist-500">
                    {completed}/{total}
                  </span>
                ) : null}
                <span className="sr-only">
                  Module {module.number}: {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-white/[0.06] pt-3 text-[11px] text-mist-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-lime-400" /> Completed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" /> In progress
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border border-white/25" /> Ready to start
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border border-dashed border-white/25" /> Planned
        </span>
      </div>
    </div>
  );
}
