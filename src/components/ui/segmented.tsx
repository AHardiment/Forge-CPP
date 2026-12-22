import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
  count?: ReactNode;
  disabled?: boolean;
}

/** Accessible quiet tab selector (role="tablist"). Active tab is a soft neutral fill, not a colour. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
  ariaLabel,
  size = 'md',
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  ariaLabel?: string;
  size?: 'sm' | 'md';
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn('no-scrollbar inline-flex max-w-full items-center gap-1 overflow-x-auto', className)}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={option.disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:opacity-40',
              size === 'sm' ? 'h-7 px-2.5 text-xs' : 'h-8 px-3 text-[13px]',
              active ? 'bg-white/[0.08] text-mist-50' : 'text-mist-400 hover:bg-white/[0.04] hover:text-mist-100',
            )}
          >
            {option.icon ? <span className="[&>svg]:h-3.5 [&>svg]:w-3.5">{option.icon}</span> : null}
            {option.label}
            {option.count !== undefined ? (
              <span
                className={cn(
                  'ml-0.5 px-0.5 text-[11px] font-normal tabular-nums',
                  active ? 'text-mist-300' : 'text-mist-500',
                )}
              >
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
