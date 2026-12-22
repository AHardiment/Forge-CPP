import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-ink-850/40 px-6 py-12 text-center',
        className,
      )}
    >
      {icon ? (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.07] text-cyan-300 [&>svg]:h-5 [&>svg]:w-5">
          {icon}
        </div>
      ) : null}
      <h3 className="font-display text-lg font-semibold text-mist-50">{title}</h3>
      {description ? <p className="mt-1.5 max-w-md text-sm leading-6 text-mist-400">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-lg bg-white/[0.05]',
        className,
      )}
      aria-hidden="true"
    />
  );
}

/** Full-page loading state for lazily loaded routes. */
export function PageLoader({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center gap-4" role="status" aria-live="polite">
      <div className="relative flex h-14 w-14 items-center justify-center">
        <span className="absolute inset-0 animate-spin-slow rounded-2xl border border-dashed border-cyan-400/40" />
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400 font-display text-lg font-bold text-ink-950">
          F
        </span>
      </div>
      <p className="text-sm text-mist-400">{label}…</p>
    </div>
  );
}
