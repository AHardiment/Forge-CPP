import { Lightbulb, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Markdown } from '@/components/content/markdown';
import { cn } from '@/lib/utils';

/** Progressive hints: one at a time, each one more concrete than the last. */
export function HintList({
  hints,
  revealed,
  onReveal,
  className,
}: {
  hints: string[];
  revealed: number;
  onReveal: () => void;
  className?: string;
}) {
  return (
    <div className={className}>
      <ol className="space-y-2">
        {hints.map((hint, index) => {
          const unlocked = index < revealed;
          return (
            <li
              key={index}
              className={cn(
                'rounded-xl border px-3.5 py-3',
                unlocked ? 'border-amber-400/20 bg-amber-400/[0.04]' : 'border-white/[0.06] bg-white/[0.015]',
              )}
            >
              <div
                className={cn(
                  'flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]',
                  unlocked ? 'text-amber-300' : 'text-mist-500',
                )}
              >
                {unlocked ? (
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Hint {index + 1} of {hints.length}
              </div>
              {unlocked ? (
                <Markdown compact className="mt-2">
                  {hint}
                </Markdown>
              ) : (
                <p className="mt-1 text-xs leading-5 text-mist-500">
                  {index === revealed ? 'Available now. This reveals the next step in the thinking process.' : 'Reveal the earlier hints first.'}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {revealed < hints.length ? (
        <Button variant="secondary" size="sm" className="mt-3" onClick={onReveal}>
          <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
          Reveal hint {revealed + 1} of {hints.length}
        </Button>
      ) : (
        <p className="mt-3 text-xs leading-5 text-mist-500">
          All hints revealed. Using hints is part of learning, but try to solve a similar problem without them next
          time to make sure you can do it alone.
        </p>
      )}
    </div>
  );
}
