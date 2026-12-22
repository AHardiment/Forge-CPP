import { Button } from './button';
import { cn } from '@/lib/utils';

/**
 * Quiet "Show more / Show less" footer for long lists.
 * Shows a muted count so the learner always knows how much is hidden.
 */
export function ShowMore({
  visible,
  total,
  step,
  onShowMore,
  onShowLess,
  unit = 'items',
  className,
}: {
  /** Number of items currently rendered. */
  visible: number;
  /** Total number of items in the list. */
  total: number;
  /** How many more items one click reveals. */
  step: number;
  onShowMore: () => void;
  /** When given, a "Show less" button appears once more than one page is visible. */
  onShowLess?: () => void;
  /** Plural noun shown in the count, e.g. "problems", "lessons". */
  unit?: string;
  className?: string;
}) {
  const shown = Math.min(visible, total);
  const remaining = Math.max(0, total - shown);
  const canCollapse = Boolean(onShowLess) && visible > step;
  if (remaining === 0 && !canCollapse) return null;
  const next = Math.min(step, remaining);

  return (
    <div
      className={cn('flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-4', className)}
      data-testid="show-more"
    >
      <span className="text-xs tabular-nums text-mist-500" aria-live="polite">
        Showing {shown} of {total} {unit}
      </span>
      {remaining > 0 ? (
        <Button variant="ghost" size="sm" onClick={onShowMore}>
          Show {next} more
        </Button>
      ) : null}
      {canCollapse ? (
        <Button variant="ghost" size="sm" onClick={onShowLess}>
          Show less
        </Button>
      ) : null}
    </div>
  );
}
