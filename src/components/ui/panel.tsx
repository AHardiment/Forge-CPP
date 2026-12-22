import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Panel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-2xl border border-white/[0.06] bg-ink-850 shadow-panel', className)} {...props} />;
}

export function GlowPanel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('forge-panel-glow', className)} {...props} />;
}

/** Page header: quiet label, clear title, one short description line, optional actions. */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn('mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0">
        {eyebrow ? <div className="mb-1.5 text-[13px] font-medium text-mist-500">{eyebrow}</div> : null}
        <h1 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.01em] text-mist-50 sm:text-[30px]">
          {title}
        </h1>
        {description ? <p className="mt-2 max-w-xl text-sm leading-6 text-mist-400">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

/** Small label/value stat block used in stat strips. Values stay neutral so colour means something. */
export function StatBlock({
  label,
  value,
  hint,
  icon,
  className,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  tone?: 'default' | 'cyan' | 'lime' | 'amber' | 'violet' | 'rose';
  className?: string;
}) {
  return (
    <div className={cn('min-w-0', className)}>
      <div className="flex items-center gap-1.5 text-xs font-medium text-mist-500">
        {icon ? <span className="[&>svg]:h-3.5 [&>svg]:w-3.5">{icon}</span> : null}
        {label}
      </div>
      <div className="mt-1 font-display text-xl font-semibold tabular-nums text-mist-50 sm:text-2xl">{value}</div>
      {hint ? <div className="mt-0.5 truncate text-xs text-mist-500">{hint}</div> : null}
    </div>
  );
}
