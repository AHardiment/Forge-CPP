import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Lightweight CSS tooltip that also shows on keyboard focus. */
export function Tooltip({
  label,
  children,
  side = 'right',
  className,
}: {
  label: ReactNode;
  children: ReactNode;
  side?: 'right' | 'top' | 'bottom';
  className?: string;
}) {
  const position =
    side === 'right'
      ? 'left-full top-1/2 ml-3 -translate-y-1/2'
      : side === 'top'
        ? 'bottom-full left-1/2 mb-2 -translate-x-1/2'
        : 'top-full left-1/2 mt-2 -translate-x-1/2';
  return (
    <span className={cn('group/tt relative inline-flex', className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          'pointer-events-none absolute z-50 whitespace-nowrap rounded-lg border border-white/10 bg-ink-800 px-2.5 py-1.5 text-xs font-medium text-mist-100 opacity-0 shadow-lift transition-opacity duration-150 group-hover/tt:opacity-100 group-focus-within/tt:opacity-100',
          position,
        )}
      >
        {label}
      </span>
    </span>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="kbd">{children}</kbd>;
}
