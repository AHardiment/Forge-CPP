import type { HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const badgeVariants = cva(
  'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium leading-4',
  {
    variants: {
      tone: {
        neutral: 'bg-white/[0.06] text-mist-300',
        cyan: 'bg-cyan-400/10 text-cyan-300',
        lime: 'bg-lime-400/10 text-lime-300',
        amber: 'bg-amber-400/10 text-amber-300',
        rose: 'bg-rose-400/10 text-rose-300',
        violet: 'bg-violet-400/10 text-violet-300',
        sky: 'bg-sky-400/10 text-sky-400',
      },
    },
    defaultVariants: { tone: 'neutral' },
  },
);

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
